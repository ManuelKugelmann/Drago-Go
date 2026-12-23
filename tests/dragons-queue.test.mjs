import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createQueue } from '../src/dragons/painted/queue.js';

test('pictures are painted one after the other, with a pause between two, and one that fails holds up nobody', async () => {
    const seen = [], inTurn = createQueue(async () => { seen.push('pause'); });
    const all = ['a', 'b', 'c'].map((name) => inTurn(() => { seen.push(name); if (name === 'b') throw new Error('no picture'); return name; }));
    assert.deepEqual((await Promise.allSettled(all)).map((one) => one.value), ['a', undefined, 'c']);
    assert.deepEqual(seen.slice(0, 5), ['a', 'pause', 'b', 'pause', 'c']);
});
