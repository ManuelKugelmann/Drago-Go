// The turf at the edge of an open hole in the Drachenland.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DIG } from '../src/data/land.js';
import { lipsIn, turfAt } from '../src/land/lips.js';

const FINE = DIG.fine;
/** A lawn at the level `row`, open between the columns `open` (cells, whole points of the net). */
const lawn = (open, row = () => 0) => ({
    lawnAt: row,
    farAt: (x, y) => { assert.equal(y, row(x)); return Float32Array.from({ length: FINE * FINE }, (_, n) => { const at = x + (n % FINE + 0.5) / FINE; return open.some(([a, b]) => at > a && at < b) ? -0.1 : 0.1; }); },
});

test('a hole has an edge on both sides, each looking into the hole', () => {
    const lips = lipsIn({ from: -4, to: 4, ...lawn([[-1, 0.5]], (x) => (x > 0 ? 1 : 0)) });
    assert.deepEqual(lips.map(({ x, side, size }) => [x, side, size]), [[-1, 1, 1], [0.5, -1, 1]]);
});

test('a small hole has less turf, a slit none', () => {
    const [{ size }] = lipsIn({ from: -4, to: 4, ...lawn([[0, 0.5]]) });
    assert.ok(size > 0.3 && size < 0.6);
    assert.deepEqual(lipsIn({ from: -4, to: 4, ...lawn([[0, 0.25]]) }), []);
});

test('a hole that goes on out of sight shows no edge there, and none where all is lawn', () => {
    assert.deepEqual(lipsIn({ from: 0, to: 4, ...lawn([[-3, 2]]) }), []);
    assert.deepEqual(lipsIn({ from: 0, to: 4, ...lawn([[2, 9]]) }), []);
    assert.deepEqual(lipsIn({ from: 0, to: 4, ...lawn([]) }), []);
});

test('the turf at one place is always the same, hangs into the hole and stays small', () => {
    const lip = { x: 2.5, side: 1, size: 1 }, { sod, blades, roots } = turfAt(lip, 11);
    assert.deepEqual(turfAt({ ...lip, x: 2.55 }, 11), { sod, blades, roots }); // while the hole gets a little wider it does not flicker
    assert.notDeepEqual(turfAt({ ...lip, x: 3.5 }, 11).blades, blades);
    assert.ok(blades.at(-1).tip[1] > 5 && blades[0].tip[1] < 0); // the last one hangs, the first one stands
    for (const [x, y] of [...sod, ...blades.map(({ tip }) => tip), ...roots.map(({ to }) => to)]) assert.ok(Math.abs(x) < 48 && y > -36 && y < 48, `${x} ${y}`);
    for (const { tone } of [...blades, ...roots]) assert.ok(tone >= 0 && tone < 1);
});
