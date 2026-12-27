// "Funkenfluss": the power of every kind of dragon, and that none is clearly stronger.
import test from 'node:test';
import assert from 'node:assert/strict';
import { CLOUD, EMBER, FLUFF, PACKETS } from '../src/games/ember/flow.js';
import { POWER_WAIT, STEP, advance, createRound, holding, steer, usePower } from '../src/games/ember/sim.js';
import { EMBER_POWERS, EMBER_TEXT, POWER_NEEDS } from '../src/data/ember.js';
import { POWERS } from '../src/data/powers.js';
import { CATEGORIES } from '../src/data/dragons.js';
import { seeded } from './seeded.mjs';
import { GRADES, share, middle, lines, feed, play, many, KINDS, mean, inAir, heights, readied, run } from './ember-players.mjs';

// ---- the dragon's power ----

test('every kind of dragon has a power: a word, what it does in the valley, and a line for the child', () => {
    assert.deepEqual(Object.keys(POWERS).sort(), Object.keys(CATEGORIES).sort());
    assert.deepEqual(KINDS.sort(), Object.keys(CATEGORIES).sort());
    for (const kind of KINDS) {
        assert.ok(POWERS[kind].word && POWERS[kind].can.length <= 60, kind);
        assert.ok(EMBER_POWERS[kind].seconds > 0, kind);
        assert.ok(EMBER_TEXT.power[kind].startsWith(`${POWERS[kind].word}!`) && EMBER_TEXT.power[kind].length <= 61, kind);
        assert.ok(EMBER_TEXT.power.ready(POWERS[kind].word).length <= 61, kind);
    }
    assert.equal(createRound({ subject: 'math', grade: 3, random: seeded(1), power: 'moon' }).power.kind, null, 'an unknown kind has none');
});

test('the power is ready after right gates, waits for its tap, and is not earned twice', () => {
    const round = createRound({ subject: 'math', grade: 3, random: seeded(3), power: 'ice' });
    steer(round, 0.5);
    assert.equal(usePower(round), false, 'nothing to use at the start');
    const ready = [];
    for (let gates = 1; gates <= POWER_NEEDS + 2; gates++) {
        while (!round.gates) advance(round, STEP);
        feed(round, round.gates.right);
        while (round.gates) advance(round, STEP);
        ready.push(round.power.ready);
        if (round.done) break;
    }
    assert.deepEqual(ready.slice(0, POWER_NEEDS), [...Array(POWER_NEEDS - 1).fill(false), true]);
    assert.ok(ready.every((each, i) => i < POWER_NEEDS - 1 || each), 'it waits');
    assert.equal(round.notes.filter((note) => note.type === 'ready').length, 1, 'told once');
    assert.equal(round.power.earned, POWER_NEEDS, 'more right gates are not saved up while it waits');
    // a finger that was on its way to the lane when the button lit does not set it off
    const fresh = createRound({ subject: 'math', grade: 3, random: seeded(3), power: 'ice' });
    steer(fresh, 0.5);
    while (!fresh.power.ready) {
        if (fresh.gates && fresh.feeding < 0) feed(fresh, fresh.gates.right);
        advance(fresh, STEP);
    }
    assert.equal(usePower(fresh), false, 'not in its first moment');
    assert.equal(fresh.power.ready, true);
    for (let t = 0; t < POWER_WAIT + 2 * STEP; t += STEP) advance(fresh, STEP);
    assert.equal(usePower(fresh), true);
    assert.equal(usePower(round), true);
    assert.deepEqual([round.power.ready, round.power.earned, round.power.used], [false, 0, 1]);
    assert.equal(usePower(round), false, 'one tap, one power');
    if (!round.done) {
        advance(round, STEP);
        assert.equal(round.power.now, 'ice');
    }
    // wrong gates bring nothing
    const other = createRound({ subject: 'math', grade: 3, random: seeded(4), power: 'fire' });
    steer(other, 0.5);
    while (!other.done) {
        if (other.gates && other.feeding < 0) feed(other, (other.gates.right + 1) % other.gates.texts.length);
        other.untouched = 0;
        advance(other, STEP);
    }
    assert.deepEqual([other.right, other.power.earned, other.power.ready], [0, 0, false]);
});

test('a round in which the power is never tapped runs exactly as one without a power', () => {
    for (const [i, kind] of KINDS.entries()) {
        const options = { grade: 2 + i * 2, seed: 40 + i, skill: 0.8, moves: i % 2 ? 'still' : 'sweeps' };
        const { used, ...with_ } = play('knows', { ...options, power: kind, uses: 'never' }), { used: none, ...without } = play('knows', options);
        assert.deepEqual(with_, without, kind);
        assert.deepEqual([used, none], [0, 0]);
    }
});

