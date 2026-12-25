import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { NESTS_BY_GRADE, NESTS_TEXT } from '../src/data/nests.js';
import { labelOf, nestsSvg, outlineOf, piecesOf, summed, written } from '../src/games/nests/draw.js';
import { placeOf, roomOf, slantOf } from '../src/games/nests/lie.js';
import { TIPS, boardsFor, isSolved, isWon, laid, look, newRound, resultOf, stateOf, tintsOf, tipFor, twice } from '../src/games/nests/rules.js';
import { seeded } from './seeded.mjs';

const GRADES = [1, 2, 3, 4, 5, 6, 7, 10, 13];
const rounds = (grade, count = 25, closed = []) => { const random = seeded(grade * 19 + 3); return Array.from({ length: count }, () => newRound({ grade, random, closed })); };
const boards = (grade, closed) => rounds(grade, 25, closed).flat();

/** Counts the solutions of a board by trying everything, two at most. */
function solutions({ size, numbers, nests }) {
    const nestOf = []; nests.forEach((nest) => nest.cells.forEach((cell) => { nestOf[cell] = nest; }));
    let filled = Array(size * size).fill(null), found = 0;
    const go = (cell) => {
        if (found > 1) return;
        if (cell === size * size) { found += 1; return; }
        for (const value of numbers) {
            filled[cell] = value;
            const line = filled.some((other, at) => at !== cell && other === value && (Math.floor(at / size) === Math.floor(cell / size) || at % size === cell % size));
            const nest = nestOf[cell];
            if (!line && (nest.kind === 'open' ? nest.target === value : stateOf(nest, filled) !== 'wrong')) go(cell + 1);
            filled[cell] = null;
        }
    };
    go(0);
    return found;
}

test('every board has one solution, and the program knows it', () => {
    for (const grade of GRADES) {
        for (const board of boards(grade)) {
            assert.ok(isSolved(board, board.solution));
            assert.equal(twice(board.size, board.solution).size, 0);
            assert.deepEqual(board.nests.flatMap(({ cells }) => cells).sort((a, b) => a - b), [...Array(board.size ** 2).keys()], 'every cell is in one nest');
        }
        for (const board of boards(grade).slice(0, 12)) assert.equal(solutions(board), 1, `grade ${grade}`);
    }
});

test('nobody has to guess: every next egg can be found by one look', () => {
    for (const grade of GRADES) {
        for (const board of boards(grade)) {
            let filled = laid(board);
            while (filled.includes(null)) {
                const seen = look(board, filled);
                assert.ok(seen.size > 0);
                for (const [cell, value] of seen) { assert.equal(value, board.solution[cell]); filled = filled.with(cell, value); }
            }
            assert.ok(isSolved(board, filled));
        }
    }
});

test('the boards are as planned: numbers and signs of the grade, few eggs lying there already', () => {
    for (const grade of GRADES) {
        for (const round of rounds(grade)) {
            const plans = boardsFor(grade);
            assert.equal(round.length, plans.length);
            round.forEach((board, index) => {
                const { numbers, kinds, single } = plans[index];
                assert.deepEqual(board.numbers, numbers);
                assert.ok(board.nests.filter(({ kind }) => kind === 'open').length <= single + 1);
                for (const { kind, cells, target } of board.nests) {
                    assert.ok(kind === 'open' || kinds[kind] || kind === 'plus', kind);
                    assert.ok(cells.length <= 3 && Number.isInteger(target));
                    if (kind === 'minus' || kind === 'divide') assert.equal(cells.length, 2);
                }
            });
        }
    }
    for (const { boards: plans } of NESTS_BY_GRADE) for (const { numbers } of plans) assert.ok(numbers.length >= 3 && numbers.length <= 5);
});

test('what the class has not had yet is left out', () => {
    assert.ok(boards(2, ['math:times']).every(({ nests }) => nests.every(({ kind }) => kind !== 'times')));
    assert.ok(boards(5, ['math:negativeSums', 'math:negativeTimes']).every(({ numbers }) => numbers.every((number) => number > 0)));
    assert.ok(boards(6, ['math:fractionSums']).every(({ fractions }) => !fractions));
    assert.ok(boards(6).some(({ fractions }) => fractions));
});

test('a nest tells what it comes to, and a number twice in a line is seen', () => {
    const nest = { cells: [0, 1], kind: 'plus', target: 5 };
    assert.equal(stateOf(nest, [2, null, null]), 'open');
    assert.equal(stateOf(nest, [2, 3, null]), 'right');
    assert.equal(stateOf(nest, [2, 1, null]), 'wrong');
    assert.equal(resultOf('minus', [2, 7]), 5);
    assert.equal(resultOf('divide', [2, 8]), 4);
    assert.ok(Number.isNaN(resultOf('divide', [3, 8])));
    assert.deepEqual([...twice(3, [1, null, 1, 2, 3, null, null, 3, null])].sort(), [0, 2, 4, 7]);
});

test('a tip puts right what is wrong first, then lays an egg that can be found', () => {
    for (const board of boards(3)) {
        const start = laid(board), cell = tipFor(board, start);
        assert.ok(look(board, start).has(cell));
        const wrong = start.with(cell, board.numbers.find((number) => number !== board.solution[cell]));
        assert.equal(tipFor(board, wrong), cell);
        assert.equal(tipFor(board, board.solution), -1);
    }
    assert.ok(isWon(0) && isWon(TIPS) && !isWon(TIPS + 1));
});

