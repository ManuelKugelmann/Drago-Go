import test from 'node:test';
import assert from 'node:assert/strict';
import { createDeskRoom } from '../src/dragons/form/desk-room.js';

/** Draws dragons of these sizes one after the other for so many seconds, 30 rounds in each. -> every size the canvas had */
function draws(room, sizes, seconds, from = 0) {
    const had = [];
    for (let i = 0; i < seconds * 30; i++) for (const size of sizes) { const side = room.ask(size, from + (i * 1000) / 30); assert.ok(side >= size); if (side !== had.at(-1)) had.push(side); }
    return had;
}

test('the canvas of the dragons gets smaller when only small ones are drawn, once', () => {
    const room = createDeskRoom();
    assert.deepEqual(draws(room, [1000], 1), [1024]);
    assert.deepEqual(draws(room, [347], 10, 1000), [1024, 384]);
});

test('beside a large dragon it stays large, also where that one is drawn only now and then', () => {
    const room = createDeskRoom();
    assert.deepEqual(draws(room, [347, 1000, 200], 10), [512, 1024]);
    const had = new Set();
    for (let ms = 0; ms < 20_000; ms += 33) had.add(room.ask(ms % 1650 === 0 ? 1000 : 300, 10_000 + ms));
    assert.deepEqual([...had], [1024]);
});

test('it is not made anew for a little, and begins again as it was', () => {
    const room = createDeskRoom();
    assert.deepEqual(draws(room, [496], 10), [512]);
    draws(room, [900], 1, 10_000);
    room.reset();
    assert.equal(room.ask(100, 90_000), room.first);
});
