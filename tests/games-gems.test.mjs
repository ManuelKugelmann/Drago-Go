import test from 'node:test';
import assert from 'node:assert/strict';
import { GEMS_BY_GRADE, GEMS_LATER_KINDS, GEMS_TRICKY_WORDS } from '../src/data/curriculum.js';
import { WORDS_BY_KIND } from '../src/data/german-secondary.js';
import { NUMBER_WORDS } from '../src/data/numberwords.js';
import { nameOfLines } from '../src/games/gems/named.js';
import { NOUNS, VERBS, ADJECTIVES } from '../src/data/words.js';
import { GOALS, alike, areNeighbours, cornerAt, goalMoves, goalsFor, groupsIn, hasCorner, hintFor, isCalm, linesIn, linesOfSwap, movesOn, newCells, offers, reshuffled, swap, triplesIn } from '../src/games/gems/rules.js';
import { boardOrder, LONGEST, NUMBER_CLASSES, ROW_CLASSES, SLABS, fitted, newBoard, slabOf, stoneOf, textsOf } from '../src/games/gems/stones.js';
import { UPPER } from '../src/games/gems/upper.js';
import { createFresh } from '../src/games/fresh.js';
import { seeded } from './seeded.mjs';

// What a stone's writing comes to: the number behind "2·3" or "12:2".
function worth(text) {
    const parts = text.match(/^(\d+)(?:([+−·:])(\d+))?$/);
    const a = Number(parts[1]), b = Number(parts[3]);
    return { undefined: a, '+': a + b, '−': a - b, '·': a * b, ':': a / b }[parts[2]];
}

// A 6x6 board of letters: stones of one letter are one class.
const SAME = { mode: 'numbers', size: 6 };
const lettered = (...rows) => rows.join('').split('').map((letter, index) => ({ value: letter === '.' ? `x${index}` : letter, text: `${letter}${index}` }));

test('number stones of a class are the same number written differently, and stay short', () => {
    for (const [grade, index, ...closed] of [[4, 3], [5, 0, 'math:power'], [8, 0, 'math:negativeSums']]) {
        const random = seeded(grade);
        for (let i = 0; i < 60; i++) {
            const { mode, size, classes } = newBoard({ subject: 'math', grade, random, index, closed });
            assert.deepEqual([mode, size], ['numbers', 6]);
            assert.equal(new Set(classes.map((cls) => cls.value)).size, NUMBER_CLASSES);
            for (const cls of classes) {
                const texts = textsOf(cls);
                assert.equal(cls.plain, String(cls.value));
                assert.ok(texts.length >= 12, `grade ${grade}: ${cls.value} has only ${texts.length} writings`);
                assert.equal(new Set(texts).size, texts.length);
                for (const text of texts) {
                    assert.equal(worth(text), cls.value, `${text} is not ${cls.value}`);
                    assert.ok(text.length <= 5, text);
                }
                const stone = stoneOf(random, cls, new Set(texts.slice(0, -1)));
                assert.deepEqual(stone, { value: cls.value, text: texts.at(-1) }, 'the one writing that is not on the board yet');
            }
        }
    }
});

const boardsOf = (kind) => GEMS_BY_GRADE.flatMap(({ from, boards }) => boards.flatMap((each, index) => (each === kind ? [[from, index]] : [])));

