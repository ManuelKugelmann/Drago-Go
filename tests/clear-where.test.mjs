import assert from 'node:assert/strict';
import test from 'node:test';
import { hangs, narrowed } from '../src/clear/where.js';

const UPRIGHT = { wide: 400, high: 800, top: 80 }, LOW = { wide: 780, high: 360, top: 60 }, SIZE = { wide: 300, high: 160 };
const covers = ({ left, down }, size, { left: from, right, top, foot }) => left < right && left + size.wide > from && down < foot && down + size.high > top;

test('a question hangs over the head, inside the window', () => {
    const at = hangs({ x: 200, y: 600, height: 120 }, UPRIGHT, SIZE);
    assert.equal(at.beside, false);
    assert.equal(at.down + SIZE.high < 480, true);
    assert.equal(at.mouth, undefined);
    assert.equal(hangs({ x: 20, y: 600, height: 120 }, UPRIGHT, SIZE).left, 8);
    assert.equal(hangs({ x: 390, y: 600, height: 120 }, UPRIGHT, SIZE).left, 92);
});

test('without room over the head it hangs under the feet, in a low window at the other side with its tail to the mouth', () => {
    const under = hangs({ x: 200, y: 300, height: 120 }, UPRIGHT, SIZE);
    assert.deepEqual([under.beside, under.down], [true, 308]);
    assert.ok(under.mouth[0] + under.left === 200 && under.mouth[1] < 0 && under.mouth[1] > -60, 'a short tail up to its feet');
    for (const [x, side] of [[600, 'left'], [150, 'right']]) {
        const at = hangs({ x, y: 320, height: 150 }, LOW, SIZE);
        assert.equal(at.beside, true);
        assert.equal(side === 'left' ? at.left : LOW.wide - at.left - SIZE.wide, 8);
        assert.deepEqual([at.left + at.mouth[0], at.down + at.mouth[1]], [x, 212]);
    }
    assert.equal(hangs({ x: 395, y: 320, height: 150 }, { ...LOW, wide: 600 }, { wide: 500, high: 160 }).mouth, undefined); // it covers the dragon: no tail
});

test('it gets narrower for a thing that stays in sight, but never too narrow to read', () => {
    const spot = { x: 600, y: 320, height: 150 };
    assert.equal(narrowed(spot, LOW, SIZE), null);
    assert.equal(narrowed({ ...spot, keep: [260, 400] }, LOW, SIZE), 244);
    assert.equal(narrowed({ ...spot, keep: [200, 400] }, LOW, SIZE), null);
    assert.equal(narrowed({ ...spot, keep: [260, 400] }, UPRIGHT, SIZE), null);
});

test('over a stone it covers neither the stone nor the dragon where there is any place for that, and the tail goes to the dragon', () => {
    let placed = 0;
    for (const room of [UPRIGHT, { wide: 1180, high: 820, top: 70 }]) for (let y = 200; y < room.high; y += 40) for (let foot = 160; foot < room.high; foot += 40) for (const x of [60, 200, 330]) {
        const mate = { left: 150, right: 250, top: foot - 90, foot }, spot = { x, y, height: 70, mouth: [200, foot - 60], mate, low: room.high - 110 }, at = hangs(spot, room, SIZE);
        assert.ok(at.left >= 8 && at.left + SIZE.wide <= room.wide - 8);
        assert.deepEqual([at.left + at.mouth[0], at.down + at.mouth[1]], [200, foot - 60]);
        const free = !covers(at, SIZE, mate) && !covers(at, SIZE, { left: x - 30, right: x + 30, top: y - 70, foot: y });
        const top = Math.min(y - 70, mate.top), end = Math.max(y, foot);
        if (top - 12 - SIZE.high >= room.top + 8 || end + 8 + SIZE.high <= room.high - 8) { assert.ok(free, `${room.wide} ${x} ${y} ${foot}`); placed += 1; }
    }
    assert.ok(placed > 100);
});

test('what lies at the lower edge stays free as long as there is another place', () => {
    const mate = { left: 150, right: 250, top: 400, foot: 490 };
    assert.ok(hangs({ x: 200, y: 560, height: 60, mouth: [200, 430], mate, low: 640 }, UPRIGHT, SIZE).down + SIZE.high <= 640);
});