test('eggs laid at random do not fill a board', () => {
    const roll = seeded(8);
    for (const board of boards(1).concat(boards(4))) assert.ok(!isSolved(board, laid(board).map((value) => value ?? board.numbers[Math.floor(roll() * board.numbers.length)])));
});

test('numbers, sums and labels are written the German way', () => {
    assert.equal(written(5, true), '1¼');
    assert.equal(written(4, true), '1');
    assert.equal(written(-3), '−3');
    assert.equal(summed('times', [2, -3], -6), '2 · (−3) = −6');
    assert.equal(summed('minus', [2, 7], 5), '7 − 2 = 5');
    assert.equal(summed('plus', [2, 3], 5, true), '½ + ¾ = 1¼');
    assert.equal(summed('divide', [3, 4], NaN), '4 : 3 geht nicht auf');
    const nests = [{ kind: 'plus', target: 5 }, { kind: 'open', target: 1 }];
    assert.deepEqual(labelOf(nests[0], { nests }), { sign: '', number: '5' });
    assert.deepEqual(labelOf(nests[0], { nests: [...nests, { kind: 'times', target: 6 }] }), { sign: '+', number: '5' });
});

test('nests side by side have different colours, and each is drawn', () => {
    for (const grade of [1, 4, 7]) {
        for (const board of boards(grade)) {
            const tints = tintsOf(board), nestOf = [], { size } = board;
            board.nests.forEach(({ cells }, index) => cells.forEach((cell) => { nestOf[cell] = index; }));
            for (let cell = 0; cell < size * size; cell++) for (const next of [cell % size < size - 1 ? cell + 1 : cell, cell + size < size * size ? cell + size : cell]) assert.ok(nestOf[next] === nestOf[cell] || tints[nestOf[next]] !== tints[nestOf[cell]]);
            assert.equal(nestsSvg(board, tints).match(/<g data-nest/g).length, board.nests.length);
        }
    }
});

test('a nest is put together from painted pieces, with a corner where it bends', () => {
    // 3 x 3 board, a nest round a corner: 0 1 above, 3 below 0
    assert.deepEqual(piecesOf([0, 1, 3], 3), [{ cell: 0, piece: 'nest-6' }, { cell: 1, piece: 'nest-8' }, { cell: 3, piece: 'nest-1' }, { cell: 0, piece: 'nest-in-2' }]);
    assert.deepEqual(piecesOf([2, 3], 3).map(({ piece }) => piece), ['nest-0', 'nest-0'], 'the end of a row is no neighbour of the next one');
    for (const board of GRADES.flatMap((grade) => boards(grade))) for (const { cells } of board.nests) for (const { piece } of piecesOf(cells, board.size)) assert.ok(existsSync(`public/art/boards/${piece}.webp`), piece);
});

test('the line round a nest has a stroke for every outer side and one for every bend, none inside', () => {
    const strokes = (cells) => outlineOf(cells, 3).match(/M/g).length;
    assert.equal(strokes([4]), 4);
    assert.equal(strokes([3, 4]), 6);
    assert.equal(strokes([0, 1, 3]), 9); // eight sides and the bend
    assert.doesNotMatch(outlineOf([0, 1, 3], 3), /NaN|undefined/);
});

test('the words fit a phone', () => {
    const { wants, right, solved } = NESTS_TEXT, name = 'Seerosenschweif';
    for (const line of [...Object.values(wants).map((want) => want('385')), ...right, ...solved, NESTS_TEXT.teach, NESTS_TEXT.off('5 · 7 · 11 = 385', '105'), NESTS_TEXT.twice('−3'), NESTS_TEXT.rule]) assert.ok(line.length <= 56, `${line.length}: ${line}`);
    for (const line of [NESTS_TEXT.won(name, 0), NESTS_TEXT.won(name, 2), NESTS_TEXT.lost(name, 12, TIPS)]) assert.ok(line.length <= 130, line);
});

test('the board lies bent: every cell in its picture, neighbours meet, and rows and columns are still to be followed', () => {
    for (const size of [3, 4]) {
        const { wide, high } = roomOf(size), middle = (cell) => placeOf((cell % size) + 0.5, Math.floor(cell / size) + 0.5, size);
        for (let cell = 0; cell < size * size; cell++) {
            const column = cell % size, row = Math.floor(cell / size), [x, y] = placeOf(column, row, size), { down, aside } = slantOf(cell, size);
            assert.ok(Math.abs(down) < 0.2 && Math.abs(aside) < 0.2, 'nothing on it is squashed');
            for (const [a, b] of [[1, 0], [0, 1], [1, 1]]) { // the slanted picture of the cell ends where the next one begins
                const [u, v] = placeOf(column + a, row + b, size);
                assert.ok(Math.abs(x + a + aside * b - u) < 1e-9 && Math.abs(y + b + down * a - v) < 1e-9, `${size}: cell ${cell}`);
                assert.ok(u >= 0 && u <= wide + 1e-9 && v >= 0 && v <= high + 1e-9);
            }
            if (column < size - 1) assert.ok(Math.abs(middle(cell + 1)[1] - middle(cell)[1]) < 0.25, 'the next one of the row lies beside it');
            if (row < size - 1) assert.ok(Math.abs(middle(cell + size)[0] - middle(cell)[0]) < 0.25, 'the next one of the column lies under it');
        }
        assert.ok(Array.from({ length: size }, (_, column) => middle(column)[1]).some((y) => Math.abs(y - middle(0)[1]) > 0.08), 'a row is no straight line');
    }
});
