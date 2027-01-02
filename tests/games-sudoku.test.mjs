import test from 'node:test';
import assert from 'node:assert/strict';
import { SUDOKU_BY_GRADE } from '../src/data/sudoku.js';
import { clash, fullBoard, isWon, kindsFor, linesOf, neededOf, newRound, nextCell, reasonFor, solvable, toFill } from '../src/games/sudoku/rules.js';
import { plainOf, SUMS, sumLines, wideOf } from '../src/games/sudoku/sums.js';
import { seeded } from './seeded.mjs';

const GRADES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 13];
const rounds = (grade, count = 12) => { const random = seeded(grade * 31 + 5); return Array.from({ length: count }, () => newRound({ grade, random })); };
const boards = GRADES.flatMap((grade) => rounds(grade).flat());

/** Counts the ways to fill a board by trying everything, two at most. */
function solutions(size, start) {
    let found = 0;
    const go = (filled) => {
        const cell = filled.indexOf(null);
        if (cell < 0) { found += 1; return; }
        for (let value = 1; value <= size && found < 2; value++) if (!clash(size, filled, cell, value)) go(filled.with(cell, value));
    };
    go(start);
    return found;
}

test('the lines of a field: its row, its column, its block', () => {
    assert.deepEqual(linesOf(4, 5), { row: [4, 5, 6, 7], column: [1, 5, 9, 13], block: [0, 1, 4, 5] });
    assert.deepEqual(linesOf(6, 22), { row: [18, 19, 20, 21, 22, 23], column: [4, 10, 16, 22, 28, 34], block: [15, 16, 17, 21, 22, 23] });
});

test('a full board has every number once in each row, column and block, and is seldom the same', () => {
    const random = seeded(3), seen = new Set();
    for (const size of [4, 6]) {
        for (let turn = 0; turn < 60; turn++) {
            const full = fullBoard(random, size);
            full.forEach((value, cell) => { assert.ok(value >= 1 && value <= size); assert.equal(clash(size, full, cell, value), null); });
            seen.add(full.join(''));
        }
    }
    assert.ok(seen.size > 90);
});

test('the boards are as planned, have one solution, and nobody has to guess', () => {
    for (const grade of GRADES) {
        const plan = kindsFor(grade);
        for (const round of rounds(grade)) {
            assert.equal(round.length, plan.boards.length);
            round.forEach(({ size, solution, given, sums }, at) => {
                const want = plan.boards[at], empty = given.filter((value, cell) => value === null && !sums[cell]).length;
                assert.equal(size, want.size);
                assert.equal(sums.filter(Boolean).length, want.sums);
                assert.equal(empty, want.empty, `grade ${grade}`);
                given.forEach((value, cell) => { if (value !== null) { assert.equal(value, solution[cell]); assert.equal(sums[cell], null); } });
                const start = solution.map((value, cell) => (given[cell] !== null || sums[cell] ? value : null));
                assert.ok(solvable(size, start));
                assert.equal(solutions(size, start), 1);
            });
        }
    }
});

test('the next field is always one that can be found, and the reason names the right number', () => {
    for (const board of boards) {
        let filled = board.given;
        while (filled.includes(null)) {
            const cell = nextCell(board, filled);
            assert.ok(cell >= 0);
            if (!board.sums[cell]) assert.equal(reasonFor(board.size, filled, cell).value, board.solution[cell]);
            filled = filled.with(cell, board.solution[cell]);
        }
        assert.equal(nextCell(board, filled), -1);
    }
});

test('a reason tells what is to be seen: the last of a line, the only number left, the only place', () => {
    const none = Array(16).fill(null);
    assert.deepEqual(reasonFor(4, none.with(0, 1).with(1, 2).with(2, 3), 3), { value: 4, by: 'last', line: 'row' });
    assert.deepEqual(reasonFor(4, none.with(1, 2).with(8, 3).with(5, 4), 0), { value: 1, by: 'only', line: null });
    assert.deepEqual(reasonFor(4, none.with(6, 1).with(9, 1), 0), { value: 1, by: 'place', line: 'block' });
    assert.equal(reasonFor(4, none, 0), null);
    assert.equal(clash(4, none.with(3, 2), 0, 2), 'row');
    assert.equal(clash(4, none.with(12, 2), 0, 2), 'column');
    assert.equal(clash(4, none.with(5, 2), 0, 2), 'block');
    assert.equal(clash(4, none, 0, 2), null);
});

// ---- the sums ----

