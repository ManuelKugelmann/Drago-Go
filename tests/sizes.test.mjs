// One measure for all scenes.
import test from 'node:test';
import assert from 'node:assert/strict';
import { FOODS } from '../src/data/foods.js';
import { DRAGON, SIZES } from '../src/data/sizes.js';

test('what a dragon eats fits into its mouth, what it plays with is smaller than it, what it walks through is taller', () => {
    for (const id of ['berry', ...Object.keys(FOODS)]) assert.ok(SIZES[id] <= DRAGON * 0.15, id);
    for (const id of ['ball', 'book', 'bowl', 'pot', 'chest', 'lantern']) assert.ok(SIZES[id] < DRAGON / 2, id);
    for (const id of ['arch', 'gate', 'tree', 'house']) assert.ok(SIZES[id] > 2 * DRAGON, id);
});
