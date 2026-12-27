// A dragon as a 3D form that goes on four legs (src/dragons/form/fours.js), for every kind: its paws are on the ground and nothing jumps.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { KIND_FORMS } from '../src/data/dragonForms.js';
import { footingOf } from '../src/dragons/form/footing.js';
import { backOf } from '../src/dragons/form/fours.js';
import { poseOf } from '../src/dragons/form/poses.js';
import { bonesOf } from '../src/dragons/form/rig.js';
import { formFor } from '../src/dragons/form/which.js';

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
