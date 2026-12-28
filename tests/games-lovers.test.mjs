import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PAIRS, WRONG_ALLOWED, boardsFor, newBoard, newRound, isPair, choose, isWon } from '../src/games/lovers/rules.js';
import { LOVERS_BY_GRADE, LOVERS_TEXT } from '../src/data/lovers.js';
import { createFresh } from '../src/games/fresh.js';
import { seeded } from './seeded.mjs';

const GRADES = Array.from({ length: 13 }, (_, index) => index + 1);
const MOST = { 1: 20, 2: 100, 3: 1000 }; // the largest number a grade knows

test('every stone has a partner on its board, and the numbers fit the grade', () => {
    for (const grade of GRADES) {
        for (let seed = 1; seed <= 40; seed++) {
            for (const board of newRound({ grade, random: seeded(seed * 17 + grade) }).boards) {
                assert.equal(board.stones.length, PAIRS * 2);
                assert.ok(board.target <= (MOST[grade] ?? 1000), `grade ${grade} target ${board.target}`);
                const left = [...board.stones];
                while (left.length) {
                    const number = left.pop();
                    assert.ok(Number.isInteger(number) && number > 0 && number < board.target, `${number} of ${board.target}`);
                    const partner = left.indexOf(board.target - number);
                    assert.ok(partner >= 0, `${number} has a partner for ${board.target}`);
                    left.splice(partner, 1);
                }
            }
        }
    }
});

test('a board shows as many different pairs as its target has', () => {
    for (const row of LOVERS_BY_GRADE) {
        for (const spec of row.boards.flat()) {
            const board = newBoard(spec, seeded(3));
            const different = new Set(board.stones.map((n) => Math.min(n, board.target - n))).size;
            assert.equal(different, Math.min(PAIRS, Math.floor(spec.target / 2 / spec.step)), JSON.stringify(spec));
            assert.ok(board.stones.every((n) => n % spec.step === 0));
        }
    }
    assert.ok(boardsFor(1)[0].every((board) => board.target === 10), 'the first in love make ten');
    assert.ok(boardsFor(2)[1].some((board) => board.target === 100 && board.step === 10));
});

test('the next round has other boards and other pairs', () => {
    for (const grade of [1, 2, 3, 4, 7]) {
        const fresh = createFresh(), random = seeded(grade * 31), targets = new Set();
        let before = null;
        for (let round = 0; round < 12; round++) {
            const { boards } = newRound({ grade, random, fresh }), last = boards.at(-1);
            assert.notEqual(`${boards[0].target}:${boards[0].stones}`, `${last.target}:${last.stones}`);
            assert.notDeepEqual([last.target, ...last.stones], before);
            before = [last.target, ...last.stones];
            for (const { target } of boards) targets.add(target);
        }
        assert.ok(targets.size >= 3, `grade ${grade}: only ${[...targets]}`);
    }
});

test('while the class has not had this year\'s larger numbers, the boards stay inside last year\'s', () => {
    const targets = (grade, closed) => boardsFor(grade, closed).map((list) => Math.max(...list.map((board) => board.target)));
    assert.deepEqual(targets(2, ['math:range']), [20, 20]); // not 100 by tens
    assert.deepEqual(targets(2, ['math:timesTens']), targets(2, [])); // another closed topic changes nothing
    assert.deepEqual(targets(3, ['math:range']), [100, 100]);
    assert.deepEqual(targets(4, ['math:range']), targets(4, [])); // grade 3 already reckons to 1000
    assert.deepEqual(targets(1, ['math:range']), [10, 10]); // class 1 before the numbers to 20: only what makes 10
    assert.deepEqual(boardsFor(1, ['math:overTen']).map((list) => list.map((board) => board.target)), [[10], [20]]); // 5 + 7 goes over the ten, 13 + 7 does not
    assert.deepEqual(boardsFor(1, ['math:range', 'math:overTen']).flat().map((board) => board.target), [10, 10]);
    assert.ok(boardsFor(1)[1].some((board) => board.target > 10 && board.target < 20) && boardsFor(2, ['math:overTen']).flat().every((board) => !board.needs));
    for (const grade of GRADES) {
        const most = { 1: 10, 2: 20, 3: 100 }[grade] ?? 1000;
        for (const board of newRound({ grade, random: seeded(grade), closed: ['math:range'] }).boards) {
            assert.ok(board.stones.every((number) => number < board.target) && board.target <= most, `grade ${grade}: ${board.target}`);
        }
    }
});

