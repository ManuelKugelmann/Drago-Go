import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ROWS, NEEDED, defaultRow, paceFor, inRow, goodNumber, badNumber, explain, starPoints, isWon, advice } from '../src/games/ride/rules.js';
import { createTrack, extendTrack, splitAt, RAMP } from '../src/games/ride/track.js';
import { createRun, advance, press, tap, release, chooseLane, thrust } from '../src/games/ride/sim.js';
import { GLIDE } from '../src/games/ride/glide.js';
import { seeded } from '../src/dragons/random.js';

test('right numbers are in the row, wrong ones never, for every row', () => {
    for (const row of ROWS) {
        const random = seeded(row);
        for (let i = 0; i < 300; i++) {
            const good = goodNumber(row, random), bad = badNumber(row, random);
            assert.ok(inRow(good, row) && good >= row && good <= row * 10, `${good} in row ${row}`);
            assert.ok(!inRow(bad, row) && bad > 0 && Number.isInteger(bad), `${bad} not in row ${row}`);
        }
    }
    // the edges of chance
    for (const edge of [() => 0, () => 0.999999]) assert.ok(!inRow(badNumber(2, edge), 2) && badNumber(2, edge) > 0);
});

test('the row and the pace fit the grade', () => {
    for (let seed = 0; seed < 50; seed++) {
        assert.ok([2, 5, 10].includes(defaultRow(2, seeded(seed))));
        assert.ok(ROWS.includes(defaultRow(4, seeded(seed))));
        assert.ok(ROWS.includes(defaultRow(undefined, seeded(seed))));
    }
    assert.ok(paceFor(2) < paceFor(3) && paceFor(3) < paceFor(4) && paceFor(4) < paceFor(5));
    assert.equal(paceFor('9'), paceFor(5));
});

test('the child is told why a number counts or not', () => {
    assert.equal(explain(35, 5), '35 = 7 · 5');
    assert.equal(explain(37, 5), '37 ist nicht in der 5er-Reihe.');
    assert.ok(starPoints(3) > starPoints(1) && starPoints(50) === starPoints(10));
});

test('a round is won with enough right numbers and few wrong ones', () => {
    assert.equal(isWon({ good: 0, bad: 0 }), false);
    assert.equal(isWon({ good: NEEDED - 1, bad: 0 }), false);
    assert.equal(isWon({ good: NEEDED, bad: 0 }), true);
    assert.equal(isWon({ good: NEEDED, bad: 2 }), true);
    assert.equal(isWon({ good: NEEDED, bad: 3 }), false);
    assert.equal(isWon({ good: 12, bad: 4 }), true);
    assert.match(advice({ good: NEEDED - 1, bad: 0 }, 6), /mindestens 6 Zahlen aus der 6er-Reihe/);
    assert.match(advice({ good: 7, bad: 3 }, 6), /Spring über/);
    assert.equal(isWon({ good: 20, bad: 20 }), false);
});

function wholeTrack(seed, row = 7, length = 20000) {
    const track = createTrack({ row, random: seeded(seed), length });
    const seen = new Set();
    for (let x = 0; x <= length; x += 200) {
        extendTrack(track, x);
        for (const e of track.ents) seen.add(e);
    }
    return { track, ents: [...seen] };
}

test('the hill: one right number at every fork, enough right ones, nothing past the finish', () => {
    for (let seed = 1; seed <= 20; seed++) {
        const { ents } = wholeTrack(seed);
        const signs = ents.filter((e) => e.type === 'sign');
        assert.ok(signs.length >= 2, `forks on hill ${seed}`);
        for (const sign of signs) assert.equal(sign.gate.filter((n) => n.good).length, 1);
        const numbers = ents.filter((e) => e.type === 'num');
        for (const n of numbers) assert.equal(inRow(n.n, 7), n.good);
        assert.ok(numbers.filter((n) => n.good).length >= NEEDED * 2, `right numbers on hill ${seed}`);
        assert.ok(ents.every((e) => e.x <= 20000));
        assert.equal(ents.filter((e) => e.type === 'finish').length, 1);
    }
});

