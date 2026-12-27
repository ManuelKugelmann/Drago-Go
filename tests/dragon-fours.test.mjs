// How a dragon as a 3D form carries itself, for every kind: on four legs (src/dragons/form/fours.js) its paws are on the ground and nothing jumps, on two its arms are before its chest.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { BORN } from '../src/data/dragonBuilds.js';
import { KIND_FORMS } from '../src/data/dragonForms.js';
import { NECKS, neckOf } from '../src/data/dragonNecks.js';
import { builtAtBirth } from '../src/dragons/form/born.js';
import { footingOf } from '../src/dragons/form/footing.js';
import { backOf } from '../src/dragons/form/fours.js';
import { movesOf } from '../src/dragons/form/moves.js';
import { poseOf } from '../src/dragons/form/poses.js';
import { bonesOf } from '../src/dragons/form/rig.js';
import { formFor } from '../src/dragons/form/which.js';
import { NATURES } from '../src/data/dragonMoods.js';
import { createMotion, frameOf } from '../src/dragons/painted/motion.js';
import { seeded } from '../src/dragons/random.js';

const TURNS = { x: (c, s) => [[1, 0, 0], [0, c, -s], [0, s, c]], y: (c, s) => [[c, 0, s], [0, 1, 0], [-s, 0, c]], z: (c, s) => [[c, -s, 0], [s, c, 0], [0, 0, 1]] };
const times = (a, b) => a.map((row) => [0, 1, 2].map((k) => row[0] * b[0][k] + row[1] * b[1][k] + row[2] * b[2][k])), on = (m, p) => m.map((row) => row[0] * p[0] + row[1] * p[1] + row[2] * p[2]);
const turnOf = ([x, y, z, order = 'XYZ']) => [...order].map((axis) => TURNS[axis.toLowerCase()](...[Math.cos, Math.sin].map((of) => of({ X: x, Y: y, Z: z }[axis])))).reduce(times);
/** Where every bone is in this pose. */
function placesIn(list, { hip, turns }) {
    const out = {};
    for (const { key, up, at } of list) {
        const above = out[up], here = above ? on(above.turn, at.map((value, i) => value - above.rest[i])).map((value, i) => value + above.place[i]) : hip;
        out[key] = { rest: at, place: here, turn: above ? times(above.turn, turnOf(turns[key] ?? [0, 0, 0])) : turnOf(turns[key] ?? [0, 0, 0]) };
    }
    return out;
}
const RIGS = Object.values(KIND_FORMS).map((name) => [name, JSON.parse(readFileSync(new URL(`../public/art/dragons/form/${name}-coarse.json`, import.meta.url)))]);
const restOf = (rig) => { const list = bonesOf(rig.bones); return { list, rest: { at: Object.fromEntries(list.map(({ key, at }) => [key, at])), tip: rig.sockets.tailTip.at, wings: rig.wings, fours: true } }; };

test('on four legs: every kind stands on all its paws, its back level and its head ahead of them', () => {
    for (const [name, rig] of RIGS) {
        const { list, rest } = restOf(rig), at = placesIn(list, poseOf(rest, 'stand', 0)), high = (key) => at[key].place[1];
        for (const side of ['L', 'R']) {
            assert.ok(Math.abs(high(`fore3${side}`) - 0.056) < 0.02, `${name}: a hand ${high(`fore3${side}`).toFixed(3)} over the ground`);
            assert.ok(Math.abs(high(`hind3${side}`) - rest.at[`hind3${side}`][1]) < 0.01, `${name}: a foot`);
            assert.ok(at[`fore3${side}`].place[0] > at[`hind3${side}`].place[0] + 0.1, `${name}: its hands are ahead of its feet`);
        }
        assert.ok(Math.abs(high('fore1L') - high('hip')) < 0.14, `${name}: its back is level`);
        assert.ok(at.head.place[0] > at.fore1L.place[0] && high('head') > high('fore1L'), `${name}: its head`);
        assert.ok(backOf(rest.at).pitch < -0.76, `${name}: no arm is too short`);
    }
});