test('a right pair leaves, a wrong one stays and is counted, nothing else happens', () => {
    let state = newRound({ grade: 1, random: seeded(5) });
    const board = state.boards[0];
    const a = 0, b = board.stones.findIndex((n, i) => i !== a && n + board.stones[a] === 10);
    const c = board.stones.findIndex((n, i) => i !== a && n + board.stones[a] !== 10);
    assert.ok(isPair(board, a, b) && !isPair(board, a, c) && !isPair(board, a, a));
    let result;
    ({ state, result } = choose(state, a, c));
    assert.equal(result, 'wrong');
    assert.deepEqual([state.wrong, state.gone.length], [1, 0]);
    assert.equal(choose(state, a, a).result, 'none');
    assert.equal(choose(state, a, 99).result, 'none');
    ({ state, result } = choose(state, a, b));
    assert.equal(result, 'pair');
    assert.deepEqual(state.gone, [a, b]);
    assert.equal(choose(state, a, c).result, 'none'); // a stone that left cannot be chosen again
    assert.equal(state.wrong, 1);
});

// Plays a round to its end. `slip`: how often the child takes a stone that does not fit. -> the finished state, taps
function play(grade, seed, slip) {
    const random = seeded(seed), hands = seeded(seed + 500);
    let state = newRound({ grade, random }), turns = 0;
    const seen = [];
    while (!state.done) {
        assert.ok(++turns < 5000, 'the round ends');
        const board = state.boards[state.current];
        const free = board.stones.map((_, index) => index).filter((index) => !state.gone.includes(index));
        const a = free[Math.floor(hands() * free.length)];
        const fitting = free.filter((index) => isPair(board, a, index));
        const others = free.filter((index) => index !== a);
        const b = hands() < slip ? others[Math.floor(hands() * others.length)] : fitting[0];
        const { state: after, result } = choose(state, a, b);
        if (result === 'board' || result === 'round') seen.push(result);
        state = after;
    }
    return { state, seen };
}

test('a round can always be finished; a child who knows the pairs wins, blind tapping does not', () => {
    for (const grade of [1, 2, 3, 4, 9]) {
        let knowing = 0, blind = 0;
        for (let seed = 1; seed <= 200; seed++) {
            const sure = play(grade, seed, 0.05);
            assert.deepEqual(sure.seen, ['board', 'round']);
            if (isWon(sure.state)) knowing += 1;
            if (isWon(play(grade, seed, 1).state)) blind += 1;
        }
        assert.ok(knowing >= 194, `grade ${grade}: knowing wins ${knowing} of 200`);
        assert.equal(blind, 0, `grade ${grade}: blind tapping wins ${blind} of 200`);
    }
});

test('a round is won with few wrong pairs only', () => {
    const done = { done: true, wrong: WRONG_ALLOWED };
    assert.ok(isWon(done));
    assert.ok(!isWon({ ...done, wrong: WRONG_ALLOWED + 1 }));
    assert.ok(!isWon({ ...done, done: false }));
});

test('the lines name the numbers and never the answer to a wrong pair', () => {
    assert.equal(LOVERS_TEXT.right(3, 7, 10), '3 + 7 = 10. Die beiden sind verliebt!');
    assert.ok(LOVERS_TEXT.wrong(4, 7, 11).startsWith('4 + 7 = 11.'));
    assert.ok(!/\d/.test(LOVERS_TEXT.wrong('', '', '').replace('+', '').replace('=', '')));
});

test('the rules stay pure', () => {
    const source = readFileSync(new URL('../src/games/lovers/rules.js', import.meta.url), 'utf8');
    assert.ok(!/Math\.random|Date\.now|document\.|window\./.test(source));
});
