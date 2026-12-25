import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ROWS, NEEDED, defaultRow, paceFor, inRow, goodNumber, badNumber, explain, starPoints, isWon, advice } from '../src/games/ride/rules.js';
import { createTrack, extendTrack, groundAt, splitAt, RAMP } from '../src/games/ride/track.js';
import { createRun, advance, press, tap, release, chooseLane, thrust } from '../src/games/ride/sim.js';
import { WINGS, rest, cheer } from '../src/games/ride/wings.js';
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
// taps all the time: jumps as soon as it may and beats its wings until they are tired
const beater = (run, hands) => { if (hands() < 0.12) tap(run); };
// taps and holds without looking
const flapper = (run, hands) => {
    const roll = hands();
    if (roll < 0.08) tap(run);
    else if (roll < 0.1) press(run);
    else if (roll < 0.13) release(run);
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
            for (const play of [undefined, wild, holder, floaty, beater, flapper]) {
                const run = ride(row * 31 + grade, row, grade, play);
                assert.ok(run.done, `row ${row}, grade ${grade} arrives`);
                assert.ok(run.t > 40 && run.t < 240, `row ${row}, grade ${grade} takes ${run.t.toFixed(0)} s`);
                assert.ok(run.good + run.bad > 0);
            }
        }
    }
});

test('riding along without doing anything never wins; pressing at random seldom does', () => {
    // measured over 3000 rides: blind hands win 10 to 13 of 100, not more than with the board and the flip that were here before
    for (const [play, most] of [[undefined, 2], [wild, 10], [holder, 10], [floaty, 10], [beater, 10], [flapper, 10]]) {
        let won = 0;
        for (let seed = 1; seed <= 60; seed++) if (isWon(ride(seed, 6, 3, play))) won += 1;
        assert.ok(won <= most, `${won} of 60 rides won without thinking`);
    }
});

// Rides until the dragon lies on the ground past x = 300, then `first(run)` and on until it lands again; `during(run)` every frame.
function flight(first, during) {
    const run = createRun({ row: 5, grade: 3, random: seeded(4) }), p = run.rider;
    while (!p.ground || p.x < 300) advance(run, 1 / 60);
    for (const e of run.track.ents) if (e.type === 'num' || e.type === 'coin') e.taken = true; // nothing on the way that gives or takes
    first(run);
    const from = p.x;
    let glided = 0, highest = 0, fastest = 0, left = p.strength; // left: the strength it lands with
    do {
        advance(run, 1 / 60);
        during?.(run);
        if (!p.ground) left = p.strength;
        if (p.gliding) glided += 1 / 60;
        highest = Math.max(highest, groundAt(p.x) - p.y);
        fastest = Math.max(fastest, p.vy);
    } while (!p.ground);
    return { run, far: p.x - from, glided, highest, fastest, left };
}

test('holding in the air glides: farther than a plain jump, and it costs strength', () => {
    const plain = flight((run) => { press(run); release(run); }), held = flight(press);
    assert.equal(plain.glided, 0);
    assert.equal(plain.left, 1, 'a jump from the ground is free');
    assert.ok(held.glided > 0.5, `glided ${held.glided.toFixed(2)} s`);
    assert.ok(held.far > plain.far * 1.5, `${held.far.toFixed(0)} against ${plain.far.toFixed(0)}`);
    assert.ok(Math.abs(1 - held.left - held.glided * WINGS.glide) < 0.02, 'every second of gliding costs the same');
    assert.equal(held.run.rider.gliding, false);
});

test('a tap in the air is one beat of the wings: it lifts and costs strength, and a beat does not come with a hold', () => {
    const beats = (many) => flight(tap, (run) => { if (many > 0 && run.rider.airTime > 0.2 && run.rider.vy > 0) { many -= 1; tap(run); } });
    const none = beats(0), one = beats(1), two = beats(2);
    assert.equal(none.left, 1);
    assert.ok(Math.abs(one.left - (1 - WINGS.beat)) < 1e-9 && Math.abs(two.left - (1 - 2 * WINGS.beat)) < 1e-9, one.left + ', ' + two.left);
    assert.ok(one.far > none.far * 1.3 && two.far > one.far * 1.2, `${none.far.toFixed(0)}, ${one.far.toFixed(0)}, ${two.far.toFixed(0)}`);
    // high up a beat lifts no more and costs nothing: even with endless strength the dragon stays near the ground (one beat lifts some 70 units, and the slope falls away under a long flight)
    const endless = flight(tap, (run) => { run.rider.strength = run.rider.airTime > 6 ? 0 : 1; tap(run); });
    assert.ok(endless.highest > WINGS.high && endless.highest < WINGS.high + 140, `highest ${endless.highest.toFixed(0)}`);
    assert.equal(one.run.notes.filter((note) => note.tone === 'bad').length, 0, 'every landing is a good one');
    // a finger that goes down and stays there glides; it never pays for a beat
    const held = flight(tap, (run) => { if (run.rider.airTime > 0.2 && !run.hold) press(run); });
    assert.ok(held.glided > 0.3 && Math.abs(1 - held.left - held.glided * WINGS.glide) < 0.02);
});

