import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { skeletonOf } from '../src/dragons/puppet/skeleton.js';
import { bonesOf, skinOf } from '../src/dragons/puppet/skin.js';

const RIGS = JSON.parse(readFileSync(new URL('../src/data/puppets/sonnenschuppe-skin.json', import.meta.url), 'utf8'));
const STATES = [{}, { walk: 1 }, { glide: 1 }, { sit: 1 }, { eat: 1 }, { play: 1 }, { walk: 0.5, look: 0.8 }];

// The points of a skin after its bones moved them, as the graphics card does it.
function bent(skin, matrices, i) {
    const out = [0, 0, 0];
    for (let k = 0; k < 4; k++) {
        const m = skin.bones[i * 4 + k] * 16, share = skin.weights[i * 4 + k];
        for (let axis = 0; axis < 3; axis++) out[axis] += share * (matrices[m + axis] * skin.positions[i * 3] + matrices[m + 4 + axis] * skin.positions[i * 3 + 1] + matrices[m + 8 + axis] * skin.positions[i * 3 + 2] + matrices[m + 12 + axis]);
    }
    return out;
}
const pointsOf = (skin, first, count) => [...Array(skin.positions.length / 3).keys()].filter((i) => skin.bones[i * 4] >= first && skin.bones[i * 4] < first + count);

test('a skin fits a graphics card: small numbers, four bones a point, everything on the sheet', () => {
    for (const rig of Object.values(RIGS)) {
        const skin = skinOf(rig), points = skin.positions.length / 3;
        assert.ok(rig.sheet <= 1024 && points < 65536 && skin.count <= 32);
        assert.ok(skin.indices.every((i) => i < points) && skin.bones.every((bone) => bone < skin.count) && skin.uvs.every((uv) => uv >= 0 && uv <= 1));
        for (let i = 0; i < points; i++) assert.ok(Math.abs(skin.weights[i * 4] + skin.weights[i * 4 + 1] + skin.weights[i * 4 + 2] + skin.weights[i * 4 + 3] - 1) < 1e-5);
    }
});

test('the light skin has a third of the points, as many bones and the same outline', () => {
    const wide = (values, axis) => { const all = [...values].filter((_, i) => i % 3 === axis); return [Math.min(...all), Math.max(...all)]; };
    for (const rig of Object.values(RIGS)) {
        const full = skinOf(rig), light = skinOf(rig, { light: true });
        assert.ok(light.positions.length < full.positions.length * 0.36 && light.count === full.count);
        assert.ok(light.indices.every((i) => i < light.positions.length / 3) && light.uvs.every((uv) => uv >= 0 && uv <= 1));
        for (const axis of [0, 1]) wide(full.positions, axis).forEach((end, i) => assert.ok(Math.abs(end - wide(light.positions, axis)[i]) < 0.03));
    }
});

test('in every state all points stay near the dragon, and nothing sinks into the ground', () => {
    for (const [stage, rig] of Object.entries(RIGS)) {
        const skin = skinOf(rig);
        for (const how of STATES) for (const seconds of [0.1, 0.7, 1.3, 2.1]) {
            const { matrices } = skeletonOf(rig, stage, seconds, how);
            for (let i = 0; i < skin.positions.length / 3; i += 5) {
                const [x, y, z] = bent(skin, matrices, i);
                assert.ok(Math.abs(x) < 1.8 && y > -0.12 && y < 1.8 && Math.abs(z) < 1.4, `${stage} ${JSON.stringify(how)} ${[x, y, z]}`);
            }
        }
    }
});

test('a paw on the ground does not slide while the dragon walks', () => {
    for (const [stage, rig] of Object.entries(RIGS)) {
        const skin = skinOf(rig), { order } = bonesOf(rig), paw = order.nearFront + rig.legs.nearFront.length - 2, i = [...skin.weights.keys()].find((k) => skin.bones[k] === paw && skin.weights[k] > 0.9) >> 2;
        const at = (seconds) => bent(skin, skeletonOf(rig, stage, seconds, { walk: 1 }).matrices, i)[0], { speed } = skeletonOf(rig, stage, 0, { walk: 1 });
        const cycle = { small: 1 / 3, young: 1 / 2.1, grown: 1 / 1.2 }[stage], from = cycle * 0.35, to = cycle * 0.55; // the front paw stands from a quarter of the step on
        assert.ok(Math.abs(at(from) - at(to) - speed * (to - from)) < 0.02, stage);
    }
});

test('flying, both wings can be seen at every moment, from the side and half from the front', () => {
    for (const [stage, rig] of Object.entries(RIGS)) {
        const skin = skinOf(rig), { order } = bonesOf(rig);
        for (const wing of ['nearWing', 'farWing']) {
            const points = pointsOf(skin, order[wing], 2).filter((_, i) => i % 7 === 0);
            for (const turn of [0, 0.4]) for (let step = 0; step < 24; step++) {
                const { matrices } = skeletonOf(rig, stage, step / 24, { glide: 1 });
                const seen = points.map((i) => { const [x, y, z] = bent(skin, matrices, i), deep = x * Math.sin(turn) - z * Math.cos(turn); return y * Math.cos(0.2) + deep * Math.sin(0.2); });
                assert.ok(Math.max(...seen) - Math.min(...seen) > 0.1, `${stage} ${wing} ${turn} ${step}`);
            }
        }
    }
});
