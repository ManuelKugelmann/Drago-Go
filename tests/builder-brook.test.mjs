import test from 'node:test';
import assert from 'node:assert/strict';
import { strokesOn } from '../src/games/builder/brook.js';

const flat = (y) => (y - 100) / 700;

test('the strokes on the water lie within it, far ones first, near ones longer', () => {
    const all = strokesOn(-40, 430, 500, 780, flat), mean = (some) => some.reduce((sum, { long }) => sum + long, 0) / some.length;
    for (const { x, y, high } of all) assert.ok(x >= -40 && x <= 430 && y >= 500 && y <= 780 && high > 0);
    for (let i = 1; i < all.length; i++) assert.ok(all[i].y >= all[i - 1].y);
    assert.ok(mean(all.slice(-20)) > 1.4 * mean(all.slice(0, 20)));
    assert.deepEqual(all, strokesOn(-40, 430, 500, 780, flat));
});