const NUMBER = { '½': 1 / 2, '¼': 1 / 4, '¾': 3 / 4, '⅓': 1 / 3, '⅔': 2 / 3, '⅕': 1 / 5 }, HIGH = { '²': 2, '³': 3, '⁴': 4 }, LOW = { '₂': 2, '₃': 3, '₅': 5 };
/** The text of a sum worked out by itself; x and ? stand for `value`. */
function worked(text, value) {
    const plain = plainOf(text).replaceAll('\u00a0', '').replaceAll('−', '-')
        .replace(/log(.) (\d+)/g, (_, low, of) => `(Math.log(${of}) / Math.log(${LOW[low]}))`)
        .replace(/√(\d+)/g, 'Math.sqrt($1)').replace(/(\d+) % von (\d+)/g, '($1 / 100 * $2)').replace(/(.) von (\d+)/g, (_, part, of) => `(${NUMBER[part]} * ${of})`)
        .replace(/(\d+)([²³⁴])/g, (_, base, high) => `(${base} ** ${HIGH[high]})`)
        .replace(/(\d)x/g, `$1 * ${value}`).replaceAll('?', value).replaceAll(',', '.').replaceAll('·', '*').replaceAll(':', '/');
    assert.match(plain.replace(/Math\.(sqrt|log)/g, ''), /^[\d\s+\-*/().=]+$/, text);
    return plain.split('=').map((side) => Function(`return ${side}`)());
}
const close = (a, b) => Math.abs(a - b) < 1e-9;

test('every sum comes to its number, fits its field, and is explained rightly', () => {
    const random = seeded(12);
    for (const { from, kinds, to } of SUDOKU_BY_GRADE) {
        for (const kind of Object.keys(kinds)) {
            for (let value = 1; value <= 6; value++) {
                for (let turn = 0; turn < 40; turn++) {
                    const sum = SUMS[kind](random, value, to);
                    if (!sum) continue;
                    const { text, ask, why } = sum, sides = worked(text, value);
                    if (ask === 'sum') assert.ok(sides.length === 1 && close(sides[0], value), `${text} is not ${value}`);
                    else assert.ok(sides.length === 2 && close(sides[0], sides[1]), text);
                    assert.equal(ask === 'gap', text.includes('?'));
                    assert.equal(ask === 'unknown', text.includes('x'));
                    const lines = sumLines(text);
                    assert.ok(lines.length <= 3 && lines.join('') === plainOf(text), `grade ${from}: "${text}" in ${lines.length} lines`);
                    for (const line of lines) assert.ok(/[\p{N}x?a-z]/u.test(line), `grade ${from}: "${text}": a sign alone on a line looks like the line of a fraction`);
                    for (const line of lines) assert.ok(wideOf(line) <= 5.5, `grade ${from}: "${line}" is too long for a field: at 14 px it is wider than a field of 50 px`);
                    assert.ok(why.length <= 125 && !/undefined|NaN|null/.test(why), why);
                    const reckoned = why.split(/[.,?] |(?<=[a-zäöüß]|fehlt 1|fehlen \d+|durch \d): |\.$/).flatMap((part) => part.match(/(?:\dx|[^A-Za-zÄÖÜäöüß=])*(?:=(?:\dx|[^A-Za-zÄÖÜäöüß=])*)+$/) ?? []);
                    for (const part of reckoned) for (const side of worked(part.replace(/^ *= */, `${value} = `), value).slice(1)) assert.ok(close(side, worked(part.replace(/^ *= */, `${value} = `), value)[0]), `${why}: ${part}`);
                }
            }
        }
    }
});

test('a sum goes on in a third line only where its second one would be too wide', () => {
    assert.deepEqual(sumLines('25 %| von¦ 12'), ['25 %', ' von 12']);
    assert.deepEqual(sumLines('1 %| von¦ 400'), ['1 %', ' von', ' 400']);
    assert.deepEqual(sumLines('log₂¦ 8'), ['log₂ 8']);
    assert.deepEqual(sumLines('log₂¦ 64'), ['log₂', ' 64']);
    assert.equal(plainOf('1 %| von¦ 400'), '1 % von 400');
});

test('a line of a sum is measured as it is written: gaps and points count half a digit, signs more than one', () => {
    assert.equal(wideOf('1234'), 4);
    assert.equal(wideOf(' 54 : 9'), 4.5, 'the gap a second line begins with does not count');
    assert.equal(wideOf('8\u00a0037'), 4.5);
    assert.ok(close(wideOf('− 9\u00a0994'), 6.3));
    assert.ok(wideOf('60 : 10') < wideOf('von 600'), 'both have seven signs, the words are wider');
});

test('what the class has not had yet is left out, and something is always left', () => {
    assert.ok(!('divide' in kindsFor(2, ['math:divide', 'math:times']).kinds));
    assert.deepEqual(kindsFor(1, ['math:plus', 'math:minus', 'math:numberPairs']).kinds, { minus: 1 });
    for (const board of newRound({ grade: 5, random: seeded(4), closed: ['math:negativeSums'] })) for (const sum of board.sums) assert.doesNotMatch(sum?.text ?? '', /^−|\(−/);
});

test('hardly a sum twice on a board, and four fifths right at the first try win', () => {
    for (const { sums } of boards) { const texts = sums.filter(Boolean).map(({ text }) => text); assert.ok(new Set(texts).size >= texts.length - 1, texts.join('; ')); }
    const all = toFill(newRound({ grade: 1, random: seeded(1) }));
    assert.equal(all, 33);
    assert.equal(neededOf(all), 27);
    assert.ok(isWon(27, all) && !isWon(26, all));
});
