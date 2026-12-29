import assert from 'node:assert/strict';
import { test } from 'node:test';
import { pawAt } from '../src/dragons/painted/paw.js';

test('walking, a paw on the ground moves back evenly, and it never jumps', () => {
    for (const rest of [0.55, 0.61, 0.68]) {
        const steps = [0.1, 0.2, 0.3].map((phase) => pawAt(phase, rest));
        assert.ok(steps.every((paw) => paw.up === 0));
        assert.ok(Math.abs((steps[0].x - steps[1].x) - (steps[1].x - steps[2].x)) < 1e-9);
        for (let i = 0; i < 400; i++) {
            const [before, now] = [pawAt(i / 400, rest), pawAt((i + 1) / 400, rest)];
            assert.ok(Math.abs(now.x - before.x) < 0.02 && Math.abs(now.up - before.up) < 0.03, `${rest} ${i}`);
        }
    }
});
