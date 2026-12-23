import { test } from 'node:test';
import assert from 'node:assert/strict';
import { placeSigns, shiftInto } from '../src/base/signs.js';

const sign = (middle, y, width = 100) => ({ x: middle - width / 2, y, width, height: 24, middle });

test('a sign moves in from the edge and stays where it has room', () => {
    assert.equal(shiftInto({ x: -20, width: 100 }, 250), 24);
    assert.equal(shiftInto({ x: 200, width: 100 }, 250), -54);
    assert.equal(shiftInto({ x: 60, width: 100 }, 250), 0);
    assert.equal(shiftInto({ x: 60, width: 400 }, 250), -56, 'wider than the screen: it begins at the edge');
});

test('signs never lie on each other or on what is in the way, and none names a thing out of sight', () => {
    assert.deepEqual(placeSigns([sign(40, 100), sign(120, 110), sign(200, 100), sign(-30, 200), sign(125, 10)], 250, [{ x: 0, y: 0, width: 80, height: 60 }]), [14, null, -4, null, null]);
});

test('a sign that would hang above the screen is left out', () => {
    assert.deepEqual(placeSigns([sign(100, -10), sign(100, 0)], 1000), [null, 0]);
});

test('with room for all, all are shown where they belong', () => {
    assert.deepEqual(placeSigns([sign(100, 100), sign(300, 100), sign(500, 100)], 1000), [0, 0, 0]);
});
