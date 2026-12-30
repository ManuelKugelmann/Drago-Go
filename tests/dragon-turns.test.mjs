// Bodies of dragons are made one after another (src/dragons/form/turns.js).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { inTurn, takePlace } from '../src/dragons/form/turns.js';

test('one after another, with room for the screen in between, and one that fails does not hold up the next', async () => {
    const seen = [], make = (name) => inTurn(() => { seen.push(name); if (name === 'b') throw new Error(name); return name; });
    setTimeout(() => seen.push('screen'), 1);
    const all = await Promise.allSettled([make('a'), make('b'), make('c')]);
    assert.deepEqual(all.map(({ value, reason }) => value ?? reason.message), ['a', 'b', 'c']);
    assert.deepEqual(seen, ['a', 'screen', 'b', 'c']);
});

test('one with a place is finished before those that were asked for later, and who has none goes behind all who are there', async () => {
    const seen = [], work = async (name, place) => { for (const step of [1, 2, 3]) await inTurn(() => { seen.push(name + step); }, place); };
    const [first, second] = [takePlace(), takePlace()], last = inTurn(() => { seen.push('c'); });
    await Promise.all([work('b', second), work('a', first), last]);
    assert.ok(seen.indexOf('a3') < seen.indexOf('b2'), seen.join(' '));
    assert.ok(seen.indexOf('b1') < seen.indexOf('c'), seen.join(' '));
});