test('on four legs: it walks round and round without a jump, and the paws that carry stay on the ground', () => {
    const MANY = 48;
    for (const [name, rig] of RIGS) {
        const { list, rest } = restOf(rig);
        let before = placesIn(list, poseOf(rest, 'walk', (MANY - 1) / MANY));
        for (let i = 0; i < MANY; i++) {
            const now = placesIn(list, poseOf(rest, 'walk', i / MANY)), paws = ['foreL', 'foreR', 'hindL', 'hindR'].map((paw) => now[`${paw.slice(0, 4)}3${paw[4]}`].place[1] - (paw.startsWith('fore') ? 0.056 : rest.at.hind3L[1]));
            for (const { key } of list) assert.ok(Math.hypot(...now[key].place.map((value, k) => value - before[key].place[k])) < 0.05, `${name}: ${key} at ${i}`);
            assert.ok(paws.filter((high) => Math.abs(high) < 0.02).length >= 2, `${name}: at least two paws carry, ${paws.map((high) => high.toFixed(3))}`);
            before = now;
        }
    }
});

test('on four legs: a form can show it, and its hands throw a shade too', () => {
    assert.ok(formFor({ species: 'glutnase', look: { gait: 'four' } }));
    const { at } = restOf(RIGS[0][1]).rest;
    assert.equal(footingOf(at, true).filter((bone) => bone.startsWith('fore')).length, 2);
});

test('on two legs: standing and walking, both hands hang ahead of the shoulders, nearer together than the elbows', () => {
    const frame = frameOf(createMotion({}, seeded(3)));
    for (const [name, rig] of RIGS) for (const nature of NATURES) for (const more of [{}, { walk: 1, stride: 0.25 }, { walk: 1, stride: 0.75 }]) {
        const { list, rest } = restOf(rig), at = placesIn(list, movesOf({ ...rest, fours: false }, { ...frame, ...more }, 1, nature).pose);
        for (const side of ['L', 'R']) {
            const [shoulder, elbow, , paw] = [1, 2, 3, 4].map((i) => at[`fore${i}${side}`].place), wide = (place) => Math.abs(place[2]);
            assert.ok(paw[0] > shoulder[0] + 0.04 && paw[0] > elbow[0] + 0.08 && paw[1] < shoulder[1] && wide(paw) < wide(elbow) + 0.01, `${name}, ${nature}: ${[shoulder, elbow, paw].map((place) => place.map((value) => value.toFixed(2)))}`);
        }
    }
});

test('necks: its head stays level however its neck goes into the skull; one like a snake\'s comes from behind, one like a mammal\'s from below', () => {
    const frame = frameOf(createMotion({}, seeded(3)));
    for (const [name, rig] of RIGS) for (const fours of [false, true]) {
        const { list, rest } = restOf(rig), seen = (neck) => { const at = placesIn(list, movesOf({ ...rest, fours, neck }, frame, 1, 'calm').pose), way = at.head.place.map((value, i) => value - at.neck2.place[i]); return { up: Math.atan2(way[1], way[0]), head: Math.atan2(at.head.turn[1][0], at.head.turn[0][0]), high: at.head.place[1] }; };
        const [plain, mammal, snake, raptor] = [null, NECKS.mammal, NECKS.snake, NECKS.raptor].map(seen);
        for (const one of [mammal, snake, raptor]) assert.ok(Math.abs(one.head - plain.head) < 0.1, `${name}: its head is turned ${one.head - plain.head}`);
        assert.ok(mammal.up > plain.up && snake.up < plain.up - 0.4 && raptor.high < plain.high, name);
    }
    assert.equal(neckOf({ neck: 'toString' }), null);
    assert.equal(neckOf(), null);
});

test('at birth: always the same for the same dragon, some on four legs and some on two in every kind, none on four legs with its face in the grass', () => {
    const shown = { ...BORN, shown: true };
    assert.deepEqual(builtAtBirth(5, 'frostling', undefined, { ...BORN, shown: false }), {});
    for (const species of Object.keys(KIND_FORMS)) {
        const all = Array.from({ length: 1000 }, (_, i) => builtAtBirth((i * 2654435761) >>> 0, species, undefined, shown)), four = all.filter(({ gait }) => gait === 'four');
        assert.ok(Math.abs(four.length / 10 - (BORN.four[species] ?? BORN.four.others)) < 6, `${species}: ${four.length}`);
        assert.ok(four.every(({ neck }) => neck !== 'raptor'));
        for (const neck of Object.keys(NECKS)) assert.ok(all.filter((one) => one.neck === neck).length > 50, `${species}: ${neck}`);
    }
    assert.deepEqual(builtAtBirth(77, 'glutnase', 'tall', shown), builtAtBirth(77, 'glutnase', 'tall', shown));
    for (let seed = 0; seed < 50; seed++) assert.equal(builtAtBirth(seed, 'glutnase', 'swan', shown).neck, undefined);
});