test('boards of products and of the way back are nothing but times tables, in grade 2 the core rows', () => {
    for (const [kind, sign, count] of [['rows', '·', ROW_CLASSES], ['back', ':', NUMBER_CLASSES]]) {
        assert.ok(boardsOf(kind).length >= 4);
        for (const [grade, index] of boardsOf(kind)) for (let i = 0; i < 40; i++) {
            const board = newBoard({ subject: 'math', grade, random: seeded(i * 7 + grade), index });
            assert.equal(board.mode, 'numbers');
            assert.equal(new Set(board.classes.map(({ value }) => value)).size, count);
            for (const cls of board.classes) {
                const [plain, ...texts] = textsOf(cls);
                assert.equal(plain, String(cls.value));
                assert.ok(texts.length >= 1 && texts.every((text) => text.includes(sign) && worth(text) === cls.value && text.length <= 5), texts.join());
                for (const text of texts) {
                    const [a, b] = text.split(sign).map(Number);
                    assert.ok(a <= 100 && b >= 2 && b <= 10);
                    if (grade === 2) assert.ok([2, 5, 10].some((core) => core === b || core === (sign === ':' ? cls.value : a)), text);
                }
            }
        }
    }
});

test('on a board of number pairs two neighbours make the goal, and every number there has its partner', () => {
    for (const [grade, index] of boardsOf('pairs')) for (let i = 0; i < 40; i++) {
        const random = seeded(i * 11 + grade), board = newBoard({ subject: 'math', grade, random, index }), values = board.classes.map(({ value }) => value);
        assert.equal(board.mode, 'pairs');
        for (const { value, of } of board.classes) assert.ok(value > 0 && value !== of - value && values.includes(of - value));
        for (const goal of goalsFor(random, board)) {
            const cells = newCells(random, board, goal), moves = goalMoves(cells, board, goal);
            assert.ok(moves.length >= 2);
            const [{ a, b }] = moves, { steps, gained } = swap(random, cells, a, b, board, goal);
            assert.ok(gained >= 2);
            [cells[a], cells[b]] = [cells[b], cells[a]];
            for (const { cells: line } of steps[0].lines) assert.equal(line.reduce((sum, cell) => sum + cells[cell].value, 0), goal);
        }
    }
});

// What a stone of the upper classes comes to: "3²−1", "−24:2", "6/8", "75 %", "√49−2", "log₂16".
const SMALL = { '₂': 2, '₃': 3, '₅': 5 }, HIGH = { '²': 2, '³': 3, '⁴': 4, '⁵': 5 };
const reckoned = (text) => new Function(`return ${text.replace(/log(.)(\d+)/, (_, base, number) => `(Math.log(${number}) / Math.log(${SMALL[base]}))`).replace(/√(\d+)/, 'Math.sqrt($1)').replace(/[²³⁴⁵]/, (sign) => `**${HIGH[sign]}`)
    .replaceAll('−', '-').replace('·', '*').replace(':', '/').replace(',', '.').replace(/\s%/, '/100')}`)();

test('from class 5 on the stones of a class are powers, numbers below 0, parts, roots and logarithms of the same worth', () => {
    for (const [kind, { values, plain, forms }] of Object.entries(UPPER)) {
        assert.ok(values.length >= NUMBER_CLASSES && new Set(values).size === values.length, kind);
        assert.ok(boardsOf(kind).length >= 1, `${kind} comes in some class`);
        for (const value of values) {
            assert.equal(reckoned(plain(value)), value);
            const texts = forms(value).flatMap((group) => group.texts);
            assert.ok(texts.length >= 5, `${kind} ${value}: only ${texts.join()}`);
            assert.equal(new Set([...texts, plain(value)]).size, texts.length + 1, `${kind} ${value}: every writing once, none is the plain number`);
            for (const text of texts) {
                assert.ok(Math.abs(reckoned(text) - value) < 1e-9, `${text} is not ${value}`);
                assert.ok(text.length <= (kind === 'logs' ? 6 : 5), text);
            }
        }
    }
    const texts = (grade, index, closed) => Array.from({ length: 20 }, (_, seed) => newBoard({ subject: 'math', grade, random: seeded(seed), index, closed }).classes.flatMap(textsOf)).flat();
    assert.ok(texts(6, 0, []).some((text) => text.includes('%')) && !texts(6, 0, ['math:percent']).some((text) => text.includes('%')), 'no percentages before the class has had them');
    assert.ok(texts(5, 0, []).some((text) => text.includes('²')) && !texts(5, 0, ['math:power']).some((text) => text.includes('²')), 'no powers either');
    assert.deepEqual([[5, 0], [5, 3], [6, 0], [9, 0]].map(([grade, index]) => newBoard({ subject: 'math', grade, random: seeded(1), index }).chapter), ['math:power', 'math:negativeSums', 'math:shortenFraction', 'math:squareRoot']);
});

