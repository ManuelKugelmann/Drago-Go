// How many answers the questions of a round offer.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { LEAST, MOST, howMany } from '../src/games/how-many.js';
import { seeded } from './seeded.mjs';

test('two to five answers, each number as often as the others, never the same twice in a row', () => {
    for (let seed = 1; seed < 60; seed++) {
        const row = howMany(seeded(seed), 8);
        assert.equal(row.length, 8);
        for (let many = LEAST; many <= MOST; many++) assert.equal(row.filter((one) => one === many).length, 2);
        assert.ok(row.every((one, i) => one !== row[i - 1]));
        assert.ok(howMany(seeded(seed), 5, 4).every((one) => one >= 2 && one <= 4));
    }
});
