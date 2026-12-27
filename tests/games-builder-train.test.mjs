// The train of "Brückenbauer": the dragon and the further wagons only follow the drive, and what falls off only tumbles.
import assert from 'node:assert/strict';
import test from 'node:test';
import { LEVELS } from '../src/data/builder.js';
import { START, WATER, createCrossing, isOver, report, stepCrossing, testDrive } from '../src/games/builder/crossing.js';
import { followerLoads, loadFor } from '../src/games/builder/load.js';
import { BED_MOST, LEAD, PITCH, createTrain, followTrain, isStill, isUp, loadPlaces, reload } from '../src/games/builder/train.js';
import { MOST, advanceTumble, createTumble, fadeOut, shownOf, spill } from '../src/games/builder/tumble.js';
import { STEP } from '../src/games/builder/truss.js';
import { braced, decked, decksOf, holding } from './builder-static.mjs';
import { seeded } from './seeded.mjs';

const levelOf = (id) => LEVELS.find((level) => level.id === id);
// A site with its deck laid and no strut, and one with the struts that hold it.
const bare = (level) => decked(level, [...decksOf(level).values()][0]);
function held(level) {
    const [ids] = decksOf(level).values(), [best] = holding(level, ids, 0.9, level.struts);
    return braced(level, ids, best.pairs);
}
// Lets the train follow a whole drive; -> what was seen on the way.
function driven(site, wagons) {
    const run = createCrossing(site), train = createTrain(wagons), seen = { events: [], lowest: Infinity, gaits: new Set(), nearest: Infinity, pulls: {} };
    followTrain(train, null, 3, true);
    assert.ok(isUp(train));
    while (!isOver(run)) {
        const before = { x: train.dragon.x, y: train.dragon.y, wagon: train.wagons[0].x, high: train.wagons[0].y };
        stepCrossing(run);
        followTrain(train, run, STEP);
        if (isOver(run)) seen.jump = Math.max(Math.hypot(train.dragon.x - before.x, train.dragon.y - before.y), Math.abs(train.wagons[0].x - before.wagon)); // from where the drive left them to where they wait
        seen.events.push(...train.events.splice(0));
        seen.lowest = Math.min(seen.lowest, train.dragon.y);
        seen.gaits.add(train.dragon.gait);
        seen.pulls[run.phase] = train.pull; // how tight the rope is when a part of the drive ends
        if (run.phase === 'cheer') Object.assign(seen, { high: train.dragon.y, far: train.dragon.x });
        if (run.phase === 'roll' || run.phase === 'cheer') seen.nearest = Math.min(seen.nearest, Math.hypot(train.dragon.x - train.wagons[0].x, train.dragon.y - train.wagons[0].y));
    }
    followTrain(train, null, 3, false);
    return { run, train, seen };
}

test('the train waits beside the gap and rolls up to it', () => {
    const train = createTrain(3);
    followTrain(train, null, 1, false);
    assert.ok(Math.abs(train.dragon.x - START) < 0.01, 'the dragon stands where the wagon is loaded later');
    assert.ok(train.wagons[0].x < START - 2 && isStill(train, false) && !isUp(train));
    followTrain(train, null, 3, true);
    assert.ok(isUp(train) && Math.abs(train.wagons[0].x - START) < 1e-9, 'the first wagon stands where it is loaded');
    assert.ok(train.dragon.x > 0, 'the dragon stands on the deck in front of it');
    train.wagons.forEach((wagon, k) => assert.ok(Math.abs(wagon.x - (START - k * PITCH)) < 1e-9));
    followTrain(train, null, 3, false);
    assert.ok(isStill(train, false) && Math.abs(train.dragon.x - START) < 0.01, 'and back, when a plank is taken away');
});

test('the train has no say in the drive: the same bridge ends the same way with one wagon or three', () => {
    for (const level of LEVELS) {
        for (const site of [bare, held]) {
            const alone = testDrive(site(level)), { run } = driven(site(level), 3);
            assert.equal(report(run).crossed, alone.crossed, level.id);
            assert.deepEqual(report(run).loads, alone.loads, level.id);
        }
    }
});

test('across: the dragon walks ahead, lifts off at the far bank and never comes nearer than its wagon is long', () => {
    for (const id of ['brook', 'heavy', 'long']) {
    const level = levelOf(id), { run, train, seen } = driven(held(level), level.wagons ?? 1);
    assert.ok(report(run).crossed, id);
    assert.ok(seen.gaits.has('walk') && seen.gaits.has('fly'));
    assert.ok(seen.nearest > 1.9, `the dragon is ${seen.nearest} from its wagon`);
    assert.ok(seen.high > 1.5 && seen.far <= level.gap + 1.5, 'it hovers over the far bank, inside the picture');
    assert.ok(!seen.events.length, 'nothing falls off');
    }
});