test('what the class has not had yet is no board', () => {
    const modes = (closed) => [0, 1, 2, 3].map((index) => newBoard({ subject: 'math', grade: 2, random: seeded(index), index, closed }));
    assert.ok(modes(['math:times', 'math:divide']).every(({ mode }) => mode === 'pairs'));
    assert.equal(modes(['math:divide']).filter(({ mode }) => mode === 'numbers').length, 1);
});

test('English and Italian dragons get numbers named in their language', () => {
    for (const [subject, grade, indexes, most, field] of [['english', 3, [0, 1, 3], 20, 'en'], ['english', 6, [0, 1, 3], 100, 'en'], ['italian', 3, [1, 3], 20, 'it'], ['italian', 4, [1, 3], 100, 'it']]) {
        const random = seeded(grade + subject.length);
        const seen = new Set();
        for (let i = 0; i < 60; i++) {
            const board = newBoard({ subject, grade, random, index: indexes[i % indexes.length] });
            assert.deepEqual([board.mode, board.size, board.classes.length], ['numbers', 5, NUMBER_CLASSES]);
            for (const cls of board.classes) {
                seen.add(cls.value);
                assert.equal(cls.name, NUMBER_WORDS[subject][cls.value]);
                assert.ok(cls.value <= most && cls.name.length <= LONGEST[field], cls.name);
                const texts = textsOf(cls);
                assert.ok(texts.includes(cls.name) && texts.includes(String(cls.value)) && texts.length >= 8, texts.join());
                for (const text of texts) if (text !== cls.name) assert.equal(worth(text), cls.value);
                // the word comes early: it is one of three kinds of writing a new stone is drawn from
                let words = 0;
                for (let draw = 0; draw < 200; draw++) if (stoneOf(random, cls).text === cls.name) words += 1;
                assert.ok(words > 10, `${cls.name} drawn ${words} of 200 times`);
            }
        }
        assert.ok(seen.size >= (most === 20 ? 12 : 16), `${subject} ${grade}: only ${seen.size} numbers`);
        assert.equal([...seen].some((value) => value > 20), most === 100);
    }
    assert.equal(newBoard({ subject: 'english', grade: 2, random: seeded(1), index: 0 }).mode, 'pairs', 'no number words before grade 3');
    assert.equal(newBoard({ subject: 'english', grade: 4, random: seeded(1), index: 2 }).mode, 'pairs');
    assert.equal(newBoard({ subject: 'italian', grade: 4, random: seeded(1), index: 2 }).mode, 'words');
});

test('from grade 5 the third board of numbers asks for three stones that add up', () => {
    for (let grade = 5; grade <= 8; grade++) {
        const random = seeded(grade + 40);
        const level = GEMS_BY_GRADE.findLast((each) => each.from <= grade).sums;
        for (let i = 0; i < 40; i++) {
            const board = newBoard({ subject: 'math', grade, random, index: 2 });
            assert.deepEqual([board.mode, board.size], ['sums', 6]);
            for (const cls of board.classes) {
                assert.deepEqual(textsOf(cls), [String(cls.value)]);
                assert.ok(cls.value >= level.stones[0] && cls.value <= level.stones[1]);
            }
            const goals = goalsFor(random, board);
            assert.equal(new Set(goals).size, GOALS);
            for (const goal of goals) {
                assert.ok(goal >= level.goals[0] && goal <= level.goals[1] && goal <= 1000);
                const cells = newCells(random, board, goal);
                for (const [cell, laid] of linesIn(cells, board, goal)) assert.fail(`a line lies ready at ${cell}: ${laid}`);
                const move = goalMoves(cells, board, goal)[0];
                const after = [...cells]; [after[move.a], after[move.b]] = [after[move.b], after[move.a]];
                const line = [...linesIn(after, board, goal).keys()];
                assert.ok(line.length >= 3 && line.length % 3 === 0 || line.length > 3);
                if (line.length === 3) assert.equal(line.reduce((sum, cell) => sum + after[cell].value, 0), goal);
            }
        }
    }
});

