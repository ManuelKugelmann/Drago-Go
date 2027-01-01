import test from 'node:test';
import assert from 'node:assert/strict';
import { createShelf } from '../src/dragons/form/shelf.js';

/** A shelf with a clock of its own. */
function setUp(most = 2, ms = 100) {
    const due = new Map(), gone = [];
    let now = 0, last = 0;
    const shelf = createShelf({ most, ms, later: (run, wait) => { due.set(++last, { run, at: now + wait }); return last; }, never: (one) => due.delete(one) });
    return { shelf, gone, due, put: (key, thing = key) => shelf.put(key, thing, () => gone.push(thing)), goOn(by) { now += by; for (const [key, { run, at }] of [...due]) if (at <= now) { due.delete(key); run(); } } };
}

test('what is taken is off the shelf and is not thrown away later', () => {
    const { shelf, put, gone, goOn } = setUp();
    put('a');
    assert.equal(shelf.take('a'), 'a');
    assert.equal(shelf.take('a'), null);
    goOn(1000);
    assert.deepEqual(gone, []);
});

test('nobody wants it: after a while it goes, once', () => {
    const { shelf, put, gone, goOn } = setUp();
    put('a');
    goOn(99);
    assert.deepEqual(gone, []);
    goOn(1);
    assert.deepEqual(gone, ['a']);
    assert.equal(shelf.take('a'), null);
});

test('where there are too many the one that has waited longest goes', () => {
    const { shelf, put, gone } = setUp();
    for (const key of ['a', 'b', 'c']) put(key);
    assert.deepEqual(gone, ['a']);
    assert.equal(shelf.take('c'), 'c');
});

test('a second one of the same takes the place of the first', () => {
    const { shelf, put, gone, due } = setUp();
    put('a', 'first');
    put('a', 'second');
    assert.deepEqual(gone, ['first']);
    assert.equal(due.size, 1);
    assert.equal(shelf.take('a'), 'second');
});

test('all of it goes at once where there is need', () => {
    const { shelf, put, gone, due } = setUp();
    put('a'); put('b');
    shelf.clear();
    assert.deepEqual([gone, due.size], [['a', 'b'], 0]);
});
