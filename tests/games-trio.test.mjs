import test from 'node:test';
import assert from 'node:assert/strict';
import { TRIO_BY_GRADE } from '../src/data/trio.js';
import { GAMES } from '../src/games/games.js';
import { nearest } from '../src/games/trio/near.js';
import { GOAL, SIZE, TRIPLES, areNeighbours, boardsFor, cellsOf, grown, hintFor, isCalm, isOwn, movesOf, newBoard, numbersOf, placeOf, readAs, sumOf, sumsAt, swap, towards, written } from '../src/games/trio/rules.js';

function seeded(seed) {
    let state = seed;
    return () => (state = (state * 1664525 + 1013904223) % 4294967296) / 4294967296;
}
// a board of numbers that make no sum of any kind (all odd and far apart), to lay a few stones into
const quiet = () => Array.from({ length: SIZE * SIZE }, (_, cell) => 101 + 2 * cell * cell);

test('the game is in the list, for maths dragons from grade 1', () => {
    const game = GAMES.find((each) => each.id === 'trio');
    assert.deepEqual([game.subjects, game.fromGrade], [['math'], 1]);
});

test('the rows lie like the courses of a wall: a stone touches up to six others', () => {
    const around = (cell) => Array.from({ length: SIZE * SIZE }, (_, other) => other).filter((other) => areNeighbours(cell, other));
    assert.deepEqual([placeOf(1), placeOf(7)], [{ x: 1, y: 0 }, { x: 1.5, y: 1 }]);
    assert.deepEqual(around(14), [7, 8, 13, 15, 19, 20]);
    assert.deepEqual(around(0), [1, 6]);
    assert.deepEqual(around(11), [5, 10, 17], 'the end of a row that lies further to the right');
    assert.ok(!areNeighbours(5, 6), 'the end of one row and the start of the next do not touch');
    assert.ok(!areNeighbours(2, 14), 'two rows apart');
    for (let cell = 0; cell < SIZE * (SIZE - 1); cell++) assert.ok(areNeighbours(cell, cell + SIZE), 'the arrow keys go straight up and down');
});

test('any three cells that hang together, each three once', () => {
    assert.equal(TRIPLES.length, 248);
    for (const triple of TRIPLES) {
        assert.equal(new Set(triple).size, 3);
        const links = [[0, 1], [0, 2], [1, 2]].filter(([a, b]) => areNeighbours(triple[a], triple[b])).length;
        assert.ok(links >= 2, `${triple} hang together`);
    }
    assert.equal(new Set(TRIPLES.map((triple) => [...triple].sort((a, b) => a - b).join())).size, 248, 'none twice');
});

test('a push goes to the stone that lies that way, and nowhere past the end of the wall', () => {
    assert.deepEqual([[1, 0], [-1, 0.1], [0.5, 1], [-0.4, 1], [0.6, -1], [-0.5, -1]].map(([dx, dy]) => towards(14, dx, dy)), [15, 13, 20, 19, 8, 7]);
    assert.equal(towards(14, 0.05, 1), 20, 'straight down lies between two: the nearer one');
    assert.equal(towards(0, -1, 0), null);
    assert.equal(towards(2, 0, -1), null);
});

test('every grade has boards, and their numbers follow the plan', () => {
    for (let grade = 1; grade <= 13; grade++) {
        const boards = boardsFor(grade);
        assert.ok(boards.length >= 2, `grade ${grade}`);
        for (const board of boards) {
            const numbers = numbersOf(board);
            assert.ok(numbers.length >= 9, `grade ${grade} ${board.kind}: enough different numbers`);
            assert.ok(numbers.every((number) => Number.isInteger(number) && number && number <= board.most), `grade ${grade} ${board.kind}: whole numbers, no 0`);
            assert.ok(grade > 4 || numbers[0] > 0, 'nothing below 0 before grade 5');
        }
    }
    assert.equal(boardsFor(1)[0].most, 10, 'grade 1 starts with sums to 10');
    assert.ok(boardsFor(1).every((board) => board.kind === 'plus' || board.kind === 'minus'), 'no times tables in grade 1');
    assert.deepEqual(boardsFor(2).find((board) => board.kind === 'times').first, [2, 5, 10], 'grade 2 meets the rows of 2, 5 and 10');
    assert.equal(boardsFor(undefined), boardsFor(1));
    assert.ok(boardsFor(5).some((board) => numbersOf(board)[0] < 0) && boardsFor(5, ['math:negativeSums']).every((board) => numbersOf(board)[0] > 0), 'grade 5 goes below 0 once it has had that');
    assert.ok(boardsFor(6).some((board) => board.tenths) && !boardsFor(6, ['math:decimalSums']).some((board) => board.tenths), 'and grade 6 behind the comma');
});

