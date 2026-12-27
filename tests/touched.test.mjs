import assert from 'node:assert/strict';
import test from 'node:test';
import { isThere } from '../src/base/world/touched.js';

const WIDE = 10, HIGH = 6;
const picture = (cells) => { const data = new Uint8ClampedArray(WIDE * HIGH * 4); for (const [x, y, alpha] of cells) data[(y * WIDE + x) * 4 + 3] = alpha; return data; };
const at = (data, spot, misses = [0, 0]) => isThere(data, WIDE, HIGH, spot, misses);

test('a finger means the dragon where it is painted, not its box and not its shadow', () => {
    const data = picture([[4, 2, 255], [5, 5, 60]]);
    assert.ok(at(data, [4.5, 2.5]));
    assert.ok(!at(data, [1, 1]));
    assert.ok(!at(data, [5.5, 5.5]), 'the shadow');
    assert.ok(!at(data, [-3, 20]), 'outside of the picture');
});

test('a finger may miss it a little', () => {
    const data = picture([[4, 2, 255]]);
    assert.ok(!at(data, [6.2, 2.5]));
    assert.ok(at(data, [6.2, 2.5], [1.5, 1]));
    assert.ok(at(data, [4.5, 0.5], [0, 2]));
    assert.ok(!at(data, [9.9, 5.9], [3, 1]));
});