test('German and Italian dragons sort words by their kind on a smaller board', () => {
    const kindOf = (text, field) => [['Nomen', NOUNS], ['Verben', VERBS], ['Adjektive', ADJECTIVES]]
        .filter(([name, words]) => words.some((word) => word[field] === text) || (field === 'de' && GEMS_TRICKY_WORDS[name]?.includes(text))).map(([name]) => name);
    for (const [subject, grade, field] of [['german', 2, 'de'], ['german', 3, 'de'], ['italian', 3, 'it'], ['italian', 5, 'it'], ['english', 2, null], ['italian', 2, null], ['german', 1, null], ['math', 4, null]]) {
        const made = newBoard({ subject, grade, random: seeded(grade), index: 0 });
        assert.equal(made.mode === 'words', Boolean(field));
        if (!field) continue;
        assert.equal(made.size, 5);
        assert.deepEqual(made.classes.map((cls) => cls.name), ['Nomen', 'Verben', 'Adjektive']);
        for (const cls of made.classes) {
            const texts = textsOf(cls);
            assert.ok(texts.length >= 9, `${subject}: only ${texts.length} ${cls.name}`);
            for (const text of texts) {
                assert.ok(text.length <= LONGEST[field], text);
                assert.deepEqual(kindOf(text, field), [cls.name], text);
            }
        }
        const all = made.classes.flatMap(textsOf);
        // from grade 3 some German words do not show their kind by the ending
        assert.equal(all.includes('Essen') && all.includes('golden'), subject === 'german' && grade >= GEMS_TRICKY_WORDS.from);
    }
    // a noun that looks like a verb is a noun by its capital only: the verb is on the board too
    assert.ok(GEMS_TRICKY_WORDS.Nomen.includes('Essen') && VERBS.some((word) => word.de === 'essen'));
});

test('German from grade 6 sorts the later kinds of word, each word in one kind only', () => {
    for (const grade of [6, 8, 13]) {
        const made = newBoard({ subject: 'german', grade, random: seeded(grade), index: 0 });
        assert.equal(made.mode, 'words');
        assert.equal(made.size, 5);
        assert.deepEqual(made.classes.map((cls) => cls.name), GEMS_LATER_KINDS.map(([name]) => name));
        const all = made.classes.flatMap(textsOf);
        assert.equal(new Set(all.map((text) => text.toLowerCase())).size, all.length, 'a word lies in two kinds');
        for (const [index, cls] of made.classes.entries()) {
            const texts = textsOf(cls);
            assert.ok(texts.length >= 9, `only ${texts.length} ${cls.name}`);
            for (const text of texts) {
                assert.ok(text.length <= LONGEST.de, text);
                const row = WORDS_BY_KIND.find((each) => each.text === text);
                assert.equal(row.group, GEMS_LATER_KINDS[index][1], text);
                assert.ok((row.from ?? 1) <= grade, text);
            }
        }
    }
    assert.deepEqual(newBoard({ subject: 'german', grade: 5, random: seeded(1), index: 0 }).classes.map((cls) => cls.name), ['Nomen', 'Verben', 'Adjektive']);
});

