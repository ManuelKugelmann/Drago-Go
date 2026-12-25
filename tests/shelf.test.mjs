import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createShelf } from '../src/shelf.js';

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

test('what falls off is freed, once', () => {
    const freed = [], shelf = createShelf(2, { free: (thing) => freed.push(thing) });
    for (const key of ['a', 'b', 'a', 'c', 'c', 'd']) shelf.get(key, () => key);
    assert.deepEqual(freed, ['b', 'a']);
});

test('an emptied shelf frees everything and is filled anew', () => {
    const made = [], freed = [], shelf = createShelf(3, { rest: 100, free: (thing) => freed.push(thing) }), get = (key) => shelf.get(key, () => { made.push(key); return key; });
    get('a');
    get('b');
    shelf.clear();
    assert.deepEqual(freed, ['a', 'b']);
    get('a');
    assert.deepEqual([made.join(''), freed.length], ['aba', 2]);
});

test('what is in use stays, however many there are', () => {
    let ms = 0;
    const made = [], freed = [], shelf = createShelf(2, { rest: 100, now: () => ms, free: (thing) => freed.push(thing) });
    const get = (key) => shelf.get(key, () => { made.push(key); return key; });
    for (let picture = 0; picture < 50; picture++, ms += 16) for (const key of ['a', 'b', 'c', 'd']) get(key);
    assert.deepEqual([made.join(''), freed], ['abcd', []]);
    ms += 100;
    get('d');
    assert.deepEqual(freed, ['a', 'b'], 'two stay');
});
