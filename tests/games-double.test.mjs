import test from 'node:test';
import assert from 'node:assert/strict';
import { DIRECTIONS, drop, firstField, melted, roll, stuck } from '../src/games/double/board.js';
import { ASKS, DROPS, SIZE, added, asksOf, bandFor, forgiven, isWon, joinedTo, mistakes, newRound, question, rowOf, shown } from '../src/games/double/rules.js';
import { DOUBLE_BANDS, DOUBLE_TEXT } from '../src/data/double.js';
import { topicsOf } from '../src/tasks/topics.js';
import { factIn } from '../src/tasks/facts.js';
import { seeded } from './seeded.mjs';

const GRADES = [1, 2, 3, 4, 5, 6, 7, 10, 13];
const _ = null;
const WAYS = Object.keys(DIRECTIONS);
const weight = (field) => field.reduce((sum, step) => sum + (step === null ? 0 : 2 ** step), 0);
const rounds = (grade, count = 200, closed = []) => Array.from({ length: count }, (unused, seed) => newRound({ grade, random: seeded(seed * 31 + grade), closed }));

// A whole round as the screen plays it: slide(field) names a direction, answer(question) one of its choices.
function play(round, random, slide, answer, most = 400) {
    let field = round.field, made = [], missed = 0, asked = 0, moves = 0, melts = 0;
    while (moves < most) {
        if (stuck(field, SIZE)) { field = melted(field, SIZE); melts += 1; }
        const result = roll(field, SIZE, slide(field));
        if (result.rolled.length === 0) continue;
        moves += 1;
        field = result.field;
        const after = joinedTo(round, made, result.joined);
        for (const step of after.asks) {
            asked += 1;
            if (answer(question(random, round, step)).kind !== 'right') missed += 1;
        }
        made = after.made;
        if (after.over) return { missed, asked, moves, melts, over: true };
        for (let n = 0; n < DROPS; n++) field = drop(random, field)?.field ?? field;
    }
    return { missed, asked, moves, melts, over: false };
}

test('the bands: every one names its place in the curriculum, and a band that waits names a topic of its own grade', () => {
    for (const band of DOUBLE_BANDS) {
        assert.match(band.source, /LehrplanPLUS/);
        for (const needs of [band.needs ?? []].flat()) assert.ok(topicsOf('math', band.fromGrade).some((topic) => (topic.id ?? topic) === needs), `${needs} is no topic of grade ${band.fromGrade}`);
    }
    assert.deepEqual(DOUBLE_BANDS.map((band) => band.fromGrade), [...DOUBLE_BANDS.map((band) => band.fromGrade)].sort((a, b) => a - b));
});

test('a row is a start and its doubles: every ball is a true sum a + a', () => {
    assert.deepEqual(rowOf(3, 4), [3, 6, 12, 24, 48]);
    for (const band of DOUBLE_BANDS) {
        for (const start of band.starts) {
            const row = rowOf(start, band.steps);
            assert.equal(row.length, band.steps + 1);
            row.forEach((value, step) => step > 0 && assert.equal(value, row[step - 1] + row[step - 1]));
        }
    }
});

test('no number leaves the range of its grade, and every one fits a ball', () => {
    const most = { 1: 20, 2: 100, 3: 1000, 4: 1_000_000 };
    for (const band of DOUBLE_BANDS) {
        for (const start of band.starts) {
            const round = { per: band.per ?? 1, values: rowOf(start, band.steps) };
            if (most[band.fromGrade]) assert.ok(round.values.at(-1) <= most[band.fromGrade], `grade ${band.fromGrade}: ${round.values.at(-1)}`);
            for (const value of round.values) assert.ok(shown(round, value).length <= 6, `${shown(round, value)} is too long for a ball`);
        }
    }
});