test('the hill is the same for the same chance, and ramps stay clear', () => {
    const a = wholeTrack(5).ents, b = wholeTrack(5).ents;
    assert.deepEqual(a.map((e) => [e.type, e.x, e.n]), b.map((e) => [e.type, e.x, e.n]));
    const track = createTrack({ row: 3, random: seeded(9), length: 20000 });
    extendTrack(track, 0);
    const fork = track.splits[0];
    assert.equal(splitAt(track, fork.a - 1), 0);
    assert.equal(splitAt(track, fork.a + RAMP), 1);
    for (const e of track.ents.filter((each) => each.type === 'rock')) {
        const k = splitAt(track, e.x);
        assert.ok(k <= 0.05 || k >= 0.95);
    }
});

// Rides to the finish; `play(run, random)` may press things on the way. -> the finished run
function ride(seed, row, grade, play) {
    const random = seeded(seed);
    const run = createRun({ row, grade, random });
    const hands = seeded(seed + 1000);
    for (let frame = 0; frame < 60 * 400 && !run.done; frame++) {
        play?.(run, hands);
        advance(run, 1 / 60);
        const p = run.rider;
        for (const value of [p.x, p.y, p.s, p.vx, p.vy, p.rot, run.points]) assert.ok(Number.isFinite(value), `finite in frame ${frame}`);
    }
    return run;
}

const wild = (run, hands) => {
    const roll = hands();
    if (roll < 0.03) press(run);
    else if (roll < 0.06) release(run);
    else if (roll < 0.08) tap(run);
    else if (roll < 0.1) chooseLane(run, hands() < 0.5 ? 0 : 1);
    else if (roll < 0.11) thrust(run, hands() < 0.5 ? 1 : -1);
};
// keeps the finger down nearly all the time: jumps as soon as it lands and glides as long as the wings carry
const holder = (run, hands) => { if (run.rider.ground && hands() < 0.05) press(run); };
// presses and lets go without looking
const floaty = (run, hands) => {
    const roll = hands();
    if (roll < 0.04) press(run);
    else if (roll < 0.05) release(run);
    else if (roll < 0.06) chooseLane(run, hands() < 0.5 ? 0 : 1);
};

test('every ride reaches the valley in good time, whatever the child presses', () => {
    for (const grade of [2, 3, 4, 7]) {
        for (const row of [2, 7, 10]) {
            for (const play of [undefined, wild, holder, floaty]) {
                const run = ride(row * 31 + grade, row, grade, play);
                assert.ok(run.done, `row ${row}, grade ${grade} arrives`);
                assert.ok(run.t > 40 && run.t < 240, `row ${row}, grade ${grade} takes ${run.t.toFixed(0)} s`);
                assert.ok(run.good + run.bad > 0);
            }
        }
    }
});

test('riding along without doing anything never wins; pressing at random seldom does', () => {
    for (const [play, most] of [[undefined, 2], [wild, 12], [holder, 12], [floaty, 12]]) {
        let won = 0;
        for (let seed = 1; seed <= 60; seed++) if (isWon(ride(seed, 6, 3, play))) won += 1;
        assert.ok(won <= most, `${won} of 60 rides won without thinking`);
    }
});