test('writings that do not fit a stone stay away from the board, the plain number never', () => {
    const narrow = (text) => text.length <= 5;
    for (const [subject, grade, index] of [['german', 3, 0], ['english', 4, 0], ['math', 4, 0], ['math', 3, 2]]) {
        const random = seeded(grade);
        const whole = newBoard({ subject, grade, random, index });
        const board = fitted(whole, narrow);
        assert.deepEqual([board.mode, board.size, board.classes.length], [whole.mode, whole.size, whole.classes.length]);
        board.classes.forEach((cls, at) => {
            assert.equal(cls.plain, whole.classes[at].plain);
            assert.ok(cls.forms.every((list) => list.length > 0 && list.every(narrow)), textsOf(cls).join());
            if (cls.forms.length) assert.ok(narrow(stoneOf(random, cls).text) || stoneOf(random, cls).text === cls.plain);
        });
        const goal = goalsFor(random, board)[0];
        for (const stone of newCells(random, board, goal)) assert.ok(stone.text.length <= 5 || /^\d+$/.test(stone.text), stone.text);
    }
    // a class of words is never emptied
    const none = fitted(newBoard({ subject: 'german', grade: 2, random: seeded(2), index: 0 }), () => false);
    assert.ok(none.classes.every((cls) => textsOf(cls).length >= 9));
    assert.deepEqual(fitted(newBoard({ subject: 'german', grade: 2, random: seeded(2), index: 0 }), () => true).classes.map(textsOf), newBoard({ subject: 'german', grade: 2, random: seeded(2), index: 0 }).classes.map(textsOf));
});

test('lines are three of one class, in a row or a column', () => {
    const cells = lettered('aaab..', 'b.....', 'b.....', 'b..ccc', 'b.....', '.....d');
    assert.deepEqual([...linesIn(cells, SAME).keys()].sort((a, b) => a - b), [0, 1, 2, 6, 12, 18, 21, 22, 23, 24]);
    assert.equal(linesIn(cells, SAME).get(22), 'c');
    assert.ok(areNeighbours(0, 1, 6) && areNeighbours(0, 6, 6) && !areNeighbours(5, 6, 6) && !areNeighbours(0, 7, 6) && areNeighbours(3, 4, 5) && !areNeighbours(4, 5, 5));
});

test('a swap counts only when it lays a line; every move is found', () => {
    const plain = lettered('aabcab', 'bcabca', 'cabcab', 'abcabc', 'bcabca', 'cabcab');
    plain[2] = { value: 'q', text: 'q' }; plain[3] = { value: 'a', text: 'a!' }; // a a q a: swapping the q with the a lays three
    assert.equal(linesOfSwap(plain, 2, 3, SAME).size, 3);
    assert.equal(linesOfSwap(plain, 2, 4, SAME).size, 0, 'not neighbours');
    assert.equal(linesOfSwap(plain, 30, 31, SAME).size, 0, 'lays nothing');
    assert.ok(movesOn(plain, SAME).some((move) => move.a === 2 && move.b === 3 && move.values.has('a')));
    for (const move of movesOn(plain, SAME)) assert.ok(linesOfSwap(plain, move.a, move.b, SAME).size >= 3);
});

// The screen names a line before it goes ("Drei Adjektive: …", "8 + 5 + 7 = 20"): it needs the three stones of each.
test('every step of a swap says which lines of three it clears', () => {
    const cells = lettered('aaab..', 'b.....', 'b.....', 'b..ccc', 'b.....', '.....d');
    assert.deepEqual(triplesIn(cells, SAME).map((line) => [line.cells.join(','), line.laid]), [['0,1,2', 'a'], ['6,12,18', 'b'], ['12,18,24', 'b'], ['21,22,23', 'c']]);
    for (const [subject, grade, index] of [['math', 2, 0], ['math', 5, 2], ['math', 3, 0], ['german', 4, 0]]) {
        const random = seeded(grade * 31 + index);
        const board = newBoard({ subject, grade, random, index });
        const [goal] = goalsFor(random, board);
        let steps = 0;
        for (let round = 0; round < 40; round++) {
            let before = newCells(random, board, goal);
            const move = goalMoves(before, board, goal)[0];
            const result = swap(random, before, move.a, move.b, board, goal);
            assert.ok(result.laid);
            [before[move.a], before[move.b]] = [before[move.b], before[move.a]];
            for (const step of result.steps) {
                assert.ok(step.lines.length >= 1);
                assert.deepEqual([...new Set(step.lines.flatMap((line) => line.cells))].sort((a, b) => a - b), [...step.cleared].sort((a, b) => a - b), 'the lines are the cleared stones, no more and no less');
                for (const line of step.lines) {
                    const values = line.cells.map((cell) => before[cell].value);
                    if (board.mode === 'sums' || board.mode === 'pairs') assert.equal(values.reduce((sum, value) => sum + value, 0), line.laid);
                    else assert.ok(values.every((value) => value === line.laid));
                }
                before = step.cells;
                steps += 1;
            }
        }
        assert.ok(steps >= 40);
    }
});

