import assert from 'node:assert/strict';
import test from 'node:test';
import { foldedAt } from '../src/dragons/form/wing-tips.js';

const places = []; // all over the outer part of a wing, out to its rear edge
for (let far = 0.6; far <= 1; far += 0.05) for (let round = -0.2; round <= 1.5; round += 0.05) places.push([far * Math.cos(round), far * Math.sin(round)]);

test('near the shoulder a wing is as flat as it was made', () => {
    for (const [out, back] of [[0, 0], [0.3, 0], [0.2, 0.3], [-0.1, 0.05]]) assert.deepEqual(foldedAt(out, back), [0, 0, 0]);
});

test('the folds of its tip are shallow', () => {
    for (const [out, back] of places) assert.ok(Math.abs(foldedAt(out, back)[0]) < 0.14);
});

test('it is told rightly how steep they are, so the light falls on them as they lie', () => {
    const step = 1e-5;
    for (const [out, back] of places) {
        const [, along, across] = foldedAt(out, back);
        assert.ok(Math.abs((foldedAt(out + step, back)[0] - foldedAt(out - step, back)[0]) / step / 2 - along) < 1e-3);
        assert.ok(Math.abs((foldedAt(out, back + step)[0] - foldedAt(out, back - step)[0]) / step / 2 - across) < 1e-3);
    }
});

test('from whatever side one looks along the wing, some of its tip is seen', () => {
    for (let round = 0; round < Math.PI; round += 0.1) {
        const seen = places.map(([out, back]) => { const [, along, across] = foldedAt(out, back); return Math.abs(along * Math.cos(round) + across * Math.sin(round)) / Math.hypot(along, across, 1); });
        assert.ok(seen.reduce((sum, one) => sum + one, 0) / seen.length > 0.12, `${round}`);
    }
});