test('a band waits for its topic only in its own grade; later the class has had it', () => {
    assert.equal(bandFor(1).fromGrade, 1);
    assert.deepEqual([[], ['math:range'], ['math:overTen'], ['math:range', 'math:overTen']].map((closed) => bandFor(1, closed).steps), [4, 3, 3, 3], 'class 1 doubles to 8 until it goes over the ten');
    assert.equal(bandFor(2, ['math:range', 'math:overTen']).steps, 4, 'class 2 has had all of class 1');
    assert.equal(bandFor(2, ['math:range']).fromGrade, 1);
    assert.equal(bandFor(2).fromGrade, 2);
    assert.equal(bandFor(3, ['math:range']).fromGrade, 2, 'the range of grade 3 is closed, the one of grade 2 long had');
    assert.equal(bandFor(3).fromGrade, 3);
    assert.equal(bandFor(4, ['math:largeNumbers']).fromGrade, 3);
    assert.ok(bandFor(5, ['math:negativeSums']).starts.every((start) => start > 0));
    assert.ok(bandFor(5).starts.some((start) => start < 0));
    assert.equal(bandFor(6, ['math:decimalSums']).per, undefined);
    assert.equal(bandFor(6).per, 100);
    assert.equal(bandFor(13).per, 100);
});

test('the words: a comma for hundredths, a real minus, brackets after a plus', () => {
    const wholes = { per: 1 }, hundredths = { per: 100 };
    assert.equal(shown(wholes, 48000), '48\u00a0000');
    assert.equal(shown(wholes, -24), '−24');
    assert.equal(shown(hundredths, 25), '0,25');
    assert.equal(shown(hundredths, 240), '2,4');
    assert.equal(shown(hundredths, -50), '−0,5');
    assert.equal(added(wholes, -3), '(−3)');
    assert.equal(added(hundredths, 75), '0,75');
    assert.equal(DOUBLE_TEXT.ask('(−3)'), '(−3) + (−3) = ?');
    assert.equal(DOUBLE_TEXT.told('Fast!', '0,75', '1,5'), 'Fast! 0,75 + 0,75 = 1,5');
    for (const line of [DOUBLE_TEXT.first, DOUBLE_TEXT.onward, DOUBLE_TEXT.melt('Flämmchen')]) assert.ok(line.length <= 54, line);
});

test('rolling: balls go as far as they can, two equal ones become the next, and a ball joins once in a move', () => {
    const row = (cells, way) => roll([...cells, ...Array(12).fill(_)], 4, way).field.slice(0, 4);
    assert.deepEqual(row([_, 0, _, 0], 'left'), [1, _, _, _]);
    assert.deepEqual(row([_, 0, _, 0], 'right'), [_, _, _, 1]);
    assert.deepEqual(row([0, 0, 0, _], 'left'), [1, 0, _, _], 'the pair nearest the wall joins');
    assert.deepEqual(row([0, 0, 0, _], 'right'), [_, _, 0, 1]);
    assert.deepEqual(row([0, 0, 0, 0], 'left'), [1, 1, _, _]);
    assert.deepEqual(row([1, 0, 0, _], 'left'), [1, 1, _, _], 'the new ball does not join again at once');
    assert.deepEqual(row([2, 1, 0, _], 'left'), [2, 1, 0, _]);
    const column = roll([0, _, _, _, _, _, _, _, 0, _, _, _, 1, _, _, _], 4, 'down');
    assert.deepEqual(column.field.filter((step) => step !== null), [1, 1]);
    assert.deepEqual(column.joined, [{ at: 8, step: 1 }]);
    assert.equal(column.rolled.length, 3);
});

test('rolling changes no sum, tells where every ball went, and a move that moves nothing is none', () => {
    const still = [2, 1, 0, _, _, _, _, _, _, _, _, _, _, _, _, _];
    const none = roll(still, 4, 'left');
    assert.equal(none.field, still);
    assert.deepEqual([none.rolled, none.joined], [[], []]);
    for (let seed = 0; seed < 300; seed++) {
        const random = seeded(seed);
        let field = firstField(random, SIZE);
        for (let move = 0; move < 30; move++) {
            const result = roll(field, SIZE, WAYS[Math.floor(random() * 4)]);
            assert.equal(weight(result.field), weight(field));
            if (result.rolled.length > 0) {
                assert.equal(result.rolled.length, field.filter((step) => step !== null).length);
                for (const { from, step } of result.rolled) assert.equal(field[from], step);
                for (const { at, step } of result.joined) assert.equal(result.field[at], step);
                assert.equal(result.rolled.length - result.joined.length, result.field.filter((step) => step !== null).length);
            }
            field = drop(random, result.field)?.field ?? result.field;
        }
    }
});

test('new balls are the smallest and fall on free places; a round starts with two', () => {
    const random = seeded(4);
    assert.equal(firstField(random, SIZE).filter((step) => step === 0).length, 2);
    const one = [1, 1, 1, _].concat(Array(12).fill(1));
    assert.deepEqual(drop(random, one), { field: one.map((step) => step ?? 0), at: 3 });
    assert.equal(drop(random, Array(16).fill(2)), null);
});

