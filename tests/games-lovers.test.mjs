import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PAIRS, WRONG_ALLOWED, boardsFor, newBoard, newRound, isPair, choose, isReckoned, isWon, saidOf, sumOf } from '../src/games/lovers/rules.js';
import { factIn } from '../src/tasks/facts.js';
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
                    if (board.stones.some((each) => each < 0)) assert.ok(grade >= 5 && Number.isInteger(number) && number !== 0 && number >= -20 && number <= board.target + 20, `${number} of ${board.target}`);
                    else assert.ok(Number.isInteger(number) && number > 0 && number < board.target, `${number} of ${board.target}`);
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
            let couples = 0;
            for (let n = spec.from ?? spec.step; n <= spec.target / 2; n += spec.step) if (n && spec.target - n) couples += 1;
            assert.equal(different, Math.min(PAIRS, couples), JSON.stringify(spec));
            assert.ok(board.stones.every((n) => n % spec.step === 0));
            if (!spec.from) assert.equal(couples, Math.floor(spec.target / 2 / spec.step));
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
            assert.ok(board.stones.every((number) => number < board.target || board.stones.some((each) => each < 0)) && board.target <= most, `grade ${grade}: ${board.target}`);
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
    for (const grade of [1, 2, 3, 4, 5, 6, 9]) {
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

test('from class 5 on: couples up to 1000, couples below 0, and from class 6 on couples that make 1, written in two ways', () => {
    const rounds = (grade, closed) => Array.from({ length: 150 }, (_, seed) => newRound({ grade, random: seeded(seed * 7 + grade), closed }).boards).flat();
    const five = rounds(5), below = five.filter((board) => board.stones.some((number) => number < 0));
    assert.ok(five.some((board) => board.target === 1000 && board.stones.some((number) => number % 5)), '347 and 653');
    assert.deepEqual([...new Set(below.map((board) => board.target))].sort((a, b) => a - b), [-10, -5, 0, 5, 10]);
    for (const board of below) {
        assert.equal(board.heart, String(board.target).replace('-', '−'));
        assert.ok(board.texts.every((text, at) => text === String(board.stones[at]).replace('-', '−') && text.length <= 3));
    }
    assert.ok(rounds(5, ['math:negativeSums']).every((board) => board.stones.every((number) => number > 0)), 'not before the class has had numbers below 0');
    for (const grade of [6, 8, 10, 13]) {
        const all = rounds(grade), ones = all.filter((board) => board.writes), ways = (text) => (text.includes('/') ? 'fraction' : text.includes('%') ? 'percent' : 'decimal');
        assert.ok(ones.length > all.length / 2 && all.some((board) => !board.writes));
        const seen = new Set();
        for (const board of ones) {
            assert.equal(board.heart, '1');
            assert.equal(board.target, 100);
            const kinds = new Set(board.texts.map(ways));
            seen.add([...board.writes].sort().join('+')); // the writings of the board: on six couples one of three may happen not to come
            assert.ok([...kinds].every((kind) => board.writes.includes(kind)), `${board.texts} on a board of ${board.writes}`);
            board.stones.forEach((number, at) => {
                const text = board.texts[at], partner = board.stones.findIndex((other, where) => where !== at && isPair(board, at, where) && (kinds.size === 1 || ways(board.texts[where]) !== ways(text)));
                assert.ok(number > 0 && number < 100 && text.length <= 5, text);
                assert.ok(partner >= 0, `${text} has a partner written another way among ${board.texts}`);
                const value = ways(text) === 'fraction' ? text.split('/')[0] / text.split('/')[1] : parseFloat(text.replace(',', '.')) / (ways(text) === 'percent' ? 100 : 1);
                assert.ok(Math.abs(value * 100 - number) < 1e-9, `${text} is ${number} hundredths`);
                if (ways(text) === 'fraction') assert.ok(![2, 5].some((by) => text.split('/').every((part) => part % by === 0)), `${text} is shortened`);
            });
        }
        assert.deepEqual([...seen].sort(), ['decimal', 'decimal+fraction', 'decimal+fraction+percent', 'decimal+percent', 'fraction']);
        const shut = ['math:negativeSums', 'math:decimalSums', 'math:fractionSums', 'math:percent', 'math:power'];
        assert.ok(rounds(grade, shut).every((board) => board.target === 1000 && !board.writes), 'with every topic still ahead the couples make 1000');
        assert.equal(all.some((board) => board.target === 1000), grade < 7, 'from class 7 on the couples up to 1000 are left to the younger ones');
        for (const topic of ['math:negativeSums', 'math:decimalSums', 'math:fractionSums']) assert.ok(rounds(grade, shut.filter((each) => each !== topic)).every((board) => grade < 7 || board.target !== 1000), `with ${topic} had nothing makes 1000`);
        // no writing before the class has had its topic, on the walls with two writings either
        for (const [topic, sign] of [['math:percent', '%'], ['math:fractionSums', '/'], ['math:decimalSums', ',']]) {
            const left = rounds(grade, [topic]);
            assert.ok(left.every((board) => board.texts.every((text) => !text.includes(sign))), `${sign} with ${topic} still ahead`);
            assert.ok(left.some((board) => board.writes) || topic === 'math:decimalSums', 'the other writings are still there');
        }
        assert.ok(rounds(grade, ['math:decimalSums']).some((board) => board.writes?.join() === 'fraction'));
    }
    const mixed = { target: 100, writes: ['fraction', 'decimal', 'percent'], stones: [25, 50, 75], texts: ['1/4', '0,5', '75 %'] }, cold = { target: -10, stones: [5, -15, -3], texts: ['5', '−15', '−3'] };
    assert.deepEqual(saidOf(mixed, 0, 1), { first: '1/4', second: '0,5', sum: '0,75' });
    assert.deepEqual(saidOf(mixed, 2, 1), { first: '75 %', second: '0,5', sum: '1,25' });
    const parts = { target: 100, writes: ['fraction'], stones: [35, 20, 85, 65], texts: ['7/20', '1/5', '17/20', '13/20'] };
    assert.deepEqual(saidOf(parts, 0, 1), { first: '7/20', second: '1/5', sum: '11/20' }); // a wall of fractions says nothing with a comma
    assert.equal(saidOf(parts, 2, 3).sum, '3/2');
    assert.equal(saidOf({ ...parts, stones: [50, 50, 100, 100] }, 2, 3).sum, '2');
    assert.deepEqual(saidOf(cold, 0, 1), { first: '5', second: '(−15)', sum: '−10' });
    assert.deepEqual(saidOf(cold, 1, 2), { first: '−15', second: '(−3)', sum: '−18' });
    assert.equal(LOVERS_TEXT.right('5', '(−15)', '−10'), '5 + (−15) = −10. Die beiden sind verliebt!');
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

test('in the exercise book the first half of a board counts: the last pairs are found without reckoning', () => {
    let state = newRound({ grade: 3, random: seeded(4) });
    const counted = [];
    while (!state.done) {
        const board = state.boards[state.current], left = board.stones.map((_, index) => index).filter((index) => !state.gone.includes(index)), a = left[0];
        counted.push(isReckoned(state));
        state = choose(state, a, left.find((b) => b !== a && isPair(board, a, b))).state;
    }
    assert.deepEqual(counted, state.boards.flatMap(() => Array.from({ length: PAIRS }, (_, n) => n < PAIRS / 2)));
});

test('a stone names the sum reckoned for it; where it is a pair to know by heart, the practice finds its key', () => {
    assert.equal(factIn(sumOf({ target: 100, stones: [30, 70] }, 0)), 'pair 30 70');
    assert.equal(factIn(sumOf({ target: 100, stones: [30, 70] }, 1)), 'pair 30 70');
    assert.equal(factIn(sumOf({ target: 10, stones: [4, 6] }, 0)), 'pair 4 6');
    assert.equal(sumOf({ target: 100, stones: [25, 75], writes: ['percent'] }, 0), ''); // "25 %" is no number pair
    let pairs = 0, none = 0;
    for (let grade = 1; grade <= 13; grade++) {
        const random = seeded(grade * 17);
        for (let i = 0; i < 40; i++) for (const board of newRound({ grade, random }).boards) board.stones.forEach((_, at) => {
            const key = factIn(sumOf(board, at));
            if (!key) { none += 1; return; }
            pairs += 1;
            assert.match(key, /^pair \d+ \d+$/);
            assert.equal(key.split(' ').slice(1).reduce((sum, part) => sum + Number(part), 0), board.target, key);
            assert.ok(!board.writes, key);
        });
    }
    assert.ok(pairs > 1000 && none > 1000, `${pairs} stones of pairs to know by heart, ${none} of others`);
});