// The screen lets every group go on its own: a group is what belongs together, however many lines it is made of.
test('lines of one kind that share a stone are one group: four in a row, an L, a T', () => {
    const cells = lettered('aaab..', 'b.....', 'b.....', 'b..ccc', 'b.....', '.....d');
    assert.deepEqual(groupsIn(cells, SAME, 'c').map((group) => [group.laid, group.cells.join(','), group.lines.length]),
        [['c', '21,22,23', 1], ['a', '0,1,2', 1], ['b', '6,12,18,24', 2]], 'the goal first; four in a column are one group of two lines');
    const corner = lettered('aaa...', 'a.....', 'a..bbb', '....b.', '....b.', '......');
    assert.deepEqual(groupsIn(corner, SAME).map((group) => group.cells.join(',')), ['0,1,2,6,12', '15,16,17,22,28'], 'an L and a T of five stones each');
    // a corner of three is no line: nothing goes, and no swap is found in it
    const three = lettered('aa....', 'a.....', '......', '......', '......', '......');
    assert.equal(groupsIn(three, SAME).length, 0);
    assert.equal(linesIn(three, SAME).size, 0);
    assert.ok(cornerAt(three, SAME, 0) && cornerAt(three, SAME, 1) && cornerAt(three, SAME, 6) && cornerAt(three, SAME, 7) && !cornerAt(three, SAME, 2));
    assert.ok(hasCorner(three, SAME) && !hasCorner(cells, SAME));
});

test('the groups of a step are its cleared stones, each stone in one group', () => {
    let two = 0;
    for (const [subject, grade, index] of [['math', 2, 0], ['math', 3, 2], ['german', 4, 0], ['english', 4, 1]]) {
        const random = seeded(grade * 17 + index);
        const board = newBoard({ subject, grade, random, index });
        const [goal] = goalsFor(random, board);
        let cells = newCells(random, board, goal);
        for (let round = 0; round < 60; round++) {
            const moves = movesOn(cells, board, goal);
            const move = moves[Math.floor(random() * moves.length)];
            const result = swap(random, cells, move.a, move.b, board, goal);
            for (const step of result.steps) {
                const stones = step.groups.flatMap((group) => group.cells);
                assert.equal(new Set(stones).size, stones.length, 'no stone in two groups');
                assert.deepEqual([...stones].sort((a, b) => a - b), [...step.cleared].sort((a, b) => a - b));
                assert.ok(step.groups.every((group) => group.cells.length >= (board.mode === 'pairs' ? 2 : 3) && group.lines.length >= 1));
                if (step.groups.length > 1) two += 1;
            }
            const own = result.steps[0].groups.filter((group) => group.laid === goal);
            assert.equal(own.reduce((sum, group) => sum + group.cells.length, 0), result.gained, 'what the groups of the goal hold is what the swap gained');
            assert.deepEqual(result.steps[0].groups.map((group) => group.laid === goal), result.steps[0].groups.map((group) => group.laid === goal).sort((a, b) => b - a), 'groups of the goal go first');
            cells = result.cells;
        }
    }
    assert.ok(two >= 5, 'steps with more than one group were among them');
});