test('without strength the dragon neither beats nor glides, it sinks gently, and nothing is taken from the child', () => {
    const empty = (run) => { run.rider.strength = 0; };
    const tired = flight((run) => { empty(run); tap(run); }, (run) => { empty(run); tap(run); });
    const fresh = flight((run) => { tap(run); });
    assert.equal(flight((run) => { empty(run); press(run); }, empty).glided, 0);
    assert.ok(Math.abs(tired.highest - fresh.highest) < 2, 'the jump off the ground is as high as ever');
    assert.ok(tired.fastest <= WINGS.tired + 1e-9, `sinks with ${tired.fastest.toFixed(0)}`);
    assert.deepEqual(tired.run.notes.map((note) => note.tone), ['tip'], 'told once, kindly');
    assert.equal(tired.run.points, fresh.run.points);
    assert.equal(tired.run.streak, fresh.run.streak);
    // a gap is still crossed with a jump alone: the legs do that, not the wings
    for (let seed = 1, crossed = 0; crossed < 8; seed++) {
        const run = createRun({ row: 5, grade: 4, random: seeded(seed) }), p = run.rider;
        let jumped = null;
        for (let frame = 0; frame < 60 * 300 && !run.done; frame++) {
            empty(run);
            for (const e of run.track.ents) if (e.type === 'rock') e.hit = true; // a rock would throw it in
            const gap = run.track.chasms.find((c) => c.a > p.x && c.a - p.x < 40 && (c.lane === 2 || c.lane === p.lane));
            if (p.ground && gap && !jumped) { press(run); jumped = gap; run.notes.length = 0; }
            advance(run, 1 / 60);
            if (!jumped || !p.ground) continue;
            assert.ok(p.x > jumped.b && !run.notes.some((note) => note.text.includes('Lücke')), `the jump over the gap at ${jumped.a} on hill ${seed} ends at ${p.x.toFixed(0)}`);
            release(run);
            jumped = null;
            crossed += 1;
        }
    }
});
test('strength comes back on the belly, faster downhill, and a right number gives some; it never leaves 0..1', () => {
    const p = { strength: 0 };
    rest(p, 1, 0);
    const flat = p.strength;
    p.strength = 0;
    rest(p, 1, 0.4);
    assert.ok(flat > 0 && p.strength > flat * 1.5, `${flat.toFixed(2)} on the flat, ${p.strength.toFixed(2)} downhill`);
    p.strength = 0;
    rest(p, 1, -0.4);
    assert.equal(p.strength, flat, 'uphill it rests as on the flat');
    rest(p, 60, 0.4);
    assert.equal(p.strength, 1);
    p.strength = 0.5;
    cheer(p);
    assert.ok(Math.abs(p.strength - 0.5 - WINGS.right) < 1e-9);
    // in a whole ride of wild hands
    const run = createRun({ row: 6, grade: 3, random: seeded(3) }), hands = seeded(77);
    let lowest = 1, emptied = 0, wasEmpty = false;
    while (!run.done) {
        wild(run, hands);
        if (hands() < 0.2) tap(run);
        advance(run, 1 / 60);
        const { strength } = run.rider;
        assert.ok(strength >= 0 && strength <= 1);
        lowest = Math.min(lowest, strength);
        if (strength === 0 && !wasEmpty) emptied += 1;
        wasEmpty = strength === 0;
    }
    assert.equal(lowest, 0, 'beating all the time tires the wings');
    assert.ok(emptied > 3, 'and they recover in between');
});

test('after a landing the dragon slides a moment before it pushes off again; a tap in that moment is not lost', () => {
    const { run } = flight((each) => { press(each); release(each); }), p = run.rider;
    tap(run);
    let slid = 0;
    while (p.ground) { advance(run, 1 / 120); slid += 1 / 120; }
    assert.ok(slid > 0.2 && slid < 0.35, `slid ${slid.toFixed(2)} s`);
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
        for (let seed = 1; seed <= 60; seed++) {
            const run = ride(seed, 7, grade, attentive(glides));
            tally.push(run.good + ':' + run.bad);
            if (isWon(run)) won += 1;
        }
        assert.ok(won >= 56, grade + (glides ? ' gliding: ' : ': ') + won + ' of 60 won, right:wrong ' + tally.join(' '));
    }
});

test('the ride rules stay pure', () => {
    for (const file of ['rules.js', 'track.js', 'sim.js', 'wings.js']) {
        const source = readFileSync(new URL(`../src/games/ride/${file}`, import.meta.url), 'utf8');
        assert.ok(!/Math\.random|Date\.now|document\.|window\./.test(source), file);
    }
});
