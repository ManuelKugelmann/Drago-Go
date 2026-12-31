import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ROWS, SQUARES, CUBES, TWOS, SEQUENCES, NEEDED, rowsFor, defaultRow, paceFor, chapterOf, wordsOf, inRow, goodNumber, badNumber, explain, isWon, advice } from '../src/games/ride/rules.js';
import { createTrack, extendTrack, groundAt, slopeAt, riseAt, splitAt, atFork, RAMP } from '../src/games/ride/track.js';
import { walkSpeed, walksNow } from '../src/games/ride/gait.js';
import { createRun, advance, press, tap, release, aim, chooseLane } from '../src/games/ride/sim.js';
import { WINGS, rest, cheer } from '../src/games/ride/wings.js';
import { THEMES } from '../src/games/ride/themes.js';
import { seeded } from '../src/dragons/random.js';
import { BLIND, attentive, pilot } from './ride-players.mjs';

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

test('from class 5 on the signpost offers the rows of 11 to 19 and the square numbers, and a ride starts with one of them', () => {
    for (const grade of [1, 2, 3, 4]) assert.deepEqual(rowsFor(grade), ROWS, `class ${grade} keeps the times tables`);
    const larger = [11, 12, 13, 14, 15, 16, 17, 18, 19];
    for (const grade of [5, 7]) {
        assert.deepEqual(rowsFor(grade), [...ROWS, ...larger, SQUARES]);
        assert.deepEqual(rowsFor(grade, ['math:power']), [...ROWS, ...larger], 'no squares before the class has had powers');
        const starts = new Set(), without = new Set();
        for (let seed = 0; seed < 200; seed++) { starts.add(defaultRow(grade, seeded(seed))); without.add(defaultRow(grade, seeded(seed), null, ['math:power'])); }
        assert.deepEqual([...starts].sort(), [...larger, SQUARES].sort(), 'every one of them starts a ride now and then, none of the small rows');
        assert.deepEqual([...without].sort(), [...larger].sort());
    }
    for (const row of [...larger, SQUARES]) {
        const random = seeded(7);
        for (let i = 0; i < 400; i++) {
            const good = goodNumber(row, random), bad = badNumber(row, random);
            assert.ok(inRow(good, row) && good >= 1 && good <= 400, `${good} in ${row}`);
            assert.ok(!inRow(bad, row) && bad > 0 && bad < 420 && Number.isInteger(bad), `${bad} not in ${row}`);
        }
        assert.ok(paceFor(5, row) < paceFor(4) && paceFor(10, row) === paceFor(5, row), 'what lies beyond the times tables rides calmly');
        assert.ok(wordsOf(row).name.length <= 13 && wordsOf(row).sign.length <= 4);
    }
    for (const edge of [() => 0, () => 0.999999]) assert.ok(!inRow(badNumber(SQUARES, edge), SQUARES) && badNumber(SQUARES, edge) > 0);
    assert.equal(paceFor(5, 7), paceFor(5));
    assert.equal(chapterOf(17), 'math:times');
    assert.equal(chapterOf(SQUARES), 'math:power');
    assert.equal(explain(49, SQUARES), '49 = 7 · 7');
    assert.equal(explain(50, SQUARES), '50 ist keine Quadratzahl.');
    assert.equal(explain(153, 17), '153 = 9 · 17');
    assert.match(advice({ good: 1, bad: 0 }, SQUARES), /mindestens 6 Quadratzahlen\./);
    assert.match(advice({ good: 7, bad: 3 }, SQUARES), /Spring über die Zahlen, die keine Quadratzahlen sind\./);
    assert.equal(wordsOf(17).example, '17, 34, 51 … 170');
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
function ride(seed, row, grade, play, share = 1) {
    const random = seeded(seed);
    const run = createRun({ row, grade, random, share });
    const hands = seeded(seed + 1000);
    for (let frame = 0; frame < 60 * 400 && !run.done; frame++) {
        play?.(run, hands);
        advance(run, 1 / 60);
        const p = run.rider;
        for (const value of [p.x, p.y, p.s, p.vx, p.vy, p.rot]) assert.ok(Number.isFinite(value), `finite in frame ${frame}`);
    }
    return run;
}

test('every ride reaches the valley in good time, whatever the child presses', () => {
    for (const grade of [2, 3, 4, 7]) {
        for (const row of [2, 7, 10]) {
            for (const play of [undefined, ...Object.values(BLIND), pilot]) {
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
    for (const [name, play, most] of [['nothing', undefined, 2], ...Object.entries(BLIND).map(([name, play]) => [name, play, 10])]) {
        let won = 0;
        for (let seed = 1; seed <= 60; seed++) if (isWon(ride(seed, 6, 3, play))) won += 1;
        assert.ok(won <= most, `${name}: ${won} of 60 rides won without thinking`);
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
        highest = Math.max(highest, groundAt(run.track, p.x) - p.y);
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
    assert.equal(tired.run.good, fresh.run.good);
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
        BLIND.wild(run, hands);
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
test('a child who knows the row wins nearly every ride, in every grade', () => {
    // with taps alone, and with a finger that leads the dragon through the air (the child that flies)
    for (const [grade, glides, how = attentive(false)] of [[2, false], [3, false], [4, false], [5, false], [2, 'finger', pilot], [3, 'finger', pilot], [4, 'finger', pilot], [5, 'finger', pilot]]) {
        let won = 0;
        const tally = [];
        for (let seed = 1; seed <= 60; seed++) {
            const run = ride(seed, 7, grade, how);
            tally.push(run.good + ':' + run.bad);
            if (isWon(run)) won += 1;
        }
        assert.ok(won >= 56, grade + (glides ? ' with a finger: ' : ': ') + won + ' of 60 won, right:wrong ' + tally.join(' '));
    }
});

test('the rows of class 5 and the square numbers ride like the others: who knows them wins, blind hands seldom do', () => {
    for (const row of [13, 17, SQUARES]) {
        for (const [name, how] of [['taps', attentive(false)], ['finger', pilot]]) {
            let won = 0;
            for (let seed = 1; seed <= 60; seed++) if (isWon(ride(seed, row, 5, how))) won += 1;
            assert.ok(won >= 56, `${row} with ${name}: ${won} of 60 won`);
        }
    }
    // blind hands read no numbers: the rows differ for them only by what chance lays on the hill, so one row is ridden
    for (const [name, play] of Object.entries(BLIND)) {
        let won = 0;
        for (let seed = 1; seed <= 60; seed++) if (isWon(ride(seed, SQUARES, 5, play))) won += 1;
        assert.ok(won <= 10, `${name}: ${won} of 60 rides won without thinking`);
    }
});

test('from class 8 on cubes and powers of two, from class 10 on the terms of sequences: offered, started with, and counted where they belong', () => {
    const larger = [11, 12, 13, 14, 15, 16, 17, 18, 19], startsOf = (grade, closed) => { const all = new Set(); for (let seed = 0; seed < 400; seed++) all.add(defaultRow(grade, seeded(seed), null, closed)); return [...all].sort(); };
    for (const grade of [8, 9]) {
        assert.deepEqual(rowsFor(grade), [...ROWS, ...larger, SQUARES, CUBES, TWOS]);
        assert.deepEqual(startsOf(grade), [CUBES, TWOS].sort(), 'a ride starts with what is new');
        assert.deepEqual(startsOf(grade, ['math:power']), larger.map(String).sort().map(Number), 'before powers: the larger rows');
    }
    for (const grade of [10, 13]) {
        assert.deepEqual(rowsFor(grade), [...ROWS, ...larger, SQUARES, CUBES, TWOS, ...SEQUENCES]);
        assert.deepEqual(startsOf(grade), [CUBES, TWOS, ...SEQUENCES].sort());
        assert.deepEqual(rowsFor(grade, ['math:functionValue', 'math:growth']), [...ROWS, ...larger, SQUARES, CUBES, TWOS], 'no sequence before the class has had its chapter');
        assert.deepEqual(startsOf(grade, ['math:power']), [...SEQUENCES].sort());
    }
    assert.ok(SEQUENCES.length >= 5 && new Set(SEQUENCES).size === SEQUENCES.length);
    for (const row of [CUBES, TWOS, ...SEQUENCES]) {
        const random = seeded(11), good = new Set(), bad = new Set();
        for (let i = 0; i < 3000; i++) { good.add(goodNumber(row, random)); bad.add(badNumber(row, random)); }
        for (const edge of [() => 0, () => 0.999999]) { good.add(goodNumber(row, edge)); bad.add(badNumber(row, edge)); }
        assert.ok(good.size >= 7, `${row}: ${good.size} different right numbers`);
        for (const number of good) assert.ok(inRow(number, row) && number >= 1 && number <= 999 && Number.isInteger(number), `${number} in ${row}`);
        for (const number of bad) assert.ok(!inRow(number, row) && number > 0 && number <= 999 && Number.isInteger(number), `${number} not in ${row}`);
        assert.ok(bad.size >= 8, `${row}: ${bad.size} different wrong numbers`);
        const words = wordsOf(row);
        assert.ok(words.name.length <= 13 && words.sign.length <= 4, `${words.name}, ${words.sign}`);
        assert.ok(paceFor(10, row) < paceFor(4));
        for (const number of good) assert.match(explain(number, row), new RegExp(`^${number} = `));
        for (const number of bad) assert.match(explain(number, row), new RegExp(`^${number} (ist keine|gehört nicht)`));
    }
    assert.equal(explain(64, CUBES), '64 = 4 · 4 · 4');
    assert.equal(explain(64, TWOS), '64 = 2⁶');
    assert.equal(explain(100, TWOS), '100 ist keine Potenz von 2.');
    assert.equal(explain(17, 'line:3:2'), '17 = 3 · 5 + 2');
    assert.equal(explain(15, 'line:4:-1'), '15 = 4 · 4 − 1');
    assert.equal(explain(16, 'line:3:2'), '16 gehört nicht zur Folge 3 · n + 2.');
    assert.equal(explain(48, 'growth:3:2'), '48 = 3 · 2⁴');
    assert.deepEqual(wordsOf('line:4:-1'), { sign: '4n−1', name: '4 · n − 1', example: '3, 7, 11 … 39', all: 'die Zahlen der Folge 4 · n − 1', some: 'Zahlen der Folge 4 · n − 1', others: 'die nicht zur Folge 4 · n − 1 gehören' });
    assert.equal(wordsOf('growth:5:2').example, '10, 20, 40 … 640');
    assert.equal(wordsOf(CUBES).example, '1, 8, 27 … 729');
    assert.equal(wordsOf(TWOS).example, '2, 4, 8 … 512');
    assert.deepEqual([chapterOf(CUBES), chapterOf(TWOS), chapterOf('line:3:2'), chapterOf('growth:3:2')], ['math:power', 'math:power', 'math:functionValue', 'math:growth']);
    assert.match(advice({ good: 7, bad: 3 }, CUBES), /die keine Kubikzahlen sind\./);
});

test('cubes, powers of two and sequences ride like the rows: who knows them wins, blind hands win one ride in five at the most', () => {
    // one sequence of each kind: which numbers belong to every one of them is tried number by number above
    for (const row of [CUBES, TWOS, ...['line', 'growth'].map((kind) => SEQUENCES.find((id) => id.startsWith(kind)))]) {
        for (const [name, how] of [['taps', attentive(false)], ['finger', pilot]]) {
            let won = 0;
            for (let seed = 1; seed <= 20; seed++) if (isWon(ride(seed, row, 10, how))) won += 1;
            assert.ok(won >= 18, `${row} with ${name}: ${won} of 20 won`);
        }
    }
    // blind hands read no numbers: one kind is ridden, with the pace of class 10
    for (const [name, play] of Object.entries(BLIND)) {
        let won = 0;
        for (let seed = 1; seed <= 80; seed++) if (isWon(ride(seed, CUBES, 10, play))) won += 1;
        assert.ok(won <= 20, `${name}: ${won} of 80 rides won without thinking`);
    }
});

// ---------- the ridgeline: walking up, sliding down ----------

test('every ride has a hill of its own: long descents, short climbs, and it never begins on a climb', () => {
    const shapes = new Set();
    for (let seed = 1; seed <= 30; seed++) {
        const track = createTrack({ row: 7, random: seeded(seed), length: 20000 });
        let up = 0, longest = 0, now = 0, climbs = 0;
        for (let x = 0; x < 20000; x += 10) {
            // the slope is the slope of the ground, everywhere
            if (x % 500 === 0) assert.ok(Math.abs((groundAt(track, x + 0.5) - groundAt(track, x - 0.5)) - slopeAt(track, x)) < 0.002, `slope at ${x}`);
            if (riseAt(track, x) < 0) { up += 10; now += 10; if (now === 10) climbs += 1; } else now = 0;
            longest = Math.max(longest, now);
        }
        shapes.add(Math.round(groundAt(track, 3000) - groundAt(track, 0)));
        assert.ok(riseAt(track, 0) > 0.2 && riseAt(track, 200) > 0, `hill ${seed} begins downhill`);
        assert.ok(up / 20000 > 0.1 && up / 20000 < 0.25, `hill ${seed}: ${(up / 200).toFixed(0)} % uphill`);
        assert.ok(climbs >= 8 && longest <= 480, `hill ${seed}: ${climbs} climbs, the longest ${longest}`);
        assert.ok(groundAt(track, 20000) - groundAt(track, 0) > 4000, 'it leads down into the valley');
    }
    assert.ok(shapes.size >= 25, `${shapes.size} different hills of 30`);
});

test('on a climb and right behind its top nothing lies in the way, and every number hangs over the head', () => {
    for (let seed = 1; seed <= 20; seed++) {
        const track = createTrack({ row: 7, random: seeded(seed), length: 20000 }), all = [];
        for (let x = 0; x <= 20000; x += 500) { extendTrack(track, x); for (const e of track.ents) if (!all.includes(e)) all.push(e); }
        const slow = (x) => riseAt(track, x) < 0 || riseAt(track, x - 160) < 0;
        const gates = all.filter((e) => e.type === 'sign').flatMap((e) => e.gate);
        let hung = 0;
        for (const e of all) {
            if (!slow(e.x) || gates.includes(e)) continue;
            assert.notEqual(e.type, 'rock', `rock on a climb at ${e.x}`);
            if (e.type === 'num') { hung += 1; assert.ok(e.h > 110 && e.h < 140, `number at ${e.x} hangs ${e.h} high`); }
        }
        assert.ok(hung >= 4, `hill ${seed}: ${hung} numbers on climbs`);
        for (const c of track.chasms) assert.ok(!slow(c.a) && !slow(c.b), `gap on a climb at ${c.a}`);
    }
});

test('the steeper the climb the slower the walk; it only walks on a climb and once it is slow', () => {
    const flat = walkSpeed(0, 0.55), climb = walkSpeed(-0.2, 0.55), steep = walkSpeed(-0.5, 0.55);
    assert.ok(flat > climb && climb > steep && steep > 30, `${flat} ${climb} ${steep}`);
    assert.ok(walkSpeed(0, 0.85) > flat && walkSpeed(0.3, 0.55) === flat);
    assert.equal(walksNow(false, true, flat + 1, 0, 0.55), false); // still fast: it slides on
    assert.equal(walksNow(false, true, flat - 1, 0, 0.55), true);
    assert.equal(walksNow(true, true, 300, 0, 0.55), true); // on its feet it stays there to the top
    assert.equal(walksNow(true, false, 10, 0, 0.55), false); // over the top it lies down
});

test('a ride without a finger: speed from the descent carries it up, then it walks every climb, and down it is far faster', () => {
    for (const grade of [2, 3, 5]) {
        const run = createRun({ row: 7, grade, random: seeded(grade) }), p = run.rider;
        let walked = 0, carried = 0, climbs = 0, wasClimbing = false, walkedThis = false, fastest = 0, onFeet = 0, onBelly = 0, feet = 0, belly = 0;
        while (!run.done && run.t < 400) {
            advance(run, 1 / 60);
            const climbing = riseAt(run.track, p.x) < 0;
            if (p.walking) { assert.ok(p.ground && (climbing || riseAt(run.track, p.x - 4) < 0), // the step that takes it over the top
                 `walks at ${p.x.toFixed(0)} off a climb`); onFeet += p.s; feet += 1; }
            else if (p.ground && !climbing && p.stun <= 0) { onBelly += p.s; belly += 1; fastest = Math.max(fastest, p.s); }
            if (climbing && p.ground && !p.walking) carried += 1;
            if (climbing && !wasClimbing) { climbs += 1; walkedThis = false; }
            if (p.walking && !walkedThis) { walked += 1; walkedThis = true; }
            wasClimbing = climbing;
        }
        assert.ok(run.done && climbs >= 5, `grade ${grade}: ${climbs} climbs`);
        assert.ok(walked >= climbs - 1, `grade ${grade}: walked on ${walked} of ${climbs} climbs`);
        assert.ok(carried > 60, `grade ${grade}: slid ${carried} frames up the climbs`);
        assert.ok(onBelly / belly > 1.7 * (onFeet / feet), `grade ${grade}: ${(onBelly / belly).toFixed(0)} sliding, ${(onFeet / feet).toFixed(0)} walking`);
        assert.ok(fastest > 2.4 * (onFeet / feet), `grade ${grade}: fastest ${fastest.toFixed(0)}`);
    }
});

test('what it gained on the way down carries it farther over a jump; on its feet it hops on the spot and its wings rest', () => {
    const leap = (walking) => {
        const run = createRun({ row: 5, grade: 3, random: seeded(4) }), p = run.rider;
        for (const e of run.track.ents) e.x = -999; // an empty hill
        while (run.t < 60 && !(p.ground && p.walking === walking && (walking || (riseAt(run.track, p.x) > 0.3 && p.s > 200)))) advance(run, 1 / 60);
        assert.equal(p.walking, walking);
        p.strength = 0.3;
        advance(run, 0.5);
        const rested = p.strength, from = p.x;
        tap(run);
        do advance(run, 1 / 60); while (!p.ground);
        return { far: p.x - from, rested };
    };
    const fast = leap(false), slow = leap(true);
    assert.ok(fast.far > 3 * slow.far && slow.far > 15, `${fast.far.toFixed(0)} and ${slow.far.toFixed(0)}`);
    assert.ok(slow.rested > 0.3 && fast.rested > slow.rested, 'the wings rest on its feet too, more while it slides down');
});

// ---------- the finger leads the dragon ----------

// An empty hill; rides until the dragon slides down a descent, then `finger(run)` every frame for `seconds`.
function led(finger, seconds) {
    const run = createRun({ row: 5, grade: 3, random: seeded(4) }), p = run.rider;
    for (const e of run.track.ents) e.x = -999;
    while (!(p.ground && !p.walking && riseAt(run.track, p.x) > 0.3 && riseAt(run.track, p.x + 700) > 0.1)) advance(run, 1 / 60);
    const from = { x: p.x, y: p.y, strength: p.strength, s: p.s };
    let highest = 0, back = false, flown = 0, swift = 0, landed = false, rose = -Infinity;
    for (let frame = 0; frame < seconds * 60; frame++) {
        finger(run, frame);
        advance(run, 1 / 60);
        if (!p.ground) { flown += 1 / 60; highest = Math.max(highest, groundAt(run.track, p.x) - p.y); rose = Math.max(rose, from.y - p.y); back ||= p.vx <= 0; swift = Math.max(swift, Math.hypot(p.vx, p.vy)); }
        landed ||= flown > 0.5 && p.ground;
    }
    return { run, from, highest, rose, back, flown, swift, landed }; // highest: over the ground under it; rose: over where it started; swift: its fastest in the air
}

test('a finger held in the air is flown to: up to it, down to it, never back, and climbing costs strength', () => {
    const lead = (up, ahead = 260) => (run) => { aim(run, { x: run.rider.x + ahead, y: run.rider.y - up }); if (!run.hold) press(run); };
    const high = led(lead(170), 2.5), level = led(lead(20), 2.5), behind = led(lead(120, -300), 2.5); // 20 over the point under its belly is where its middle is
    assert.ok(high.flown > 2 && high.rose > 90, `flew ${high.flown.toFixed(1)} s, rose ${high.rose.toFixed(0)}`);
    assert.ok(level.flown > 2 && level.rose < high.rose - 25, // the jump lifts both; over a hill that falls away a flight may not get far over it
         `level: rose ${level.rose.toFixed(0)}, high: ${high.rose.toFixed(0)}`);
    assert.ok(!high.back && !level.back && !behind.back, 'it never flies back');
    const spent = (flight) => flight.from.strength - flight.run.rider.strength;
    assert.ok(spent(high) > spent(level) + 0.1 && spent(level) > 0.1, `${spent(high).toFixed(2)} climbing, ${spent(level).toFixed(2)} level`);
    assert.ok(high.highest < WINGS.high + 60, `the ground stays in the picture: ${high.highest.toFixed(0)} over it`);
    // a finger moved from the sky to the ground: the dragon dives after it, gets faster and lands
    const dive = led((run, frame) => lead(frame < 60 ? 170 : -160)(run), 4);
    assert.ok(dive.landed && dive.swift > high.swift + 30, `it dives to the finger: landed ${dive.landed}, ${dive.swift.toFixed(0)} against ${high.swift.toFixed(0)}`);
    // without strength it does not climb; with the finger lifted it comes down
    const tired = led((run) => { run.rider.strength = 0; lead(170)(run); }, 2.5);
    assert.ok(tired.highest < 110, `tired wings: ${tired.highest.toFixed(0)} high`);
    const lifted = led((run, frame) => (frame < 50 ? lead(170)(run) : release(run)), 4);
    assert.ok(lifted.landed);
});

test('a finger at or under the dragon presses it flat: no jump, and it gets faster than without', () => {
    const flat = led((run) => { aim(run, { x: run.rider.x + 150, y: run.rider.y + 40 }); if (!run.hold) press(run); }, 1.5);
    const plain = led(() => {}, 1.5);
    assert.ok(flat.flown < 0.4 && flat.run.rider.flat, 'it stays on its belly');
    assert.ok(flat.run.rider.x - flat.from.x > 1.08 * (plain.run.rider.x - plain.from.x), `${(flat.run.rider.x - flat.from.x).toFixed(0)} against ${(plain.run.rider.x - plain.from.x).toFixed(0)}`);
    // a tap is a jump wherever the finger was
    const hop = led((run, frame) => { if (frame === 3) tap(run); }, 1);
    assert.ok(hop.flown > 0.3);
});

test('behind a top two numbers hang one over the other, one of them right, and nothing before them asks for a jump', () => {
    let pairs = 0;
    for (let seed = 1; seed <= 20; seed++) {
        const track = createTrack({ row: 7, random: seeded(seed), length: 20000 }), all = new Set();
        for (let x = 0; x <= 20000; x += 400) { extendTrack(track, x); for (const e of track.ents) if (e.x < x + 700) all.add(e); } // what is that near is not taken away any more
        const numbers = [...all].filter((e) => e.type === 'num' && !e.gate);
        for (const upper of numbers.filter((e) => e.h > 150)) {
            const lower = numbers.find((e) => e.x === upper.x && e.lane === upper.lane && e !== upper);
            assert.ok(lower && lower.h > 90 && upper.h - lower.h >= 70, `pair at ${upper.x}`);
            assert.notEqual(lower.good, upper.good);
            assert.ok(riseAt(track, upper.x) >= 0, 'behind a top, not on a climb');
            assert.ok(![...all].some((e) => (e.type === 'rock' || (e.type === 'num' && !e.gate && e.x !== upper.x)) && e.x > upper.x - 330 && e.x < upper.x), `clear before ${upper.x}`);
            pairs += 1;
        }
    }
    assert.ok(pairs >= 60, `${pairs} pairs on 20 hills`);
});

test('the ride rules stay pure', () => {
    for (const file of ['rules.js', 'track.js', 'sim.js', 'wings.js', 'gait.js']) {
        const source = readFileSync(new URL(`../src/games/ride/${file}`, import.meta.url), 'utf8');
        assert.ok(!/Math\.random|Date\.now|document\.|window\./.test(source), file);
    }
});

test('a finger that comes up from under the dragon makes it take off; one that rests over it takes off again once the wings are rested', () => {
    const lead = (up) => (run) => { aim(run, { x: run.rider.x + 200, y: run.rider.y - up }); if (!run.hold) press(run); };
    const lifted = led((run, frame) => lead(frame < 40 ? -40 : 150)(run), 1.5);
    assert.ok(lifted.flown > 0.5, `flew ${lifted.flown.toFixed(2)} s after the finger came up`);
    // held over it for a long time: it flies, lands tired, slides until its wings are rested, flies again
    let flights = 0, air = false, tiredHops = 0;
    const long = led((run) => {
        const p = run.rider;
        if (!p.ground && !air) { flights += 1; if (p.strength < 0.2) tiredHops += 1; }
        air = !p.ground;
        lead(150)(run);
    }, 20);
    assert.ok(flights >= 3 && tiredHops <= 1, `${flights} flights, ${tiredHops} of them with tired wings`);
    assert.ok(long.flown < 17.5, `and it rests on the ground in between: ${long.flown.toFixed(1)} of 20 s in the air`);
});

test('the row a ride starts with is another one nearly every time, and a picked route is counted', async () => {
    const { createFresh } = await import('../src/games/fresh.js');
    const fresh = createFresh(), random = seeded(9), rows = [];
    for (let round = 0; round < 12; round++) rows.push(defaultRow(4, random, fresh));
    for (let at = 1; at < rows.length; at++) assert.notEqual(rows[at], rows[at - 1], rows.join(' '));
    assert.ok(new Set(rows).size >= 6, rows.join(' '));
    for (let round = 0; round < 6; round++) assert.ok([2, 5, 10].includes(defaultRow(2, random, fresh)));
    const run = createRun({ row: 5, grade: 3, random: seeded(2) });
    chooseLane(run, 1);
    assert.equal(run.picked, 0, 'not at a fork');
    while (!atFork(run.track, run.rider.x)) advance(run, 1 / 60);
    chooseLane(run, 0);
    assert.equal(run.picked, 1, 'the route it is on already is a pick too');
});

test('what grows on the slope: enough different ones that no two near each other are alike', () => {
    for (const [land, { look: { strewn, plants } }] of Object.entries(THEMES)) {
        assert.equal(new Set(plants).size, plants.length, `${land}: one stands on the crest twice`);
        assert.equal(new Set(strewn).size, strewn.length, `${land}: one stands there twice`);
        assert.ok(!strewn.length || strewn.length >= 5, `${land}: scene.js goes on by one from place to place and by three from row to row`); // nothing grows on burnt ground
    }
});