test('class 1 before it has had the numbers over ten: boards that are as good, and nothing on them that has to go over the ten', () => {
    for (const [closed, most] of [[['math:range', 'math:overTen'], 10], [['math:overTen'], 20]]) {
        const boards = boardsFor(1, closed);
        assert.equal(boards.length, boardsFor(1).length);
        assert.equal(Math.max(...boards.flatMap(numbersOf)), most);
        boards.forEach((board, index) => {
            const random = seeded(31 + index);
            for (let n = 0; n < 12; n++) {
                const moves = movesOf(newBoard(board, random), board.kind), own = moves.flatMap(({ sums }) => sums).filter((sum) => isOwn(board, sum));
                assert.ok(own.length && moves.length <= 24, `${closed} ${index}: ${moves.length}`);
            }
        });
    }
    assert.equal(boardsFor(2, ['math:range']), boardsFor(2));
});

test('no 0 and no 1 where it is multiplied: 1 · 7 = 7 would make two equal stones and a 1 a sum', () => {
    for (const { boards } of TRIO_BY_GRADE) {
        for (const board of boards.filter((each) => each.kind === 'times' || each.kind === 'divide')) {
            assert.ok(Math.min(...numbersOf(board).map(Math.abs)) >= 2, JSON.stringify(board.first));
        }
    }
});

test('what a sum is, and how it is written', () => {
    assert.deepEqual(sumOf('plus', 7, 3, 4), { a: 3, b: 4, c: 7 });
    assert.deepEqual(sumOf('minus', 4, 7, 3), { a: 3, b: 4, c: 7 });
    assert.equal(sumOf('plus', 3, 4, 8), null);
    assert.equal(sumOf('plus', 3, 4, 12), null, 'a plus board does not count 3 · 4 = 12');
    assert.deepEqual(sumOf('times', 12, 3, 4), { a: 3, b: 4, c: 12 });
    assert.equal(sumOf('times', 3, 4, 7), null, 'a times board does not count 3 + 4 = 7');
    assert.deepEqual(sumOf('plus', 5, 10, 5), { a: 5, b: 5, c: 10 });
    assert.deepEqual(sumOf('plus', 5, -3, 8), { a: -3, b: 8, c: 5 }, 'what comes out is not always the largest');
    assert.deepEqual(sumOf('times', -3, 12, -4), { a: -4, b: -3, c: 12 });
    assert.deepEqual(['plus', 'minus'].map((kind) => written({ kind }, { a: -3, b: 8, c: 5 })), ['−3 + 8 = 5', '5 − (−3) = 8']);
    assert.deepEqual(['times', 'divide'].map((kind) => written({ kind }, { a: -4, b: -3, c: 12 })), ['−4 · (−3) = 12', '12 : (−4) = −3']);
    assert.equal(written({ kind: 'minus', tenths: true }, { a: 4, b: 8, c: 12 }), '1,2 − 0,4 = 0,8');
    const higher = (kind, writes, sum) => [written({ kind, writes }, sum).replaceAll('\u00a0', ' '), readAs({ kind, writes })];
    assert.deepEqual(higher('plus', 'power', { a: -3, b: 5, c: 2 }), ['2⁻³ · 2⁵ = 2²', 'times'], 'powers are multiplied where the small numbers are added');
    assert.deepEqual(higher('minus', 'power', { a: -3, b: 10, c: 7 }), ['2⁷ : 2⁻³ = 2¹⁰', 'divide']);
    assert.deepEqual(higher('times', 'root', { a: 3, b: 5, c: 15 }), ['√3 · √5 = √15', 'times']);
    assert.deepEqual([higher('times', 'log', { a: 3, b: 4, c: 12 }), higher('divide', 'log', { a: 3, b: 4, c: 12 })], [['ln 3 + ln 4 = ln 12', 'plus'], ['ln 12 − ln 3 = ln 4', 'minus']]);
    assert.deepEqual(['plus', 'minus', 'times', 'divide'].map((kind) => written({ kind })), ['3 + 4 = 7', '7 − 3 = 4', '3 · 4 = 12', '12 : 3 = 4'], 'the example above the board');
    for (const { boards, without = {} } of TRIO_BY_GRADE) for (const board of [boards, ...Object.values(without)].flat().filter(({ like }) => like)) assert.deepEqual(sumOf(board.kind, board.like.a, board.like.b, board.like.c), board.like);
    assert.equal(written({ kind: 'plus' }, { a: 3, b: 4, c: 7 }), '3 + 4 = 7');
    assert.equal(written({ kind: 'minus' }, { a: 3, b: 4, c: 7 }), '7 − 3 = 4');
    assert.equal(written({ kind: 'times' }, { a: 3, b: 4, c: 12 }), '3 · 4 = 12');
    assert.equal(written({ kind: 'divide' }, { a: 3, b: 4, c: 12 }), '12 : 3 = 4');
});

