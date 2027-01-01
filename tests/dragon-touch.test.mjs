import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { KIND_FORMS } from '../src/data/dragonForms.js';
import { FORM_SPOTS, FORM_SPOTS_NEAR, LURE, PAINTED_SPOTS, POKES, REACH, STROKES, TEASED } from '../src/data/dragonTouches.js';
import { bonesOf } from '../src/dragons/form/rig.js';
import { setOff } from '../src/dragons/painted/going.js';
import { act, createMotion, frameOf, poke, step, stroke } from '../src/dragons/painted/motion.js';
import { boxAt, partsAt, pointOn } from '../src/dragons/painted/seen.js';
import { seeded } from '../src/dragons/random.js';
import { createTouch, lift, move, partAt, press } from '../src/dragons/touch.js';

const SPOTS = { ...PAINTED_SPOTS, head: [0.18, -0.78], nose: [0.36, -0.72] }, PLACE = { floor: 0.91, height: 0.85 }, ASPECT = 1.5;
const TURNING = { wave: 1.7, startle: 0.8, peek: 2.2, bow: 2, spin: 2.8, pounce: 2.3, hatch: 2.4, sneeze: 1.5, giggle: 1.3, flutter: 1.2, happy: 1.5 }; // seconds
const run = (motion, seconds, each) => { let last = null; for (let t = 0; t < seconds; t += 1 / 30) { step(motion, 1 / 30); each?.(motion, t); last = frameOf(motion); } return last; };

test('every part of a dragon can be found, poked and stroked', () => {
    const parts = Object.keys(REACH).sort();
    assert.deepEqual(Object.keys(POKES).sort(), parts);
    assert.deepEqual(Object.keys(STROKES).sort(), parts);
    for (const part of parts) assert.equal(partAt(SPOTS[part], SPOTS), part);
    assert.equal(partAt([2, 2], SPOTS), null);
});

test('every 3D form has the bones its parts are found by', () => {
    assert.deepEqual([...Object.keys(FORM_SPOTS), ...Object.keys(FORM_SPOTS_NEAR)].sort(), Object.keys(REACH).sort());
    const wanted = [...Object.values(FORM_SPOTS).map(([bone]) => bone), ...Object.values(FORM_SPOTS_NEAR).flatMap(([bone]) => [`${bone}L`, `${bone}R`])];
    for (const name of [...Object.values(KIND_FORMS).map((one) => `${one}-coarse`), 'heavy', 'long', 'runner', 'serpent', 'upright', 'wyvern']) {
        const keys = bonesOf(JSON.parse(readFileSync(new URL(`../public/art/dragons/form/${name}.json`, import.meta.url))).bones).map(({ key }) => key);
        assert.deepEqual(wanted.filter((bone) => !keys.includes(bone)), [], name);
    }
});

test('a short touch pokes, a way strokes, a long rest does nothing', () => {
    const touch = createTouch();
    press(touch, SPOTS.belly, 1, SPOTS);
    assert.equal(move(touch, [SPOTS.belly[0] + 0.01, SPOTS.belly[1]], 1.1, SPOTS), null);
    assert.deepEqual(lift(touch, 1.2), { poke: 'belly' });
    press(touch, SPOTS.belly, 2, SPOTS);
    assert.deepEqual(move(touch, SPOTS.chest, 2.1, SPOTS), { stroke: 'chest' });
    assert.equal(lift(touch, 2.2), null);
    press(touch, SPOTS.head, 3, SPOTS);
    assert.equal(lift(touch, 5), null);
    assert.equal(lift(touch, 6), null, 'a finger that came down elsewhere');
});