test('the power belongs to the lanes: tapped during a task it waits until the gates have gone, and it rests when new ones come', () => {
    for (const kind of KINDS) {
        const round = readied(kind), twin = readied(kind); // the twin's child does not tap
        for (const each of [round, twin]) {
            each.next = 0;
            advance(each, STEP);
        }
        assert.ok(round.gates && holding(round), kind);
        assert.equal(usePower(round), true, kind);
        run(round, 3);
        run(twin, 3);
        assert.deepEqual([round.power.wanted, round.power.left, round.power.now], [true, 0, null], `${kind} waits`);
        assert.deepEqual([lines(round), round.tired, inAir(round, [FLUFF, CLOUD])], [lines(twin), twin.tired, inAir(twin, [FLUFF, CLOUD])], `${kind}: reading is as it was, the tap gives nothing yet`);
        feed(round, round.gates.right);
        while (round.gates) { advance(round, STEP); assert.equal(round.power.now, null, `${kind}: not while the gate is filled`); }
        advance(round, STEP);
        assert.deepEqual([round.power.now, round.power.wanted], [kind, false], `${kind} starts when the gates have gone`);
        assert.ok(round.notes.some((note) => note.type === 'power' && note.kind === kind));
        // new gates: what is left of it rests
        run(round, 0.5);
        round.next = 0;
        advance(round, STEP);
        const left = round.power.left;
        assert.ok(round.gates && left > 0, kind);
        run(round, 2);
        assert.deepEqual([round.power.left, round.power.now], [left, null], `${kind} rests`);
    }
});

test('ice: the grey sends nothing and its fluff stands still, then it goes on', () => {
    const round = readied('ice'), before = heights(round), lines0 = lines(round);
    assert.ok(before.length > 10);
    usePower(round);
    run(round, EMBER_POWERS.ice.seconds - 0.1);
    const frozen = heights(round);
    assert.deepEqual(frozen.slice(0, 5), before.filter((y) => frozen.includes(y)).slice(0, 5), 'fluff in the air has not moved');
    assert.ok(frozen.length <= before.length, 'none came');
    assert.ok(lines(round).every((line, lane) => line >= lines0[lane] - 1e-6), 'no line fell');
    assert.ok(lines(round)[1] > lines0[1] + 0.1, `the river pushes on alone: ${lines0[1]} -> ${lines(round)[1]}`);
    run(round, 1.5);
    assert.equal(round.power.now, null);
    assert.ok(round.notes.some((note) => note.type === 'spent'));
    assert.ok(heights(round).some((y) => !frozen.includes(y)), 'the fluff moves again');
});

test('fire: every spark of the river counts for more in the lanes', () => {
    const plain = readied('fire'), strong = readied('fire');
    usePower(strong);
    const through = [plain, strong].map((round) => { const start = round.woken + lines(round)[1] * 1000; run(round, EMBER_POWERS.fire.seconds); return round.woken + lines(round)[1] * 1000 - start; });
    assert.ok(through[1] > through[0] + 20, `${through}`);
    run(strong, 0.1);
    assert.equal(strong.power.now, null, 'and then it is over');
});

test('water: the river flows up all lanes at once', () => {
    const plain = readied('water'), wide = readied('water'), before = lines(wide);
    usePower(wide);
    run(plain, EMBER_POWERS.water.seconds + 0.8);
    run(wide, EMBER_POWERS.water.seconds + 0.8);
    for (const lane of [0, 2]) assert.ok(lines(wide)[lane] > lines(plain)[lane] + 0.05, `lane ${lane}: ${lines(plain)[lane]} without, ${lines(wide)[lane]} with (${before[lane]} before)`);
});

test('forest: tendrils hold the fluff of the lane the river is in, the other lanes go on', () => {
    const round = readied('forest'), mine = heights(round, 1), others = heights(round, 0);
    usePower(round);
    run(round, 1);
    assert.equal(round.power.lane, 1);
    assert.deepEqual(heights(round, 1).slice(0, 4), mine.filter((y) => heights(round, 1).includes(y)).slice(0, 4), 'held');
    assert.ok(heights(round, 0).some((y) => !others.includes(y)), 'the fluff of the next lane moves');
});

