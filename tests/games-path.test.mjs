import test from 'node:test';
import assert from 'node:assert/strict';
import { BOARDS, NEEDED, SIZE, TRIES, allWays, isNextTo, isRight, isWay, isWon, newRound, step, totalOf } from '../src/games/path/rules.js';
import { seeded } from './seeded.mjs';

const rounds = (grade, count = 40) => { const random = seeded(grade * 17); return Array.from({ length: count }, () => newRound({ grade, random })); };

test('the ways over the board: neighbours only, every way from corner to corner known', () => {
    assert.ok(isNextTo(0, 1) && isNextTo(0, 4) && !isNextTo(3, 4) && !isNextTo(0, 5) && !isNextTo(0, 0));
    assert.equal(allWays().length, 184);
    assert.equal(new Set(allWays().map((way) => way.join())).size, 184);
});

test('every board can be solved, by its own way and by few others', () => {
    for (let grade = 2; grade <= 8; grade++) {
        let right = 0, all = 0;
        for (const round of rounds(grade)) {
            assert.equal(round.length, BOARDS);
            for (const board of round) {
                assert.equal(board.cells.length, SIZE * SIZE);
                assert.ok(isWay(board, board.solution) && isRight(board, board.solution), `grade ${grade} ${board.mode}`);
                assert.ok(board.prompt.length > 0);
                right += allWays().filter((way) => isRight(board, way)).length;
                all += allWays().length;
                for (const way of allWays()) assert.ok(totalOf(board, way) >= 0);
                for (const cell of board.cells) assert.ok(cell.text.length <= 3, cell.text);
            }
        }
        assert.ok(right / all < 0.05, `grade ${grade}: ${right / all} of all ways are right`);
    }
});

test('boards fit the grade', () => {
    const modes = (grade) => new Set(rounds(grade).flat().map((board) => board.mode));
    assert.deepEqual([...modes(2)], ['sum']);
    assert.deepEqual([...modes(3)].sort(), ['multiples', 'sum']);
    assert.deepEqual([...modes(5)].sort(), ['multiples', 'signed', 'sum']);
    for (const board of rounds(2).flat()) {
        assert.ok(board.cells.every((cell) => cell.value >= 1 && cell.value <= 9));
        assert.ok(board.target <= 99);
    }
    for (const board of rounds(4).flat().filter((each) => each.mode === 'multiples')) {
        assert.ok(board.factor >= 2 && board.factor <= 10);
        assert.ok(board.cells.every((cell) => cell.value >= 1 && cell.value <= board.factor * 10));
    }
});

test('any way with the right numbers counts; a broken way never does', () => {
    const board = { mode: 'sum', size: 4, start: 0, goal: 15, target: 7, cells: Array.from({ length: 16 }, () => ({ value: 1, text: '1' })) };
    assert.ok(isRight(board, [0, 1, 2, 3, 7, 11, 15]));
    assert.ok(isRight(board, [0, 4, 8, 12, 13, 14, 15]));
    assert.ok(!isRight(board, [0, 1, 5, 4, 8, 12, 13, 14, 15]), 'nine cells are not seven');
    assert.ok(!isRight(board, [0, 1, 2, 3, 7, 11]), 'not at the goal');
    assert.ok(!isRight(board, [0, 5, 10, 15, 11, 7, 15]), 'jumps and a cell twice');
    const rows = { ...board, mode: 'multiples', factor: 3, target: null, cells: board.cells.map((_, cell) => ({ value: [0, 1, 2, 3, 7, 11, 15].includes(cell) ? 6 : 5 })) };
    assert.ok(isRight(rows, [0, 1, 2, 3, 7, 11, 15]) && !isRight(rows, [0, 4, 8, 12, 13, 14, 15]));
});

test('drawing: a neighbour is added, a cell on the way takes it back, anything else changes nothing', () => {
    assert.deepEqual(step([0], 1), [0, 1]);
    assert.deepEqual(step([0, 1], 5), [0, 1, 5]);
    assert.deepEqual(step([0, 1, 5], 1), [0, 1]);
    assert.deepEqual(step([0, 1, 5], 5), [0, 1, 5]);
    assert.deepEqual(step([0, 1, 5], 0), [0]);
    assert.deepEqual(step([0, 1], 10), [0, 1]);
});

test('four of five boards win; who follows the numbers wins, who draws any way does not', () => {
    assert.ok(isWon(NEEDED) && !isWon(NEEDED - 1));
    for (const grade of [2, 3, 5]) {
        const random = seeded(grade + 40);
        let won = 0;
        for (let i = 0; i < 400; i++) {
            const found = newRound({ grade, random }).filter((board) => {
                for (let attempt = 0; attempt < TRIES; attempt++) if (isRight(board, allWays()[Math.floor(random() * 184)])) return true;
                return false;
            }).length;
            if (isWon(found)) won += 1;
        }
        assert.ok(won / 400 < 0.01, `grade ${grade}: drawing any way wins ${won / 400}`);
    }
});