test('a bridge that gives way: the dragon stays dry, the load tumbles, and all stand ready again', () => {
    for (const id of ['brook', 'gorge', 'long']) {
        const level = levelOf(id), { run, train, seen } = driven(bare(level), level.wagons ?? 1);
        assert.ok(!report(run).crossed, id);
        assert.ok(seen.lowest > -1.2, `${id}: the dragon sank to ${seen.lowest}`);
        assert.ok(seen.pulls.swim < 0.1 && seen.pulls.fly > 0.9, `${id}: the rope hangs while the wagon swims and is tight while it is pulled out`);
        assert.ok(seen.events.some((event) => event.kind === 'spill' && event.wagon === 0), `${id}: the first wagon loses its load`);
        assert.ok(seen.jump < 0.05, `${id}: nothing jumps when the drive is over (${seen.jump})`);
        assert.ok(isStill(train, false) && Math.abs(train.dragon.x - START) < 0.01 && train.dragon.gait === 'stand', `${id}: it waits again`);
        assert.ok(train.wagons.every((wagon) => wagon.state === 'roll' && wagon.y === 0) && train.wagons[0].spilled, `${id}: the wagons are back, the first still empty`);
        reload(train);
        assert.ok(train.wagons.every((wagon) => !wagon.spilled));
    }
});

test('what falls off tumbles into the water, swims there and is gone after a while', () => {
    const tumble = createTumble(), random = seeded(5);
    const wagon = { x: 4, y: -0.6, tilt: -0.4 }, pieces = loadPlaces(wagon, Array(12).fill('pumpkin'));
    assert.equal(pieces.length, BED_MOST);
    spill(tumble, pieces, { vx: 1.5, vy: -2 }, random);
    spill(tumble, pieces, { vx: 1.5, vy: -2 }, random);
    assert.equal(tumble.bodies.length, MOST, 'never more bodies than that');
    let plops = 0;
    for (let i = 0; i < 4 / STEP; i++) { advanceTumble(tumble, STEP); plops += tumble.events.splice(0).length; }
    assert.equal(plops, MOST, 'every piece splashes once');
    for (const body of tumble.bodies) assert.ok(Math.abs(body.y - WATER) < 0.4 && body.vx > 0 && shownOf(body) === 1, 'it swims at the surface and drifts with the stream');
    fadeOut(tumble);
    assert.ok(tumble.bodies.every((body) => shownOf(body) === 1));
    advanceTumble(tumble, 0.6);
    assert.ok(tumble.bodies.every((body) => shownOf(body) < 1), 'they grow faint when the wagons are loaded again');
    advanceTumble(tumble, 1);
    assert.equal(tumble.bodies.length, 0);
});

test('the wagons behind the first one carry nothing the task is about', () => {
    for (const grade of [1, 2, 3, 4, 5]) for (let turn = 0; turn < 6; turn++) {
        const load = loadFor({ subject: 'math', grade, turn, random: seeded(grade * 31 + turn) }), loads = followerLoads(load, 3);
        const asked = new Set([...load.items.map(({ kind }) => kind), ...load.aboard]);
        assert.equal(loads.length, 2);
        assert.equal(followerLoads(load, 1).length, 0);
        if (asked.size <= 6) for (const kinds of loads) for (const kind of kinds) assert.ok(!asked.has(kind), `grade ${grade}: ${kind} is asked for`);
    }
});

test('on foot: the dragon is where the drive is, stands at the bridge from the start, walks over the deck and on to the far bank without lifting off', () => {
    const level = levelOf('brook'), site = held(level), run = createCrossing(site), train = createTrain(1, LEAD, true), gaits = new Set();
    assert.ok(isUp(train) && isStill(train, false) && train.dragon.x === START);
    let highest = 0;
    while (!isOver(run)) {
        stepCrossing(run);
        followTrain(train, run, STEP);
        if (isOver(run)) break;
        assert.ok(Math.abs(train.dragon.x - run.x) < 1e-9);
        gaits.add(train.dragon.gait);
        highest = Math.max(highest, train.dragon.y - (train.dragon.ground ?? 0));
    }
    assert.equal(run.phase, 'across');
    assert.ok(!gaits.has('fly') && gaits.has('walk') && highest < 0.2, `${[...gaits]}, ${highest} cells over the deck`);
    followTrain(train, null, 1, false);
    assert.ok(isUp(train) && train.dragon.x === START);
});

test('a larger dragon stands further in front of its wagon', () => {
    const train = createTrain(1, LEAD + 0.6);
    followTrain(train, null, 3, true);
    assert.ok(Math.abs(train.dragon.x - train.wagons[0].x - (LEAD + 0.6)) < 0.31);
});
