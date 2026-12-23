import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sizeOf } from '../src/unpacked.js';

test('the size of an <img> and of a bitmap', () => {
    assert.deepEqual(sizeOf({ naturalWidth: 30, naturalHeight: 20, width: 3, height: 2 }), [30, 20]);
    assert.deepEqual(sizeOf({ width: 30, height: 20 }), [30, 20]);
});
