import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SCENES } from '../src/data/scenes.js';
import { moteAt } from '../src/encounter/motes.js';

test('what floats comes and goes unseen, and moves without a jump', () => {
    for (const { motes: { move } } of Object.values(SCENES)) {
        assert.equal(moteAt(move, 0).seen, 0);
        assert.ok(moteAt(move, 1).seen < 1e-9);
        assert.ok(moteAt(move, 0.5).seen > 0.7);
        for (let t = 0; t < 1; t += 0.01) {
            const a = moteAt(move, t), b = moteAt(move, t + 0.01);
            assert.ok(Math.hypot(a.x - b.x, a.y - b.y) < 3 && Math.abs(a.seen - b.seen) < 0.06, `${move} at ${t}`);
        }
    }
});

test('snow falls and sparks rise', () => {
    assert.ok(moteAt('fall', 0.9).y > moteAt('fall', 0.1).y);
    assert.ok(moteAt('rise', 0.9).y < moteAt('rise', 0.1).y);
});
