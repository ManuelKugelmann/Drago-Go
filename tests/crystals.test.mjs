import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ROW, crystalRow } from '../src/base/crystals.js';
import { ISLANDS } from '../src/data/islands.js';

test('the glitter crystals of the kitchen stand in a row, no two run into each other, none beyond its ends', () => {
    const row = crystalRow(ISLANDS.length);
    assert.equal(row.length, ISLANDS.length);
    row.forEach(({ x, wide }, i) => {
        assert.ok(Math.abs(x) + wide / 2 <= ROW / 2, `crystal ${i} stands beyond the end`);
        if (i) assert.ok(x - wide / 2 > row[i - 1].x + row[i - 1].wide / 2, `crystals ${i - 1} and ${i} touch`);
    });
    assert.notEqual(row[0].wide, row[1].wide);
});
