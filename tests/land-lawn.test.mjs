// The grass of the lawn in the Drachenland.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lawnOn } from '../src/land/lawn.js';

test('the grass of a cell is always the same, and another one in the next cell', () => {
    assert.deepEqual(lawnOn(-3, 0, 11), lawnOn(-3, 0, 11));
    assert.notDeepEqual(lawnOn(-3, 0, 11), lawnOn(-2, 0, 11));
});

test('it stands in tufts, some hangs over the earth, and nothing reaches far', () => {
    for (let x = -20; x < 20; x++) {
        const all = lawnOn(x, x % 2, 7), tips = all.map(({ blade }) => blade.tip[1]);
        assert.ok(all.length < 50);
        assert.ok(tips.some((y) => y < -9) && tips.some((y) => y > 0), `${x}`);
        for (const { at, blade: { tone, root, tip } } of all) {
            assert.ok(at >= 0 && at < 1 && tone >= 0 && tone < 1);
            assert.ok(Math.abs(tip[0]) < 30 && tip[1] > -30 && tip[1] < 10, `${tip}`);
            assert.ok(Math.hypot(root[0][0] - root[1][0], root[0][1] - root[1][1]) < 3); // a blade, not a spike
        }
    }
});
