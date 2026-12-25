import assert from 'node:assert/strict';
import { test } from 'node:test';
import { roomAround } from '../src/dragons/painted/room.js';

const picture = (wide, high, seen) => {
    const data = new Uint8ClampedArray(wide * high * 4);
    for (const [x, y, alpha = 255] of seen) data[(y * wide + x) * 4 + 3] = alpha;
    return data;
};

test('the room reaches to the outer edge of the last pixel that is seen', () => {
    assert.deepEqual(roomAround(picture(20, 10, [[3, 2], [15, 8]]), 20, 10, [10, 5]), { left: 7, right: 6, up: 3, down: 4 });
});

test('what nobody sees takes no room, and an empty picture none at all', () => {
    assert.deepEqual(roomAround(picture(20, 10, [[3, 2, 5]]), 20, 10, [10, 5]), { left: 0, right: 0, up: 0, down: 0 });
});