test('what is waved about before its nose lures it, once in a while; what passes by does not', () => {
    const touch = createTouch(), [x, y] = SPOTS.head, wave = (from) => { let lured = 0; for (let i = 0; i < 30; i++) lured += move(touch, [x + 0.35 + 0.25 * Math.sin(i * 0.9), y], from + i * 0.05, SPOTS)?.lure ? 1 : 0; return lured; };
    let passes = 0;
    for (let i = 0; i < 30; i++) passes += move(touch, [x - 0.7 + i * 0.05, y], i * 0.03, SPOTS) ? 1 : 0;
    assert.equal(passes, 0);
    assert.equal(wave(10), 1);
    assert.equal(wave(10 + LURE.rests / 2), 0);
    assert.equal(wave(12 + LURE.rests), 1);
});

test('a dragon answers each poke in its own way and comes back to rest', () => {
    for (const [part, does] of Object.entries(POKES)) {
        const motion = createMotion({ mood: 'calm' }, seeded(4));
        run(motion, 0.5);
        poke(motion, part);
        assert.ok(motion.turn === does || motion[does] > 0, `${part}: ${does}`);
        const values = [];
        run(motion, 3.2, () => { const { lid, squash, joy, hop, lean } = frameOf(motion); values.push(lid, squash, joy, hop, lean); });
        assert.ok(values.every((value) => Number.isFinite(value) && Math.abs(value) < 2.5), part);
        assert.equal(motion.turn, null);
    }
});

test('who pokes it again and again is played with, and it never turns cross', () => {
    const motion = createMotion({ mood: 'grumpy' }, seeded(4)), seen = new Set();
    run(motion, 0.5);
    run(motion, 4, (_, t) => { if (Math.round(t * 30) % 20 === 0) poke(motion, 'nose'); if (motion.turn) seen.add(motion.turn); });
    assert.deepEqual([...seen].sort(), [POKES.nose, TEASED.does].sort());
});

test('stroked it shuts its eyes and smiles, longer than a while it is glad, then all is as before', () => {
    const motion = createMotion({ mood: 'calm' }, () => 0.5);
    run(motion, 0.5);
    const { mood } = frameOf(motion), stroked = run(motion, 1.5, () => stroke(motion, 'head'));
    assert.ok(stroked.lid > 0.8 && stroked.mood.smile > mood.smile + 0.3 && stroked.tilt > 0.05);
    assert.equal(run(motion, 1.5).cell !== undefined && motion.cheer, 0, 'too short to hop');
    run(motion, 3, () => stroke(motion, 'belly'));
    assert.ok(run(motion, 0.8).joy > 0 && motion.cheer > 0);
    const after = run(motion, 4);
    assert.ok(after.joy === 0 && motion.felt.much === 0);
});

const HELD = ['hop', 'bow', 'squash', 'lean', 'joy', 'wave', 'draws', 'puff', 'walk', 'swing', 'lid'], heldIn = ({ gaze, ...frame }) => [...HELD.map((key) => frame[key] ?? 0), ...gaze.head, ...gaze.eye];
const apart = (a, b) => Math.max(...a.map((value, i) => Math.abs(value - b[i])));

test('poked in the middle of something, no part of its pose is gone with the next picture', () => {
    for (const first of Object.keys(TURNING)) for (const part of ['belly', 'paw', 'nose', 'wing']) for (const at of [0.5, 0.75, 0.9]) {
        const motion = createMotion({ mood: 'calm' }, seeded(4));
        run(motion, 0.5);
        act(motion, first);
        run(motion, TURNING[first] * at);
        const before = heldIn(frameOf(motion));
        poke(motion, part);
        assert.ok(apart(before, heldIn(frameOf(motion))) < 1e-6, `${first}, ${part}`);
        assert.ok(run(motion, 0.3) && motion.fades.left === 0, 'and soon nothing is left of it');
    }
});

