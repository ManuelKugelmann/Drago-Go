import assert from 'node:assert/strict';
import { test } from 'node:test';
import { depthsOf, puffed } from '../src/map/three/puffed.js';
import { LIES_AFTER, tossedAt } from '../src/map/three/tossed.js';

const DISC = (u, v) => Math.hypot(u - 0.5, v - 0.5) < 0.4;

test('a painted disc becomes a ball: thickest in its middle, flat at its edge, the same in front and behind', () => {
    const depths = depthsOf(DISC, 20), { positions, normals, indices } = puffed(DISC, 20), nodes = 21 * 21;
    assert.ok(Math.abs(Math.max(...depths) - 0.4) < 0.04);
    const middle = 10 * 21 + 10;
    assert.ok(positions[middle * 3 + 1] < -0.3 && Math.abs(positions[middle * 3 + 1] + positions[(nodes + middle) * 3 + 1]) < 1e-6);
    assert.equal(Math.abs(positions[1]), 0);
    assert.ok(normals[middle * 3 + 1] < -0.99 && normals[(nodes + middle) * 3 + 1] > 0.99);
    assert.ok(indices.length && Math.max(...indices) < 2 * nodes);
});

test('what is thrown leaves the hand, touches the ground between its bounces and lies where it should', () => {
    const from = [0, 0, 20], to = [30, 40, 0], at = (t) => tossedAt(t, from, to, 4);
    assert.deepEqual([at(0).x, at(0).y, at(0).up], [0, 0, 20]);
    for (const t of [0.62, 0.92, 1.12]) assert.ok(at(t).up < 1e-6, `${t}`);
    assert.ok(at(0.77).up > 2 && at(1.02).up > 0.8 && at(0.77).up > at(1.02).up);
    const end = at(LIES_AFTER + 1);
    assert.deepEqual([Math.round(end.x), Math.round(end.y), end.up, end.there], [30, 40, 0, true]);
    let gone = -1;
    for (let t = 0; t < LIES_AFTER; t += 0.05) { const { x, up } = at(t); assert.ok(x >= gone && up >= 0); gone = x; }
    assert.ok(Math.abs(at(LIES_AFTER).turn - at(LIES_AFTER - 0.02).turn) < 0.05); // it rolls out softly
});
