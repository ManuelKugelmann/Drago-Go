import test from 'node:test';
import assert from 'node:assert/strict';
import { SPECIES } from '../src/data/dragons.js';
import { createDragon, props, setFacing, setMood, setPose, settling } from '../src/dragons/rig/dragon.js';
import { drawDragon, drawShadow } from '../src/dragons/rig/draw.js';
import { loopFrames } from '../src/dragons/rig/loop.js';
import { cheer, startEating, update } from '../src/dragons/rig/update.js';
import { fitView } from '../src/dragons/rig/view.js';

const STEP = 1 / 60;
const VIEW = { x: 100, gy: 160, s: 1.2, K: 0.3, quality: 2 };
const dragonOf = (species, seed) => ({ seed, species: species.id, category: species.category });

function run(d, seconds) {
    for (let t = 0; t < seconds; t += STEP) update(d, STEP);
    return d;
}

// Every number in the frame (joints, tail, head) as one flat list.
function numbers(value, out = []) {
    if (typeof value === 'number') out.push(value);
    else if (value && typeof value === 'object') for (const key in value) numbers(value[key], out);
    return out;
}
const pose = (d) => numbers([d.fr, d.tail, d.head]);

// A canvas context that only records: every call must get finite numbers.
function recordingContext() {
    const calls = [];
    const gradient = { addColorStop: (at, color) => calls.push(['addColorStop', at, color]) };
    const context = new Proxy({}, {
        get: (_, name) => (...args) => {
            calls.push([name, ...args]);
            return String(name).startsWith('create') ? gradient : undefined;
        },
        set: (_, name, value) => {
            calls.push([name, value]);
            return true;
        },
    });
    return { context, calls };
}

const OWN = SPECIES.filter((kind) => !kind.painted); // the drawn stand-in tells these apart by its build and colour

test('every species stands as a finite skeleton, also while cheering and eating', () => {
    for (const species of SPECIES) {
        for (const seed of [0, 1, 2891336453]) {
            const d = run(createDragon(dragonOf(species, seed)), 1);
            cheer(d);
            run(d, 1);
            startEating(d);
            run(d, 2);
            const values = pose(d);
            assert.ok(values.length > 100, species.id);
            assert.ok(values.every(Number.isFinite), `${species.id} seed ${seed}: broken pose`);
        }
    }
});

test('eating ends: the berry is gone and the dragon is glad, then back to its own mood', () => {
    const d = run(createDragon(dragonOf(SPECIES[0], 7), { mood: 'curious' }), 0.5);
    startEating(d);
    assert.equal(d.state, 'eat');
    run(d, 12);
    assert.equal(d.state, 'idle');
    assert.equal(d.food, null);
    run(d, 5);
    assert.equal(d.mood, 'curious');
});

test('the same dragon moves the same way; another seed gives another body and pose', () => {
    const species = SPECIES[5];
    const a = run(createDragon(dragonOf(species, 42)), 2);
    const b = run(createDragon(dragonOf(species, 42)), 2);
    const c = run(createDragon(dragonOf(species, 43)), 2);
    assert.deepEqual(pose(a), pose(b));
    assert.notDeepEqual(pose(a), pose(c));
    assert.notDeepEqual(a.t.rgb.body, c.t.rgb.body);
});

test('species of one category differ in build, categories in palette', () => {
    const builds = new Set(OWN.map((species) => JSON.stringify(props(createDragon(dragonOf(species, 7))))));
    assert.equal(builds.size, OWN.length);
    const bodies = OWN.map((species) => createDragon(dragonOf(species, 7)).t.rgb.body);
    const apart = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
    for (let i = 0; i < bodies.length; i++) {
        for (let j = i + 1; j < bodies.length; j++) assert.ok(apart(bodies[i], bodies[j]) > 8, `${OWN[i].id} and ${OWN[j].id} have the same skin colour`);
    }
});

test('a new mood does not interrupt eating or a cheer', () => {
    const d = run(createDragon(dragonOf(SPECIES[0], 7)), 0.5);
    startEating(d);
    run(d, 1);
    setMood(d, 'sleepy');
    assert.equal(d.state, 'eat');
    assert.ok(d.food);
    while (d.state === 'eat') update(d, STEP);
    assert.equal(d.mood, 'happy');
    setMood(d, 'curious');
    assert.equal(d.mood, 'happy');
    run(d, 5);
    assert.equal(d.mood, 'curious');
    setMood(d, 'furious');
    assert.equal(d.mood, 'calm');
});

test('growth and an unknown category or mood are accepted', () => {
    for (const growth of [0, 0.5, 1, -3, 9]) {
        const d = run(createDragon({ seed: 3, species: 'frostling', category: 'ice' }, { growth }), 0.5);
        assert.ok(pose(d).every(Number.isFinite), `growth ${growth}`);
    }
    const stranger = run(createDragon({ seed: 3, species: 'neuling', category: 'moon' }, { mood: 'furious' }), 0.5);
    assert.equal(stranger.mood, 'calm');
    assert.ok(pose(stranger).every(Number.isFinite));
});

