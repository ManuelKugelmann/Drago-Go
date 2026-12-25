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

test('what nobody asked for lately stays the same as long as somebody holds it', async () => {
    let time = 0, made = 0;
    const shelf = createShelf(4, { now: () => time }), get = (key, promised) => shelf.get(key, () => { made += 1; const thing = { key }; return promised ? Promise.resolve(thing) : thing; });
    const plain = get('plain'), later = await get('later', true);
    time = 50;
    get('new');
    time = 100;
    assert.equal(shelf.fade(80), 1, 'only the new one is still kept');
    assert.equal(get('plain'), plain);
    assert.equal(await get('later', true), later, 'a promise brings the same thing again');
    assert.equal(made, 3);
    assert.equal(shelf.fade(80), 3, 'asked for a moment ago');
});

test('what has not arrived yet does not fade', () => {
    let time = 0;
    const shelf = createShelf(4, { now: () => time }), waiting = new Promise(() => {});
    shelf.get('a', () => waiting);
    time = 100;
    assert.equal(shelf.fade(10), 1);
    assert.equal(shelf.get('a', () => assert.fail('made twice')), waiting);
});

test('what nobody asked for lately is swept away and freed, the rest stays', () => {
    let time = 0;
    const freed = [], shelf = createShelf(4, { now: () => time, free: (thing) => freed.push(thing) }), get = (key) => shelf.get(key, () => key);
    for (const key of ['a', 'b', 'c']) get(key);
    time = 60;
    get('b');
    time = 100;
    shelf.sweep(80);
    assert.deepEqual(freed, ['a', 'c']);
    shelf.clear();
    assert.deepEqual(freed, ['a', 'c', 'b']);
});
