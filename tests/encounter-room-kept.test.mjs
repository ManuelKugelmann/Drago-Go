// The room for the things of a meeting place is looked for once for each frame of the place, not every time the place goes back to it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dragonBody, rememberedRoom, roomFor } from '../src/encounter/room.js';
import { extentsOf } from '../src/dragons/extents.js';

const body = dragonBody(extentsOf(0.7), 2), thingsAt = (x) => [{ art: 'encounter/bush', role: 'hide', x, z: -1.2, wide: 1.6, tall: 1.4 }, { art: 'encounter/rock', role: 'hide', x: -x, z: -1.4, wide: 1.5, tall: 1.1 }];

test('it answers as roomFor() does, and the same question is not worked out twice', () => {
    const room = rememberedRoom(body), first = room(thingsAt(1.5), []);
    assert.deepEqual(first, roomFor(thingsAt(1.5), [], body));
    room(thingsAt(1.7), []);
    assert.equal(room(thingsAt(1.5), []), first);
});

test('the answer that was not asked for longest is forgotten first', () => {
    const room = rememberedRoom(body, 2), first = room(thingsAt(1.5), []), second = room(thingsAt(1.6), []);
    assert.equal(room(thingsAt(1.5), []), first);
    room(thingsAt(1.7), []);
    assert.equal(room(thingsAt(1.5), []), first);
    assert.notEqual(room(thingsAt(1.6), []), second);
});
