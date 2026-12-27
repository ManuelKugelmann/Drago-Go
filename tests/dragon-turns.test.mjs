// Bodies of dragons are made one after another (src/dragons/form/turns.js).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { inTurn } from '../src/dragons/form/turns.js';

test('one after another, with room for the screen in between, and one that fails does not hold up the next', async () => {
    const seen = [], make = (name) => inTurn(() => { seen.push(name); if (name === 'b') throw new Error(name); return name; });
    setTimeout(() => seen.push('screen'), 1);
    const all = await Promise.allSettled([make('a'), make('b'), make('c')]);
    assert.deepEqual(all.map(({ value, reason }) => value ?? reason.message), ['a', 'b', 'c']);
    assert.deepEqual(seen, ['a', 'screen', 'b', 'c']);
});