test('painting uses only finite numbers and real colours, at full and at low detail', () => {
    for (const species of SPECIES) {
        for (const quality of [2, 0]) {
            const d = run(createDragon(dragonOf(species, 11)), 1);
            startEating(d);
            run(d, 1.5);
            const { context, calls } = recordingContext();
            drawDragon(context, d, { ...VIEW, quality });
            assert.ok(calls.length > 200, `${species.id}: nothing painted`);
            for (const [name, ...args] of calls) {
                for (const arg of args) {
                    if (typeof arg === 'number') assert.ok(Number.isFinite(arg), `${species.id}: ${String(name)} got ${arg}`);
                    if (typeof arg === 'string') assert.doesNotMatch(arg, /NaN|undefined/, `${species.id}: ${String(name)} got ${arg}`);
                }
                if (name === 'fillStyle' || name === 'strokeStyle') assert.notEqual(args[0], undefined, `${species.id}: ${String(name)} unset`);
            }
        }
    }
});

test('the rig uses no clock and no chance of its own', (t) => {
    t.mock.method(Math, 'random', () => {
        throw new Error('Math.random must not be used');
    });
    t.mock.method(Date, 'now', () => {
        throw new Error('Date.now must not be used');
    });
    const d = run(createDragon(dragonOf(SPECIES[9], 5)), 1);
    startEating(d);
    run(d, 3);
});

test('the compact pose fills a square better than the resting pose', () => {
    const scale = (d) => fitView(d, 100, 100, 1, 2).s;
    for (const species of SPECIES) {
        const resting = run(createDragon(dragonOf(species, 9)), 1.5);
        const compact = run(createDragon(dragonOf(species, 9), { compact: true }), 1.5);
        assert.ok(pose(compact).every(Number.isFinite), species.id);
        assert.ok(scale(compact) > scale(resting), `${species.id}: compact pose is not larger in a square`);
    }
});

test('the ground shadow is painted with finite numbers', () => {
    const d = run(createDragon(dragonOf(SPECIES[2], 4)), 1);
    const { context, calls } = recordingContext();
    drawShadow(context, d, VIEW);
    assert.ok(calls.length > 5);
    assert.ok(calls.flat().filter((value) => typeof value === 'number').every(Number.isFinite));
});

test('the idle loop comes round: the frame after the last one is the first again, and the frames differ', () => {
    for (const species of [OWN[0], OWN[7], OWN[13], OWN[22]]) {
        for (const options of [{ growth: 0 }, { growth: 1 }, { compact: true, growth: 1 }]) {
            const d = run(createDragon(dragonOf(species, 21), options), 1.5);
            // where the dragon is, without how fast its springs move
            const places = () => [...d.tail, d.head, ...d.fr.body].flatMap((point) => [point.x, point.d, point.h]);
            const poses = [];
            for (const _ of loopFrames(d, 8, 2.4)) poses.push(places());
            for (const index of loopFrames(d, 8, 2.4)) if (index === 0) poses.push(places());
            assert.equal(poses.length, 9);
            assert.ok(poses.flat().every(Number.isFinite), species.id);
            const apart = (a, b) => Math.max(...a.map((value, i) => Math.abs(value - b[i])));
            const moves = Math.max(...poses.slice(1, 8).map((one) => apart(poses[0], one)));
            assert.ok(moves > 1, `${species.id}: the loop does not move`);
            assert.ok(apart(poses[0], poses[8]) < moves * 0.1, `${species.id}: the loop does not close`);
        }
    }
});

test('a dragon sits, lies down and turns round when told, and comes to rest', () => {
    const d = createDragon({ seed: 5, species: SPECIES[0].id, category: SPECIES[0].category }, { growth: 1 });
    const run = (seconds) => { for (let i = 0; i < seconds * 30; i += 1) update(d, 1 / 30); };
    run(1);
    assert.equal(settling(d), false);
    const heading = d.th;
    setPose(d, 'lie');
    assert.equal(settling(d), true);
    run(6);
    assert.equal(d.pose.lie, 1);
    assert.equal(d.pose.sit, 0);
    assert.ok(d.eye < 0.05, 'a lying dragon has its eyes closed');
    setPose(d, 'sit');
    setFacing(d, 'left');
    run(8);
    assert.equal(d.pose.sit, 1);
    assert.equal(d.pose.lie, 0);
    assert.equal(settling(d), false);
    assert.ok(Math.abs(Math.cos(d.th) + Math.cos(heading)) < 0.02, 'it looks the other way');
    setPose(d, 'stand');
    setFacing(d, 'right');
    run(8);
    assert.equal(d.pose.sit, 0);
    assert.ok(Math.abs(Math.cos(d.th) - Math.cos(heading)) < 0.02);
});