test('a field where nothing rolls: the dragon melts the small balls, the largest stay and balls can roll again', () => {
    const chess = Array.from({ length: 16 }, (unused, at) => ((at + Math.floor(at / 4)) % 2 ? 3 : 0));
    assert.ok(stuck(chess, 4));
    assert.ok(!stuck(firstField(seeded(1), 4), 4));
    const helped = melted(chess, 4);
    assert.ok(!stuck(helped, 4));
    assert.equal(helped.filter((step) => step === 3).length, 8);
    assert.equal(helped.filter((step) => step === 0).length, 0);
    const two = Array.from({ length: 16 }, (unused, at) => ((at + Math.floor(at / 4)) % 2 ? 3 : 2)); // the two largest fill the field
    assert.ok(stuck(two, 4) && !stuck(melted(two, 4), 4));
    assert.equal(Math.max(...melted(two, 4).map((step) => step ?? -1)), 3);
});

test('the child is asked the first times a value is made (three times in a short row, twice in a long one) and every third time after that, the largest ball once, and that ends the round', () => {
    const long = { values: rowOf(3, 5) }, seen = [];
    for (let n = 0; n < 9; n++) { const after = joinedTo(long, seen[n - 1] ?? [], [{ at: 0, step: 1 }]); seen.push(after.made); assert.deepEqual(after.asks, n < ASKS || [4, 7].includes(n) ? [1] : [], `the ${n + 1}. time`); }
    const round = { values: rowOf(3, 4) };
    assert.equal(asksOf(round), ASKS + 1, 'a short row is named once more, so that a round has enough to work out');
    let made = [];
    const move = (...steps) => { const after = joinedTo(round, made, steps.map((step) => ({ at: 0, step }))); made = after.made; return after; };
    assert.deepEqual(move(1).asks, [1]);
    assert.deepEqual(move(1, 1).asks, [1], 'two pairs in one move: one question');
    assert.deepEqual(move(1).asks, [1]);
    assert.deepEqual(move(1).asks, []);
    assert.deepEqual(move(2, 1).asks, [2], 'the smaller first; what is known is not asked again at once');
    assert.deepEqual(move(3, 2).asks, [2, 3]);
    assert.equal(move(3).over, false);
    const last = move(4);
    assert.deepEqual([last.asks, last.over], [[4], true]);
});

test('every round comes to its end however the child slides, and asks about every value: there are more than half as many questions as moves', () => {
    let questions = 0, moves = 0;
    for (const grade of GRADES) {
        rounds(grade, 60).forEach((round, seed) => {
            const random = seeded(seed + 500), result = play(round, random, () => WAYS[Math.floor(random() * 4)], (asked) => asked.choices.find((choice) => choice.kind === 'right'));
            assert.ok(result.over, `grade ${grade}: no end after ${result.moves} moves`);
            assert.ok(result.asked >= round.values.length - 1, `${result.asked} questions`);
            questions += result.asked;
            moves += result.moves;
            assert.ok(result.moves <= 150, `grade ${grade}: ${result.moves} moves`);
        });
    }
    console.log(`# ${(questions / moves).toFixed(2)} questions a move`);
    assert.ok(questions / moves > 0.55, `${questions} questions in ${moves} moves`);
});

test('a question: two to four different answers, one right, none that gives itself away, the right one in every place', () => {
    const places = new Set();
    for (const grade of GRADES) {
        rounds(grade, 80).forEach((round, seed) => {
            const random = seeded(seed + 9);
            for (let step = 1; step < round.values.length; step++) {
                const asked = question(random, round, step);
                assert.equal(asked.sum, asked.a + asked.a);
                assert.ok(asked.choices.length >= 2 && asked.choices.length <= 4, `${asked.a}: ${asked.choices.map((choice) => choice.value)}`);
                assert.equal(new Set(asked.choices.map((choice) => choice.value)).size, asked.choices.length);
                assert.equal(asked.choices.filter((choice) => choice.value === asked.sum).length, 1);
                assert.equal(asked.choices.find((choice) => choice.value === asked.sum).kind, 'right');
                for (const choice of asked.choices) assert.ok(Math.abs(choice.value) > Math.abs(asked.a), `${asked.a} + ${asked.a} = ${choice.value}?`);
                if (asked.a < 0) assert.ok(asked.choices.some((choice) => choice.kind === 'sign' && choice.value === -asked.sum));
                else assert.ok(asked.choices.every((choice) => choice.value > 0));
                places.add(asked.choices.findIndex((choice) => choice.kind === 'right'));
            }
        });
    }
    assert.deepEqual([...places].sort(), [0, 1, 2, 3]);
});

