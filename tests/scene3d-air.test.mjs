// The air over a scene, as the mesh shader of the stage sums it up.
import test from 'node:test';
import assert from 'node:assert/strict';
import { airAt } from '../src/scene3d/air.js';

const PLAIN = { reach: [16, 34] }, MISTY = { reach: [16, 34], mist: { field: [0, 0, 16, 16], near: 11, far: 24, soft: 3 } };

test('without mist the air grows with the distance from the eye alone', () => {
    assert.equal(airAt(PLAIN, 10, 5, 5), 0);
    assert.equal(airAt(PLAIN, 16, -50, 5), 0);
    assert.equal(airAt(PLAIN, 25, 0, 0), 0.5);
    assert.equal(airAt(PLAIN, 40, 0, 0), 1);
});

test('inside the field the mist changes nothing; beyond its rim the air is nearer, and it never jumps', () => {
    for (const depth of [5, 12, 18, 25, 40]) assert.equal(airAt(MISTY, depth, 8, 8), airAt(PLAIN, depth, 8, 8));
    assert.equal(airAt(MISTY, 10, -20, 8), 0, 'near the eye the ground is clear, outside too');
    assert.equal(airAt(MISTY, 24, -20, 8), 1);
    assert.ok(airAt(MISTY, 18, 8, -3) > airAt(MISTY, 18, 8, -1) && airAt(MISTY, 18, 8, -1) > airAt(MISTY, 18, 8, 0));
    assert.equal(airAt(MISTY, 18, 8, -3), airAt(MISTY, 18, 8, -30), 'whole from `soft` on');
    assert.equal(airAt(MISTY, 18, 19, 19), airAt(MISTY, 18, 8, -Math.hypot(3, 3)), 'round the corners');
    let last = airAt(MISTY, 18, 8, 0);
    for (let out = 0.1; out < 4; out += 0.1) { const now = airAt(MISTY, 18, 8, -out); assert.ok(now >= last && now - last < 0.1); last = now; }
});