// Three of a class touching around a corner are no line, but look like one: a fresh board has none.
test('a fresh board, and one laid out anew, has no three stones of a class around a corner', () => {
    let fresh = 0, again = 0, corners = 0;
    for (const [subject, grade, index] of [['math', 2, 0], ['math', 9, 0], ['german', 3, 0], ['german', 8, 0], ['english', 5, 0], ['italian', 5, 1]]) {
        const random = seeded(grade * 13 + index);
        for (let i = 0; i < 40; i++) {
            const board = newBoard({ subject, grade, random, index });
            const goals = goalsFor(random, board);
            const cells = newCells(random, board, goals[0]);
            assert.ok(!hasCorner(cells, board), `${subject} ${grade}: a fresh board has a corner`);
            fresh += 1;
            const next = reshuffled(random, cells, board, goals[1]);
            assert.ok(isCalm(next, board, goals[1]));
            again += 1;
            if (hasCorner(next, board)) corners += 1;
        }
    }
    assert.ok(fresh === 240 && corners / again < 0.05, `${corners} of ${again} boards laid out anew have a corner`);
});

const KINDS = [['math', 5, 0], ['math', 5, 3], ['math', 6, 0], ['math', 7, 0], ['math', 9, 0], ['math', 10, 0], ['english', 3, 0], ['english', 4, 1], ['italian', 4, 1], ['math', 2, 0], ['math', 4, 0], ['math', 2, 2], ['math', 3, 2], ['math', 4, 2], ['math', 5, 2], ['math', 3, 0], ['german', 2, 0], ['german', 4, 0], ['german', 6, 0], ['german', 9, 1], ['italian', 3, 0]];

test('a board starts calm, stays whole, and always offers the goal', () => {
    for (const [subject, grade, index] of KINDS) {
        const random = seeded(grade + subject.length + index);
        let falls = 0, swaps = 0;
        for (let i = 0; i < 25; i++) {
            const board = newBoard({ subject, grade, random, index });
            const goals = goalsFor(random, board);
            assert.equal(new Set(goals).size, GOALS);
            let cells = newCells(random, board, goals[0]);
            // products and tasks of dividing have few writings, all others enough for a whole board
            const own = board.mode === 'numbers' && !(subject === 'math' && ['rows', 'back', 'powers', 'parts', 'roots', 'logs'].includes(GEMS_BY_GRADE.findLast(({ from }) => from <= grade).boards[index]));
            if (own) assert.equal(alike(cells), 0, 'a fresh board of numbers has no two stones alike');
            for (const goal of goals) {
                if (!isCalm(cells, board, goal)) cells = reshuffled(random, cells, board, goal);
                for (let turn = 0; turn < 10; turn++) {
                    assert.equal(cells.length, board.size * board.size);
                    assert.ok(isCalm(cells, board, goal), `${subject} ${grade}: the board is not calm`);
                    if (own) assert.ok(alike(cells) <= 2, `${alike(cells)} stones look like another`);
                    const moves = goalMoves(cells, board, goal);
                    assert.equal(offers(cells, board, goal), moves.length);
                    const hint = hintFor(random, cells, board, goal);
                    assert.ok(moves.some((move) => move.a === hint || move.b === hint));
                    const move = moves[Math.floor(random() * moves.length)];
                    const result = swap(random, cells, move.a, move.b, board, goal);
                    assert.ok(result.laid && result.gained >= (board.mode === 'pairs' ? 2 : 3));
                    assert.ok(result.steps.length >= 1 && result.steps.every((step) => step.cells.length === cells.length && step.cells.every(Boolean)));
                    falls += result.steps.length - 1; swaps += 1;
                    cells = result.cells;
                }
            }
        }
        // stones that drop may still meet, but new stones are chosen not to add to that
        assert.ok(falls / swaps < 0.5, `${subject} ${grade}: stones fall together by themselves after ${falls} of ${swaps} swaps`);
    }
});