test('a swap makes a sum in a row, around a bend, or two at once; otherwise nothing', () => {
    const values = quiet();
    Object.assign(values, { 0: 3, 1: 4, 8: 7 }); // 7 lies under the place it belongs to
    assert.ok(isCalm(values, 'plus'));
    const row = swap(values, 'plus', 2, 8);
    assert.deepEqual(row.sums.map((sum) => [sum.cells, sum.a, sum.b, sum.c]), [[[0, 1, 2], 3, 4, 7]]);
    assert.equal(values[2], 101 + 8, 'the board that was handed in is not changed');

    const corner = quiet();
    Object.assign(corner, { 0: 3, 1: 4, 13: 7 }); // after the swap the 7 lies under the 4, a little to the right
    assert.deepEqual(swap(corner, 'plus', 13, 7).sums.map((sum) => [...sum.cells].sort((a, b) => a - b)), [[0, 1, 7]]);

    const two = quiet();
    Object.assign(two, { 15: 5, 16: 2, 19: 4, 18: 3, 7: 7 }); // the 7 comes down between 5 2 on its right and 4 3 below it on the left
    assert.ok(isCalm(two, 'plus'));
    const both = swap(two, 'plus', 7, 14);
    assert.deepEqual(both.sums.map((sum) => written({ kind: 'plus' }, sum)).sort(), ['2 + 5 = 7', '3 + 4 = 7']);
    assert.deepEqual(cellsOf(both.sums), [14, 15, 16, 18, 19], 'the stone both sums share is counted once');

    assert.deepEqual(swap(values, 'plus', 20, 21).sums, []);
    assert.equal(swap(values, 'plus', 0, 2), null, 'no neighbours');
    assert.equal(swap(values, 'plus', 0, 7), null, 'the row below, but one too far');
    const same = quiet();
    same[1] = same[0];
    assert.equal(swap(same, 'plus', 0, 1), null, 'two equal numbers change nothing');
    assert.deepEqual(sumsAt([3, 4, null, ...quiet().slice(3)], 'plus', [0]), [], 'a place without a stone makes no sum');
});

test('a hint shows a sum of the board\'s own before any other', () => {
    const board = { kind: 'times', first: [2, 3], second: [2, 3, 4], most: 12 };
    assert.ok(isOwn(board, { a: 3, b: 4, c: 12 }) && isOwn(board, { a: 2, b: 2, c: 4 }));
    assert.ok(!isOwn(board, { a: 4, b: 6, c: 24 }) && !isOwn(board, { a: 5, b: 2, c: 10 }));
    const values = quiet();
    Object.assign(values, { 0: 4, 1: 6, 8: 24, 30: 3, 31: 4, 27: 12 }); // 4 · 6 = 24 is true but not of this board
    const moves = movesOf(values, 'times');
    assert.equal(moves.length, 4, 'each of the two sums can be made in a row or around a bend');
    assert.equal(moves.filter((move) => move.sums.some((sum) => isOwn(board, sum))).length, 2);
    for (let seed = 1; seed <= 20; seed++) assert.equal(written({ kind: 'times' }, hintFor(values, board, seeded(seed)).sums[0]), '3 · 4 = 12');
    assert.equal(hintFor(quiet(), board, seeded(1)), null);
});

test('fresh boards: no finished sum, a few swaps that make one, never none', () => {
    for (const grade of [1, 2, 3, 4, 5, 6, 7, 8, 9, 12]) {
        boardsFor(grade).forEach((board, index) => {
            const random = seeded(100 * grade + index);
            for (let n = 0; n < 12; n++) {
                const values = newBoard(board, random), moves = movesOf(values, board.kind);
                const label = `grade ${grade} board ${index} #${n}`;
                assert.equal(values.length, SIZE * SIZE);
                assert.ok(values.every((value) => numbersOf(board).includes(value)), label);
                assert.ok(isCalm(values, board.kind), `${label}: calm`);
                assert.ok(moves.some((move) => move.sums.some((sum) => isOwn(board, sum))), `${label}: a sum of its own to find`);
                assert.ok(moves.length <= 24, `${label}: ${moves.length} of 85 swaps make a sum – too easy to hit blindly`);
            }
        });
    }
});

