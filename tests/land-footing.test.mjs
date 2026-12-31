// The ground right under what is built in the Drachenland.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DIG } from '../src/data/land.js';
import { carriedIn } from '../src/land/footing.js';

const FINE = DIG.fine;
/** Points of a ground with holes between these columns, from the top down to `deep` in the cell. */
const ground = (holes, deep = 9) => (x) => Float32Array.from({ length: FINE * FINE }, (_, n) => { const at = x + (n % FINE + 0.5) / FINE, down = (Math.floor(n / FINE) + 0.5) / FINE; return down < deep && holes.some(([a, b]) => at > a && at < b) ? -0.1 : 0.1; });

test('whole ground carries all of a piece, a hole nothing', () => {
    assert.deepEqual(carriedIn(3, 0, ground([])), [[0, 1]]);
    assert.deepEqual(carriedIn(3, 0, ground([[2, 5]])), []);
});

test('beside a shaft it carries as far as the edge of the shaft', () => {
    assert.deepEqual(carriedIn(3, 0, ground([[1, 3.5]])), [[0.5, 1]]);
    assert.deepEqual(carriedIn(3, 0, ground([[3.25, 8]])), [[0, 0.25]]);
    assert.deepEqual(carriedIn(3, 0, ground([[3.25, 3.75]])), [[0, 0.25], [0.75, 1]]);
    assert.deepEqual(carriedIn(3, 0, ground([[1, 3]])), [[0, 1]]); // the shaft ends where the piece begins
});

test('a floor that lies only a little lower still carries', () => {
    assert.deepEqual(carriedIn(3, 0, ground([[1, 8]], 0.5)), [[0, 1]]);
});
