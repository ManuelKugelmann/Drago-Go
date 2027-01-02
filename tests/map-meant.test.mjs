import test from 'node:test';
import assert from 'node:assert/strict';
import { meant } from '../src/map/meant.js';

const bush = { x: 100, y: 100, size: 48, alive: false }, dragon = (x, y, alive = true, size = 48) => ({ x, y, size, alive });

test('a finger on a dragon means the dragon, also where a bush lies over it', () => {
    for (const [x, y] of [[100, 100], [104, 97], [112, 100], [124, 110]]) assert.equal(meant([x, y], [bush, dragon(x, y)]), 1, `${x},${y}`);
});

test('a bush beside a dragon is still to be had', () => {
    assert.equal(meant([100, 100], [bush, dragon(120, 100)]), 0);
    assert.equal(meant([92, 100], [dragon(112, 100), bush]), 1);
});

test('a dragon far beyond the reach takes nothing from what is close by', () => {
    assert.equal(meant([100, 100], [{ ...bush, size: 110 }, dragon(108, 100, false)]), 0);
    assert.equal(meant([108, 100], [{ ...bush, size: 110 }, dragon(108, 100, false)]), 1); // but it can be asked how far it is
});

test('alone, and nothing at all', () => {
    assert.equal(meant([110, 90], [bush]), 0);
    assert.equal(meant([110, 90], []), -1);
});