test('an arm that waves and legs that step keep their time, whatever comes next', () => {
    const tiny = 1 / 2000, swings = ({ wave = 0, waved = 0, walk = 0, stride = 0 }) => [0, Math.PI / 2].flatMap((on) => [wave * Math.sin(waved + on), walk * Math.sin(stride * 2 * Math.PI + on)]);
    for (const [first, next] of [['wave', 'wave'], ['wave', 'giggle'], ['spin', 'spin'], ['spin', 'wave'], ['spin', 'off'], ['wave', 'off']]) for (const at of [0.5, 0.63, 0.8]) {
        const motion = createMotion({ mood: 'calm' }, seeded(4));
        run(motion, 0.5);
        act(motion, first);
        for (let t = 0; t < TURNING[first] * at; t += tiny) step(motion, tiny);
        let before = swings(frameOf(motion));
        if (next === 'off') setOff(motion.going, 3, 3); else act(motion, next);
        for (let t = 0; t < 0.5; t += tiny) {
            step(motion, tiny);
            const now = swings(frameOf(motion));
            assert.ok(apart(before, now) < 0.04, `${first}, then ${next}, after ${t.toFixed(3)} s`);
            before = now;
        }
    }
});

test('whatever it does, it begins and ends with how it stands', () => {
    const tiny = 1 / 2000;
    for (const [name, seconds] of Object.entries(TURNING)) {
        const motion = createMotion({ mood: 'calm' }, seeded(4));
        run(motion, 0.5);
        act(motion, name);
        let before = heldIn(frameOf(motion));
        for (let t = 0; t < seconds + 0.3; t += tiny) {
            step(motion, tiny);
            const now = heldIn(frameOf(motion));
            assert.ok(apart(before, now) < 0.1, `${name} after ${t.toFixed(3)} s`);
            before = now;
        }
    }
});

test('one that sets off gets up from its bow first, and may wave on its way', () => {
    for (const name of ['bow', 'pounce', 'spin', 'peek', 'giggle', 'wave']) {
        const motion = createMotion({ mood: 'calm' }, seeded(4));
        run(motion, 0.5);
        act(motion, name);
        run(motion, 0.6);
        setOff(motion.going, 3, 3);
        const { bow, hop, walk, wave } = run(motion, 0.35);
        assert.ok(walk > 0.9 && !bow && !hop, name);
        assert.equal(motion.turn, name === 'wave' ? 'wave' : null);
        assert.equal(wave > 0.9, name === 'wave');
    }
});

test('a sleeping one sleeps on, and one that eats or walks goes on with it', () => {
    const asleep = createMotion({ mood: 'sleepy', pose: 'lie' }, seeded(4));
    run(asleep, 4);
    const before = asleep.cell;
    poke(asleep, 'belly');
    stroke(asleep, 'belly');
    run(asleep, 1);
    assert.ok(asleep.cell === before && !asleep.turn && !asleep.felt.much);
    for (const what of ['eat', 'walk']) {
        const motion = createMotion({ mood: 'calm' }, seeded(4));
        if (what === 'walk') setOff(motion.going, 1, 2); else act(motion, what);
        run(motion, 0.4);
        poke(motion, 'nose');
        assert.equal(motion.turn, null, what);
    }
});

test('a finger is found on the dragon wherever a scene shows it', () => {
    const box = boxAt({ x: 200, y: 600, height: 340 }, PLACE, ASPECT);
    assert.deepEqual(pointOn(box, PLACE, 200, 600).map((value) => +value.toFixed(6) + 0), [0, 0]);
    assert.deepEqual(pointOn(box, PLACE, 370, 260).map((value) => +value.toFixed(6)), [0.5, -1]);
    const feet = partsAt({ spots: { foot: [0.5, PLACE.floor] } }, PLACE, ASPECT).foot;
    assert.ok(Math.hypot(...feet) < 1e-9);
    const left = partsAt({ spots: null, head: { x: 0.4, y: 0.2 }, flip: -1, size: 0.7 }, PLACE, ASPECT);
    assert.ok(left.tip[0] > 0 && left.head[0] < 0 && Math.abs(left.tip[0]) < Math.abs(PAINTED_SPOTS.tip[0]));
});