test('holding in the air glides: farther than a plain jump, for a fixed stretch, full again on the ground', () => {
    const flight = (hold) => {
        const run = createRun({ row: 5, grade: 3, random: seeded(4) });
        const p = run.rider;
        while (!p.ground || p.x < 300) advance(run, 1 / 60);
        press(run);
        if (!hold) release(run);
        const from = p.x;
        let glided = 0;
        do { advance(run, 1 / 60); if (p.gliding) glided += 1 / 60; } while (!p.ground);
        return { far: p.x - from, glided, left: p.glide, run };
    };
    const plain = flight(false), held = flight(true);
    assert.equal(plain.glided, 0);
    assert.ok(held.glided > 0.5 && held.glided <= GLIDE.seconds + 0.05, `glided ${held.glided.toFixed(2)} s`);
    assert.ok(held.far > plain.far * 1.5, `${held.far.toFixed(0)} against ${plain.far.toFixed(0)}`);
    assert.equal(held.run.rider.gliding, false);
    press(held.run);
    advance(held.run, 1 / 60);
    assert.equal(held.run.rider.glide, GLIDE.seconds);
});

test('tap, then press and hold in the air: one flip, then a glide without spinning back, and a clean landing', () => {
    const run = createRun({ row: 5, grade: 3, random: seeded(4) });
    const p = run.rider;
    while (!p.ground || p.x < 300) advance(run, 1 / 60);
    tap(run);
    for (let i = 0; i < 12; i++) advance(run, 1 / 60);
    assert.ok(!p.ground);
    press(run);
    run.notes.length = 0;
    let glided = 0, turnedBack = 0, before = p.rot;
    while (!p.ground) {
        advance(run, 1 / 60);
        if (p.gliding) { glided += 1; turnedBack = Math.max(turnedBack, p.rot - before); }
        before = p.rot;
    }
    assert.ok(glided > 20, `glided ${glided} frames`);
    assert.ok(turnedBack < 0.2, `turned back by ${turnedBack.toFixed(2)} in one frame`);
    assert.deepEqual(run.notes.filter((note) => note.tone === 'bad'), []);
    assert.ok(run.notes.some((note) => note.text.startsWith('Salto')));
});

// A child who knows the row: jumps over wrong numbers, rocks and gaps, reaches for right ones, reads the signpost.
// With `glides` it also stays in the air as long as no right number waits low ahead.
const attentive = (glides) => (run) => {
    const p = run.rider, { track } = run;
    const low = (e) => e.type === 'num' && e.good && !e.taken && e.h < 60 && e.x - p.x > -20 && e.x - p.x < p.vx * 0.9 && (e.lane === p.lane || splitAt(track, e.x) < 0.3);
    if (!glides || p.ground || track.ents.some(low)) release(run);
    for (const e of track.ents) {
        if (e.type === 'sign') chooseLane(run, e.gate[0].good ? 0 : 1);
        const ahead = e.x - p.x;
        if (!p.ground || ahead < 0 || ahead > p.vx * 0.3 || (e.lane !== p.lane && splitAt(track, e.x) >= 0.3)) continue;
        if (e.type === 'rock' || (e.type === 'num' && !e.good && e.h < 60)) glides ? press(run) : tap(run);
        if (e.type === 'num' && e.good && e.h > 60) press(run);
    }
    for (const c of track.chasms) if (p.ground && c.a > p.x && c.a - p.x < 40 && (c.lane === 2 || c.lane === p.lane)) press(run);
};

test('a child who knows the row wins nearly every ride, in every grade', () => {
    for (const [grade, glides] of [[2, false], [3, false], [4, false], [5, false], [2, true], [4, true]]) {
        let won = 0;
        const tally = [];
        for (let seed = 1; seed <= 30; seed++) {
            const run = ride(seed, 7, grade, attentive(glides));
            tally.push(run.good + ':' + run.bad);
            if (isWon(run)) won += 1;
        }
        assert.ok(won >= 27, grade + (glides ? ' gliding: ' : ': ') + won + ' of 30 won, right:wrong ' + tally.join(' '));
    }
});

test('the ride rules stay pure', () => {
    for (const file of ['rules.js', 'track.js', 'sim.js', 'glide.js']) {
        const source = readFileSync(new URL(`../src/games/ride/${file}`, import.meta.url), 'utf8');
        assert.ok(!/Math\.random|Date\.now|document\.|window\./.test(source), file);
    }
});
