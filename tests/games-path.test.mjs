import test from 'node:test';
import assert from 'node:assert/strict';
import { BOARDS, GOAL_LINE, NEEDED, SIZE_OF, STEP_KINDS, TRIES, stepKind, allWays, drawnOut, isNextTo, isRight, isWay, isWon, lostLine, newRound, step, takenBack, totalOf, triesLine, whyWrong } from '../src/games/path/rules.js';
import { seeded } from './seeded.mjs';

const rounds = (grade, count = 40) => { const random = seeded(grade * 17); return Array.from({ length: count }, () => newRound({ grade, random })); };

test('the ways over the board: neighbours only, every way from corner to corner known', () => {
    assert.ok(isNextTo(0, 1, 4) && isNextTo(0, 4, 4) && !isNextTo(3, 4, 4) && !isNextTo(0, 5, 4) && !isNextTo(0, 0, 4));
    assert.ok(isNextTo(2, 5, 3) && !isNextTo(2, 3, 3));
    assert.equal(allWays(3).length, 12);
    assert.equal(allWays(4).length, 184);
    assert.equal(new Set(allWays(4).map((way) => way.join())).size, 184);
});

test('every board can be solved, by its own way and by few others', () => {
    for (let grade = 2; grade <= 8; grade++) {
        const right = { 3: 0, 4: 0 }, all = { 3: 0, 4: 0 };
        for (const round of rounds(grade)) {
            assert.equal(round.length, BOARDS);
            for (const board of round) {
                const ways = allWays(board.size);
                assert.equal(board.size, SIZE_OF[board.mode]);
                assert.equal(board.cells.length, board.size ** 2);
                assert.ok(isWay(board, board.solution) && isRight(board, board.solution), `grade ${grade} ${board.mode}`);
                assert.ok(board.prompt.length > 0);
                right[board.size] += ways.filter((way) => isRight(board, way)).length;
                all[board.size] += ways.length;
                for (const way of ways) assert.ok(totalOf(board, way) >= 0);
                for (const cell of board.cells) assert.ok(cell.text.length <= 3, cell.text);
            }
        }
        assert.ok(right[3] / all[3] < 0.13, `grade ${grade}: ${right[3] / all[3]} of the ways on small boards are right`);
        if (all[4]) assert.ok(right[4] / all[4] < 0.05, `grade ${grade}: ${right[4] / all[4]} of the ways on large boards are right`);
    }
});

