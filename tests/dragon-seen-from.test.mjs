import test from 'node:test';
import assert from 'node:assert/strict';
import { eyeFrom, LEVEL } from '../src/dragons/form/eye.js';

const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} is not ${b}`);

test('where nothing is said a dragon is seen as always', () => {
    assert.deepEqual(eyeFrom(), eyeFrom(LEVEL));
    const { towards, up, sinks, further, lifts } = eyeFrom();
    assert.deepEqual(towards, [0, Math.sin(LEVEL), Math.cos(LEVEL)]);
    assert.deepEqual(up, [0, Math.cos(LEVEL), -Math.sin(LEVEL)]);
    assert.deepEqual([sinks, further, lifts], [1, 1, 0]);
    assert.deepEqual(eyeFrom((10 * Math.PI) / 180), eyeFrom(), 'the hollow world is looked at from as high'); // VIEW.vaulted in map/three/scale.js
});

test('from higher up its near paws are seen lower, what lifts it has to lift more, and it looks up', () => {
    let before = eyeFrom();
    for (const above of [0.3, 0.45, 0.7, 0.9]) {
        const eye = eyeFrom(above);
        for (const key of ['sinks', 'further', 'lifts']) assert.ok(eye[key] > before[key], `${key} at ${above}`);
        near(Math.hypot(...eye.towards), 1);
        near(eye.towards.reduce((sum, value, i) => sum + value * eye.up[i], 0), 0);
        before = eye;
    }
});

test('its face stays to be seen: never straight from above, and never from below', () => {
    assert.deepEqual(eyeFrom(Math.PI / 2), eyeFrom(1));
    assert.deepEqual(eyeFrom(-1), eyeFrom(0));
    assert.ok(eyeFrom(Math.PI / 2).towards[2] > 0.5);
});
