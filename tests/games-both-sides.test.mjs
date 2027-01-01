import test from 'node:test';
import assert from 'node:assert/strict';
import { fromBothSides } from '../src/games/both-sides.js';

test('wrong answers are taken from both sides of the right one, as many before it as were drawn', () => {
    const before = [4, 3, 2], after = [6, 7, 8, 9];
    assert.deepEqual(fromBothSides(before, after, 3, 0), [6, 7, 8]);
    assert.deepEqual(fromBothSides(before, after, 3, 2), [4, 3, 6]);
    assert.deepEqual(fromBothSides(before, after, 3, 3), [4, 3, 2]);
    assert.deepEqual(fromBothSides(before, after, 0, 0), []);
});

test('a side that has too few is filled up from the other one, and there are never more than wanted', () => {
    assert.deepEqual(fromBothSides([4], [6, 7, 8], 3, 3), [4, 6, 7], 'too few before');
    assert.deepEqual(fromBothSides([4, 3, 2], [6], 3, 0), [4, 3, 6], 'too few after');
    assert.deepEqual(fromBothSides([4], [6], 4, 2), [4, 6], 'too few in all');
    assert.deepEqual(fromBothSides([], [], 2, 1), []);
});