test('laying out anew keeps the stones', () => {
    const random = seeded(8);
    const board = newBoard({ subject: 'math', grade: 5, random, index: 0 });
    const cells = newCells(random, board, board.classes[0].value);
    const again = reshuffled(random, cells, board, board.classes[1].value);
    assert.deepEqual(again.map((stone) => stone.text).sort(), cells.map((stone) => stone.text).sort());
    assert.equal(swap(random, cells, 0, 7, board, board.classes[0].value).laid, false);
});

test('Drachensteine: a writing always lies on the same kind of slab, and a board is laid with all kinds', () => {
    for (const text of ['28', '25+3', '4·7', 'springen', 'hundred']) {
        assert.equal(slabOf(text), slabOf(text));
        assert.ok(slabOf(text) >= 1 && slabOf(text) <= SLABS);
    }
    for (const subject of ['math', 'german']) {
        const board = newBoard({ subject, grade: 3, random: seeded(5) });
        const kinds = new Set(board.classes.flatMap(textsOf).map(slabOf));
        assert.equal(kinds.size, SLABS, `${subject}: kinds ${[...kinds]}`);
    }
});

test('the boards of a run come in another order each time, German words by their kind and by their article', () => {
    const fresh = createFresh(), random = seeded(77), orders = Array.from({ length: 20 }, () => boardOrder(random, fresh));
    assert.deepEqual(boardOrder(random, fresh, true), [0, 1, 2, 3]);
    for (const [i, order] of orders.entries()) {
        assert.deepEqual([...order].sort(), [0, 1, 2, 3]);
        if (i) assert.notEqual(order[0], orders[i - 1][0]);
    }
    const board = newBoard({ subject: 'german', grade: 3, random, index: 1 });
    assert.deepEqual([board.mode, board.by, board.classes.map((cls) => cls.name)], ['words', 'article', ['der', 'die', 'das']]);
    assert.ok(board.classes.every((cls) => cls.forms[0].length >= 12), 'enough words of each article');
});

test('what goes is named in whole sentences, equal stones too', () => {
    const named = (texts, laid, board) => nameOfLines([{ laid, cells: texts.map((_, cell) => cell) }], texts.map((text) => ({ text })), board);
    const numbers = { mode: 'numbers', classes: [{ value: 25, name: '25' }, { value: 20, name: 'twenty' }] }, words = { mode: 'words', classes: [{ value: 'a', name: 'Adjektive' }] };
    assert.equal(named(['5·5', '25', '20+5'], 25, numbers), '5·5, 25 und 20+5: alle ergeben 25');
    assert.equal(named(['5·5', '5·5', '25'], 25, numbers), '5·5 und 25: alle ergeben 25');
    assert.equal(named(['5·5', '5·5', '5·5'], 25, numbers), '5·5 ergibt 25');
    assert.equal(named(['3/6', '0,5', '50 %'], 0.5, { mode: 'numbers', classes: [{ value: 0.5, name: '1/2' }] }), '3/6; 0,5 und 50 %: alle ergeben 1/2');
    assert.equal(named(['25', '25', '25'], 25, numbers), 'Drei Steine mit 25');
    assert.equal(named(['twenty', 'twenty', 'twenty', 'twenty'], 20, numbers), 'Vier Steine mit twenty');
    assert.equal(named(['groß', 'klein', 'groß'], 'a', words), 'Drei Adjektive: groß, klein');
    assert.equal(named(['Hund', 'Baum', 'Tisch'], 'der', { ...words, by: 'article' }), 'Drei mit „der“: Hund, Baum, Tisch');
    assert.equal(named(['8', '5', '7'], 20, { mode: 'sums', classes: [] }), '8 + 5 + 7 = 20');
});