test('the mistakes that are offered: a lost carry, only the front digit doubled, the double of a neighbour', () => {
    const of = (a) => Object.fromEntries(mistakes(seeded(1), a).reverse().map((each) => [each.kind, each.value]));
    assert.equal(of(26).carry, 42);
    assert.equal(of(75).carry, 140);
    assert.equal(of(250).carry, 400);
    assert.equal(of(24).carry, undefined, 'nothing is carried');
    assert.equal(of(8).carry, undefined, '8 + 8 = 6 gives itself away');
    assert.equal(of(25).half, 45);
    assert.equal(of(125).half, 225);
    assert.equal(of(60).half, undefined, 'one digit only: that is the double');
    assert.ok([14, 18].includes(mistakes(seeded(1), 8)[0].value));
    assert.deepEqual(mistakes(seeded(1), 1).map((each) => each.value).sort(), [3, 4]);
    for (let a = 1; a <= 3000; a++) assert.ok(mistakes(seeded(a), a).length >= 2, `${a}`);
});

test('who wins: who doubles right, also with one slip; not who guesses, not who goes by a trick, and not who always makes the same mistake', () => {
    const slide = (random) => () => WAYS[Math.floor(random() * 4)];
    const right = (asked) => asked.choices.find((choice) => choice.kind === 'right');
    const always = (kind) => (asked) => asked.choices.find((choice) => choice.kind === kind) ?? right(asked);
    const ranked = (place) => (asked) => [...asked.choices].sort((a, b) => a.value - b.value).at(place); // a trick: always the smallest, the second smallest, the largest
    const TRICKS = { smallest: ranked(0), 'second smallest': ranked(1), largest: ranked(-1) };
    let guessed = 0, games = 0;
    for (const grade of GRADES) {
        const tricked = Object.fromEntries(Object.keys(TRICKS).map((name) => [name, 0]));
        let halved = 0;
        rounds(grade, 80).forEach((round, seed) => {
            const random = seeded(seed + 77);
            const won = (answer) => { const { asked, missed } = play(round, random, slide(random), answer); return isWon(asked, missed); };
            assert.ok(won(right));
            games += 1;
            if (won((asked) => asked.choices[Math.floor(random() * asked.choices.length)])) guessed += 1;
            if (round.values[0] < 0) assert.ok(!won(always('sign')), 'the minus lost every time');
            if (grade === 3 && won(always('half'))) halved += 1;
            for (const [name, trick] of Object.entries(TRICKS)) if (won(trick)) tricked[name] += 1;
        });
        if (grade === 3) assert.ok(halved < 80 * 0.1, `only the front digit doubled wins ${halved} of 80 rounds`);
        for (const [name, won] of Object.entries(tricked)) assert.ok(won < 80 * 0.15, `class ${grade}: always the ${name} wins ${won} of 80 rounds`);
    }
    assert.deepEqual([8, 12, 15, 16, 20].map(forgiven), [2, 3, 3, 4, 5]); // one of four may go wrong
    assert.ok(isWon(12, 3) && !isWon(12, 4));
    assert.ok(guessed / games < 0.02, `guessing wins ${guessed} of ${games}`);
});

test('the same chance gives the same round', () => {
    for (const grade of GRADES) assert.deepEqual(newRound({ grade, random: seeded(5) }), newRound({ grade, random: seeded(5) }));
});

test('a doubling to know by heart (6 + 6 to 9 + 9) has its key for the practice; decimals, numbers below zero and larger ones have none', () => {
    const keys = new Set();
    for (const band of DOUBLE_BANDS) for (const start of band.starts) for (const a of rowOf(start, band.steps).slice(0, -1)) {
        const key = factIn(`${a} + ${a}`);
        assert.equal(key, Number.isInteger(a) && a >= 6 && a <= 9 ? `ten ${a} ${a}` : null, `${a} + ${a}`);
        if (key) keys.add(key);
    }
    assert.ok(keys.size >= 2, [...keys].join(', '));
});
