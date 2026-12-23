import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createShelf, sizeOf } from '../src/unpacked.js';

test('the shelf keeps what was asked for last', () => {
    const made = [], shelf = createShelf(2), get = (key) => shelf.get(key, () => { made.push(key); return { key }; });
    const a = get('a');
    get('b');
    assert.equal(get('a'), a, 'still the same one');
    get('c'); // b was not asked for the longest
    assert.equal(get('a'), a);
    get('b');
    assert.deepEqual(made, ['a', 'b', 'c', 'b']);
    shelf.drop('a');
    assert.notEqual(get('a'), a, 'made anew after it was dropped');
});

test('the size of an <img> and of a bitmap', () => {
    assert.deepEqual(sizeOf({ naturalWidth: 30, naturalHeight: 20, width: 3, height: 2 }), [30, 20]);
    assert.deepEqual(sizeOf({ width: 30, height: 20 }), [30, 20]);
});
