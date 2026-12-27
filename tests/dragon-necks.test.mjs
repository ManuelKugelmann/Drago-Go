// No neck of a dragon as a 3D form has a kink: its bones share the bend, and the skin of its throat goes with them (form/poses.js, form/throat.js).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { KIND_FORMS } from '../src/data/dragonForms.js';
import { poseOf } from '../src/dragons/form/poses.js';
import { bonesOf, PIECE, surfaceOf } from '../src/dragons/form/rig.js';
import { throated } from '../src/dragons/form/throat.js';

const file = (name) => new URL(`../public/art/dragons/form/${name}`, import.meta.url), NECK = ['neck1', 'neck2', 'head'], DEGREE = Math.PI / 180;
const FORMS = Object.values(KIND_FORMS).map((name) => {
    const rig = JSON.parse(readFileSync(file(`${name}-coarse.json`))), raw = readFileSync(file(`${name}-coarse.bin`)), bones = bonesOf(rig.bones);
    return { name, rig, bones, at: Object.fromEntries(bones.map(({ key, at }) => [key, at])), surface: surfaceOf(rig, raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length)) };
});

test('its neck bends evenly in every pose, in flight up into its level skull', () => {
    for (const { name, rig, at } of FORMS) for (const action of ['stand', 'walk', 'sit', 'lie', 'slide', 'fly']) for (const time of [0, 0.3, 0.6, 0.9]) {
        const { turns } = poseOf({ at, tip: rig.sockets.tailTip.at, wings: rig.wings }, action, time), bends = NECK.map((key) => (turns[key]?.[2] ?? 0) / DEGREE);
        assert.ok(bends.every((bend) => Math.abs(bend) < 48), `${name}, ${action}: ${bends.map(Math.round)}`);
        if (action !== 'fly') continue;
        const level = ['hip', 'chest', ...NECK].reduce((sum, key) => sum + turns[key][2], 0);
        assert.ok(Math.abs(level) < 0.1 && bends[1] > 0 && bends[2] > 0, `${name}: its skull hangs`);
    }
});

test('its throat goes with its neck, its face with its skull', () => {
    for (const { name, bones, at, surface } of FORMS) {
        const { bones: held, weights } = throated(surface, bones, at), pull = (from, by, i, keys) => { let sum = 0; for (let k = i * 4; k < i * 4 + 4; k++) if (keys.includes(bones[from[k]].key)) sum += by[k]; return sum; };
        for (let i = 0; i < surface.positions.length / 3; i++) {
            const way = (surface.positions[i * 3 + 1] - at.neck1[1]) / (at.head[1] - at.neck1[1]), all = weights.subarray(i * 4, i * 4 + 4).reduce((sum, value) => sum + value, 0), face = pull(surface.bones, surface.weights, i, ['head', 'jaw']);
            assert.ok(Math.abs(all - 1) < 0.02, `${name}: ${all}`);
            if (surface.pieces[i] === PIECE.body && way < 0.4 && face < 0.8) assert.ok(pull(held, weights, i, ['head']) < 0.15, `${name}: its breast hangs on its skull`);
            if (face > 0.98) assert.ok(pull(held, weights, i, ['head', 'jaw']) > 0.97, `${name}: its face comes off`);
        }
    }
});
