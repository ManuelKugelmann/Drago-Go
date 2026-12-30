// Where the crystal of the day appears without covering anything (src/quests/free-spot.js).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { freeSpot } from '../src/quests/free-spot.js';

const size = { width: 84, height: 109 }, room = { width: 411, height: 750 };
const box = (left, top, right, bottom) => ({ left, top, right, bottom });

test('an empty screen: in the middle at the top', () => {
    assert.deepEqual(freeSpot(size, room, []), { left: 163.5, top: 12 });
});

test('a question at the top: beside it or under it, never over it', () => {
    const taken = [box(12, 12, 62, 50), box(90, 12, 320, 60), box(82, 98, 333, 224), box(350, 12, 400, 60)], at = freeSpot(size, room, taken);
    assert.ok(taken.every((one) => at.left >= one.right || at.left + 84 <= one.left || at.top >= one.bottom || at.top + 109 <= one.top), JSON.stringify(at));
    assert.ok(at.top < 260);
});

test('no place is free: the one that covers least, inside the window', () => {
    const at = freeSpot(size, { width: 246, height: 437 }, [box(0, 0, 246, 330), box(0, 330, 246, 437), box(0, 0, 246, 200)]);
    assert.ok(at.top >= 200 - 8 && at.top + 109 <= 437 && at.left >= 0, JSON.stringify(at));
});

test('a window lower than the picture is high', () => {
    assert.deepEqual(freeSpot(size, { width: 300, height: 100 }, []), { left: 108, top: 12 });
});