test('a whole game by hints: after every swap the board is calm again and has a swap', () => {
    for (const grade of [1, 2, 3, 5, 6, 7, 8, 9, 12]) {
        const random = seeded(7 * grade);
        for (const board of boardsFor(grade)) {
            let values = newBoard(board, random), found = 0, renewed = 0;
            while (found < 3 * GOAL) {
                const move = hintFor(values, board, random);
                assert.ok(move, `grade ${grade} ${board.kind}: a swap to make`);
                const result = swap(values, board.kind, move.from, move.to);
                assert.ok(result.sums.length >= 1);
                assert.ok(result.sums.every((sum) => sumOf(board.kind, ...sum.cells.map((cell) => result.values[cell]))), 'every sum is true');
                found += result.sums.length;
                const gone = cellsOf(result.sums), next = grown(result.values, gone, board, random);
                if (!next) { renewed += 1; values = newBoard(board, random); continue; }
                assert.ok(next.every((value, cell) => gone.includes(cell) || value === result.values[cell]), 'only the stones that went are new');
                assert.ok(isCalm(next, board.kind));
                values = next;
            }
            assert.ok(renewed <= 1, `grade ${grade} ${board.kind}: the board had to be laid anew ${renewed} times`);
        }
    }
});

test('after a swap that makes no sum: what the three stones there would make', () => {
    const said = (board, ...three) => { const values = quiet(); [7, 8, 9].forEach((cell, n) => { values[cell] = three[n]; }); const near = nearest(values, board, [8, 14]); return near && `${near.sum}, nicht ${near.not}`; };
    const all = Array.from({ length: 90 }, (_, n) => n + 2), board = (kind, more = {}) => ({ kind, first: all, second: all, most: 100, ...more });
    assert.equal(said(board('times'), 7, 54, 8), '7 · 8 = 56, nicht 54');
    assert.equal(said(board('divide'), 6, 54, 8), '54 : 6 = 9, nicht 8');
    assert.equal(said(board('divide'), 7, 54, 8), '7 · 8 = 56, nicht 54');
    assert.equal(said(board('plus'), 28, 36, 9), '9 + 28 = 37, nicht 36');
    assert.equal(said(board('minus'), 28, 36, 9), '36 − 9 = 27, nicht 28');
    assert.equal(said({ ...board('times'), first: [-4], second: [3], most: 90 }, -4, 12, 3), '−4 · 3 = −12, nicht 12');
    assert.equal(said(board('times'), 7, 90, 8), null, 'far from any sum');
});

test('what is said after such a swap is true on every board, and always about one of the two stones', () => {
    const random = seeded(11), number = (text) => Number(text.replace(/[()\s]/g, '').replace('−', '-').replace(',', '.'));
    // the numbers behind powers, roots and logarithms, and what is done with them: 2⁻³ · 2⁵ = 2² is −3 + 5 = 2
    const BACK = { power: { '·': '+', ':': '−' }, log: { '+': '·', '−': ':' }, root: {} };
    const behind = (text) => text.replace(/2([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)/g, (_, small) => [...small].map((one) => '⁻⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(one)).map((at) => (at ? at - 1 : '−')).join('')).replace(/√|ln\s/g, '');
    let told = 0, all = 0;
    for (const { boards, without = {} } of TRIO_BY_GRADE) for (const board of [...boards, ...Object.values(without).flat()]) {
        const values = newBoard(board, random);
        for (let n = 0; n < 40; n++) {
            const from = Math.floor(random() * values.length), to = Math.floor(random() * values.length), next = swap(values, board.kind, from, to);
            if (!next || next.sums.length) continue;
            const near = nearest(next.values, board, [from, to]);
            all += 1;
            if (!near) continue;
            told += 1;
            const read = board.writes ? behind : (text) => text, [, a, seen, b, out] = read(near.sum).match(/^(\S+) (\S) (\S+) = (.+)$/), sign = BACK[board.writes]?.[seen] ?? seen, not = read(near.not), [x, y, z] = [a, b, out].map(number);
            const made = { '+': x + y, '−': x - y, '·': x * y, ':': x / y }[sign];
            assert.ok(Math.abs(made - z) < 1e-9, near.sum);
            assert.notEqual(not, out, near.sum);
            assert.ok(near.cells.includes(from) || near.cells.includes(to));
            const there = near.cells.map((cell) => next.values[cell] / (board.tenths ? 10 : 1));
            for (const one of [x, y, number(not)]) assert.ok(there.some((value) => Math.abs(value - one) < 1e-9), `${near.sum}, nicht ${near.not}: ${there}`);
        }
    }
    assert.ok(told > all * 0.4, `${told} of ${all}`); // products are seldom missed by a little: about 0.3 there, 0.8 with sums
});
