import test from 'node:test';
import assert from 'node:assert/strict';
import { several } from '../src/several.js';

const soon = () => new Promise((done) => { setImmediate(done); });

test('several at a time: every one once, in their order, never more than asked for', async () => {
    const begun = [];
    let now = 0, most = 0;
    const well = await several([1, 2, 3, 4, 5, 6, 7], 3, async (one) => { begun.push(one); most = Math.max(most, ++now); await soon(); now--; });
    assert.equal(well, 7);
    assert.deepEqual(begun, [1, 2, 3, 4, 5, 6, 7]);
    assert.equal(most, 3);
});

test('several at a time: one that fails holds up nobody', async () => {
    const done = [];
    const well = await several(['a', 'b', 'c', 'd'], 2, async (one) => { await soon(); if (one === 'b') throw new Error('no network'); done.push(one); });
    assert.equal(well, 3);
    assert.deepEqual(done.sort(), ['a', 'c', 'd']);
    assert.equal(await several([], 3, soon), 0);
});