test('boards fit the grade', () => {
    const modes = (grade) => new Set(rounds(grade).flat().map((board) => board.mode));
    assert.deepEqual([...modes(2)], ['sum']);
    assert.deepEqual([...modes(3)].sort(), ['multiples', 'sum']);
    assert.deepEqual([...modes(5)].sort(), ['multiples', 'signed', 'sum']);
    for (const board of rounds(2).flat()) {
        assert.ok(board.cells.every((cell) => cell.value >= 1 && cell.value <= 9));
        assert.ok(board.target <= 81);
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
    assert.deepEqual(step([0], 1, 4), [0, 1]);
    assert.deepEqual(step([0, 1], 5, 4), [0, 1, 5]);
    assert.deepEqual(step([0, 1, 5], 1, 4), [0, 1]);
    assert.deepEqual(step([0, 1, 5], 5, 4), [0, 1, 5]);
    assert.deepEqual(step([0, 1, 5], 0, 4), [0]);
    assert.deepEqual(step([0, 1], 10, 4), [0, 1]);
    assert.deepEqual(step([0, 1, 2], 3, 3), [0, 1, 2], 'the end of a row is not next to the start of the next');
    assert.deepEqual(step([0, 1, 2], 5, 3), [0, 1, 2, 5]);
});

// A child who reckons: walks on, does not step where the total would overshoot (adding) or onto a number
// outside the row, enters the goal only when the total fits, and steps back when stuck.
// -> cell-steps taken, forwards and back; never a wrong way handed in.
function reckoning(board, random) {
    let steps = 0;
    const fits = (way, cell) => {
        if (board.mode === 'multiples') return board.cells[cell].value % board.factor === 0;
        const total = totalOf(board, [...way, cell]);
        if (cell === board.goal) return total === board.target;
        return board.mode !== 'sum' || total + board.cells[board.goal].value <= board.target;
    };
    const walk = (way) => {
        if (way.at(-1) === board.goal) return isRight(board, way);
        const open = board.cells.map((_, cell) => cell).filter((cell) => isNextTo(way.at(-1), cell, board.size) && !way.includes(cell) && fits(way, cell));
        for (const cell of open.map((each) => [random(), each]).sort((a, b) => a[0] - b[0]).map((pair) => pair[1])) {
            steps += 1;
            if (walk([...way, cell])) return true;
            steps += 1;
        }
        return false;
    };
    assert.ok(walk([board.start]));
    return steps;
}

test('four of five boards win; who reckons finds every way in a short round, who draws any way does not win', () => {
    assert.ok(isWon(NEEDED) && !isWon(NEEDED - 1));
    for (const grade of [2, 3, 5]) {
        const random = seeded(grade + 40);
        let won = 0;
        const steps = [];
        for (let i = 0; i < 400; i++) {
            const round = newRound({ grade, random });
            steps.push(round.reduce((sum, board) => sum + reckoning(board, random), 0));
            const found = round.filter((board) => {
                const ways = allWays(board.size);
                for (let attempt = 0; attempt < TRIES; attempt++) if (isRight(board, ways[Math.floor(random() * ways.length)])) return true;
                return false;
            }).length;
            if (isWon(found)) won += 1;
        }
        steps.sort((a, b) => a - b);
        assert.ok(steps[200] <= 130, `grade ${grade}: a round takes ${steps[200]} steps`);
        assert.ok(won / 400 < 0.05, `grade ${grade}: drawing any way wins ${won / 400}`);
    }
});

test('a wrong way: the line names the real reason, on every kind of board', () => {
    const seen = new Set();
    for (const board of rounds(5, 12).flat()) {
        for (const way of allWays(board.size).filter((each) => !isRight(board, each))) {
            const { line, cell } = whyWrong(board, way);
            seen.add(board.mode);
            if (board.mode === 'multiples') {
                assert.ok(board.cells[cell].value % board.factor !== 0);
                assert.ok(way.slice(0, way.indexOf(cell)).every((each) => board.cells[each].value % board.factor === 0), 'the first one is named');
                assert.equal(line, `${board.cells[cell].value} ist nicht in der ${board.factor}er-Reihe.`);
            } else {
                assert.equal(cell, null);
                assert.equal(line, board.mode === 'signed' ? `Du kommst bei ${totalOf(board, way)} an, nicht bei ${board.target}.` : `Zusammen sind das ${totalOf(board, way)}, nicht ${board.target}.`);
                assert.notEqual(totalOf(board, way), board.target);
            }
        }
    }
    assert.deepEqual([...seen].sort(), ['multiples', 'signed', 'sum']);
});

test('a way rolls back to its start and is drawn from it, one cell at a time', () => {
    assert.deepEqual(takenBack([0, 1, 4, 5]), [[0, 1, 4], [0, 1], [0]]);
    assert.deepEqual(drawnOut([0, 1, 4]), [[0], [0, 1], [0, 1, 4]]);
});

test('tries, goal and the end of a round in words', () => {
    assert.deepEqual([3, 1, 0].map(triesLine), ['Noch 3 Versuche', 'Noch 1 Versuch', 'Alle Versuche benutzt']);
    assert.equal(GOAL_LINE, 'Schaffst du 4 von 5?');
    assert.equal(lostLine(2, 'Luma'), '2 von 5 Wegen gefunden. Luma hat gern mit dir gespielt. Schaffst du 4?');
});

test('Zahlenweg: every stone has one of the shapes, and no two neighbours the same one', () => {
    for (const size of [3, 4]) {
        for (let cell = 0; cell < size * size; cell++) {
            const kind = stepKind(cell, size);
            assert.ok(Number.isInteger(kind) && kind >= 1 && kind <= STEP_KINDS);
            if (cell % size < size - 1) assert.notEqual(kind, stepKind(cell + 1, size));
            if (cell + size < size * size) assert.notEqual(kind, stepKind(cell + size, size));
        }
    }
});