test('desert: the wind takes all fluff out of the air, and a cloud with it', () => {
    const round = readied('desert');
    round.cloud.left = 5;
    assert.ok(inAir(round, [FLUFF, CLOUD]) > 10);
    const sparks = inAir(round, [EMBER]);
    usePower(round);
    advance(round, STEP);
    assert.equal(inAir(round, [FLUFF, CLOUD]), 0);
    assert.ok(inAir(round, [EMBER]) >= sparks - 3, 'the sparks stay');
    assert.equal(round.cloud.left, 0);
    run(round, EMBER_POWERS.desert.seconds - 0.1);
    assert.equal(inAir(round, [FLUFF, CLOUD]), 0, 'and it blows for a moment');
    run(round, 1.2);
    assert.ok(inAir(round, [FLUFF]) > 3, 'then the grey sends fluff again');
});

test('sky: stars fall on the line of the lane that stood lowest, beside the river, and nothing flies for them', () => {
    const plain = readied('sky', 25), starry = readied('sky', 25); // the two lanes without the river have long reached the sun
    const before = lines(starry), low = before.indexOf(Math.min(...before));
    assert.notEqual(low, 1, `the river holds the middle lane: ${before}`);
    usePower(starry);
    let most = 0;
    for (let t = 0; t < EMBER_POWERS.sky.seconds - 0.05; t += STEP) {
        run(plain, STEP);
        run(starry, STEP);
        assert.equal(starry.power.now, 'sky');
        most = Math.max(most, inAir(starry, [EMBER]) - inAir(plain, [EMBER]));
    }
    assert.equal(starry.power.lane, low, 'it stays in the lane it chose');
    assert.ok(most < 8, `the stars need no packets: ${most}`);
    assert.ok(lines(starry)[low] > lines(plain)[low] + 0.08, `lane ${low}: ${lines(plain)[low]} without, ${lines(starry)[low]} with`);
    assert.ok(Math.abs(lines(starry)[1] - lines(plain)[1]) < 0.05, `the river goes on where it was led: ${lines(plain)[1]} and ${lines(starry)[1]}`);
    const other = 2 - low;
    assert.ok(Math.abs(lines(starry)[other] - lines(plain)[other]) < 0.03, 'the third lane gets none');
    run(starry, 0.2);
    assert.equal(starry.power.now, null, 'and then it is over');
});

test('mountain: a rock before the sun – it wakes at once, no fluff lands on it, no line stands low', () => {
    const round = readied('mountain', 25); // the two lanes without the river have long reached the sun
    assert.ok(lines(round)[0] < 0.02 && round.tired > 0.2, `${lines(round)}, tired ${round.tired}`);
    usePower(round);
    advance(round, STEP);
    assert.equal(round.tired, 0);
    for (let t = 0; t < EMBER_POWERS.mountain.seconds - 0.1; t += STEP) {
        run(round, STEP);
        assert.ok(round.tired === 0 && Math.min(...round.flow.line) >= EMBER_POWERS.mountain.least - 1e-6, `at ${t} s`);
    }
    run(round, 20);
    assert.ok(round.tired > 0.1, 'when the rock has gone, the lanes want looking after again');
});

test('no kind of dragon is clearly stronger than another, and a child that knows is still asked its tasks', () => {
    const won = (results) => share(results, (each) => each.won);
    const half = (power) => GRADES.flatMap((grade) => many('knows', 6, { grade, skill: 0.6, moves: grade % 2 ? 'sweeps' : 'still', power }));
    const good = (power) => GRADES.flatMap((grade) => many('knows', 3, { grade, skill: 0.88, power }));
    const none = { half: half(), good: good() }, shares = {};
    for (const kind of KINDS) {
        const results = half(kind), able = good(kind);
        shares[kind] = won(results);
        assert.ok(shares[kind] >= won(none.half) - 0.03 && shares[kind] <= won(none.half) + 0.16, `${kind} helps a little: ${shares[kind]} against ${won(none.half)}`);
        assert.ok(mean(able, (each) => each.asked) >= mean(none.good, (each) => each.asked) - 0.7, `${kind}: ${mean(able, (each) => each.asked)} tasks against ${mean(none.good, (each) => each.asked)}`);
        assert.ok(Math.max(...results.map((each) => each.most), ...able.map((each) => each.most)) < PACKETS, `${kind}: the pool of packets holds`);
    }
    const spread = Math.max(...Object.values(shares)) - Math.min(...Object.values(shares));
    assert.ok(spread <= 0.12, `${JSON.stringify(shares)}`);
});
