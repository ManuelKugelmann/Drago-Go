import test from 'node:test';
import assert from 'node:assert/strict';
import { TRIO_BY_GRADE } from '../src/data/trio.js';
import { GAMES } from '../src/games/games.js';
import { GOAL, SIZE, TRIPLES, areNeighbours, boardsFor, cellsOf, grown, hintFor, isCalm, isOwn, movesOf, newBoard, numbersOf, sumOf, sumsAt, swap, written } from '../src/games/trio/rules.js';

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

test('three cells that touch side by side: 48 in a row or column, 100 around a corner', () => {
    assert.equal(TRIPLES.length, 148);
    for (const triple of TRIPLES) {
        assert.equal(new Set(triple).size, 3);
        const links = [[0, 1], [0, 2], [1, 2]].filter(([a, b]) => areNeighbours(triple[a], triple[b])).length;
        assert.equal(links, 2, `${triple} hang together`);
    }
    assert.equal(new Set(TRIPLES.map((triple) => [...triple].sort((a, b) => a - b).join())).size, 148, 'none twice');
    assert.ok(!areNeighbours(5, 6), 'the end of one row and the start of the next do not touch');
    assert.ok(!areNeighbours(0, 7), 'corner to corner is not side by side');
});

test('every grade has boards, and their numbers follow the plan', () => {
    for (let grade = 1; grade <= 13; grade++) {
        const boards = boardsFor(grade);
        assert.ok(boards.length >= 2, `grade ${grade}`);
        for (const board of boards) {
            const numbers = numbersOf(board);
            assert.ok(numbers.length >= 9, `grade ${grade} ${board.kind}: enough different numbers`);
            assert.ok(numbers.every((number) => Number.isInteger(number) && number >= 1 && number <= board.most));
        }
    }
    assert.equal(boardsFor(1)[0].most, 10, 'grade 1 starts with sums to 10');
    assert.ok(boardsFor(1).every((board) => board.kind === 'plus' || board.kind === 'minus'), 'no times tables in grade 1');
    assert.deepEqual(boardsFor(2).find((board) => board.kind === 'times').first, [2, 5, 10], 'grade 2 meets the rows of 2, 5 and 10');
    assert.equal(boardsFor(undefined), boardsFor(1));
});

test('no 0 and no 1 where it is multiplied: 1 · 7 = 7 would make two equal stones and a 1 a sum', () => {
    for (const { boards } of TRIO_BY_GRADE) {
        for (const board of boards.filter((each) => each.kind === 'times' || each.kind === 'divide')) {
            assert.ok(Math.min(...numbersOf(board)) >= 2, JSON.stringify(board.first));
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
    assert.equal(written('plus', { a: 3, b: 4, c: 7 }), '3 + 4 = 7');
    assert.equal(written('minus', { a: 3, b: 4, c: 7 }), '7 − 3 = 4');
    assert.equal(written('times', { a: 3, b: 4, c: 12 }), '3 · 4 = 12');
    assert.equal(written('divide', { a: 3, b: 4, c: 12 }), '12 : 3 = 4');
});

test('a swap makes a sum in a row, around a corner, or two at once; otherwise nothing', () => {
    const values = quiet();
    Object.assign(values, { 0: 3, 1: 4, 8: 7 }); // 7 lies under the place it belongs to
    assert.ok(isCalm(values, 'plus'));
    const row = swap(values, 'plus', 2, 8);
    assert.deepEqual(row.sums.map((sum) => [sum.cells, sum.a, sum.b, sum.c]), [[[0, 1, 2], 3, 4, 7]]);
    assert.equal(values[2], 101 + 8, 'the board that was handed in is not changed');

    const corner = quiet();
    Object.assign(corner, { 0: 3, 1: 4, 13: 7 }); // after the swap: 3 4 / . 7
    assert.deepEqual(swap(corner, 'plus', 13, 7).sums.map((sum) => [...sum.cells].sort((a, b) => a - b)), [[0, 1, 7]]);

    const two = quiet();
    Object.assign(two, { 0: 3, 1: 4, 3: 5, 4: 2, 8: 7 }); // 7 into the gap of the row 3 4 _ 5 2
    assert.ok(isCalm(two, 'plus'));
    const both = swap(two, 'plus', 2, 8);
    assert.deepEqual(both.sums.map((sum) => written('plus', sum)).sort(), ['2 + 5 = 7', '3 + 4 = 7']);
    assert.deepEqual(cellsOf(both.sums), [0, 1, 2, 3, 4], 'the stone both sums share is counted once');

    assert.deepEqual(swap(values, 'plus', 20, 21).sums, []);
    assert.equal(swap(values, 'plus', 0, 2), null, 'no neighbours');
    assert.equal(swap(values, 'plus', 0, 7), null, 'corner to corner');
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
    Object.assign(values, { 0: 4, 1: 6, 8: 24, 30: 3, 31: 4, 26: 12 }); // 4 · 6 = 24 is true but not of this board
    const moves = movesOf(values, 'times');
    assert.equal(moves.length, 4, 'each of the two sums can be made in a row or around a corner');
    assert.equal(moves.filter((move) => move.sums.some((sum) => isOwn(board, sum))).length, 2);
    for (let seed = 1; seed <= 20; seed++) assert.equal(written('times', hintFor(values, board, seeded(seed)).sums[0]), '3 · 4 = 12');
    assert.equal(hintFor(quiet(), board, seeded(1)), null);
});

test('fresh boards: no finished sum, a few swaps that make one, never none', () => {
    for (const grade of [1, 2, 3, 4]) {
        boardsFor(grade).forEach((board, index) => {
            const random = seeded(100 * grade + index);
            for (let n = 0; n < 12; n++) {
                const values = newBoard(board, random), moves = movesOf(values, board.kind);
                const label = `grade ${grade} board ${index} #${n}`;
                assert.equal(values.length, SIZE * SIZE);
                assert.ok(values.every((value) => numbersOf(board).includes(value)), label);
                assert.ok(isCalm(values, board.kind), `${label}: calm`);
                assert.ok(moves.some((move) => move.sums.some((sum) => isOwn(board, sum))), `${label}: a sum of its own to find`);
                assert.ok(moves.length <= 24, `${label}: ${moves.length} of 60 swaps make a sum – too easy to hit blindly`);
            }
        });
    }
});

test('a whole game by hints: after every swap the board is calm again and has a swap', () => {
    for (const grade of [1, 2, 3, 5]) {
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
