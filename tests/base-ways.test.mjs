import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { test } from 'node:test';
import { WAY_THINGS } from '../src/data/wayThings.js';
import { WAYS } from '../src/data/ways.js';
import { hollowOn, LEAST, lookOver, partOn } from '../src/base/hollow/window.js';

const edges = ({ x, y, width, height }) => [x, y, x + width, y + height], over = (a, b) => Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1])), area = ([left, top, right, bottom]) => (right - left) * (bottom - top);

test('every way to the market is painted, with its board inside its picture', () => {
    assert.deepEqual(Object.keys(WAY_THINGS).sort(), Object.keys(WAYS).map((id) => `way-${id}`).sort());
    for (const [id, { box, board, opens }] of Object.entries(WAY_THINGS)) {
        assert.ok(existsSync(new URL(`../public/art/deep/things/${id}.webp`, import.meta.url)), id);
        for (const [x, y] of board) assert.ok(x >= box[0] && x <= box[2] && y >= box[1] && y <= box[3], `${id}: its board`);
        assert.ok(over(box, opens) > area(opens) * 0.99, `${id}: what is tapped`);
    }
});

test('who asks for a way shows them all at once, in every window', () => {
    for (const [width, height] of [[360, 640], [411, 750], [412, 915], [780, 360], [800, 1280], [1280, 800], [1920, 1000]]) {
        const now = hollowOn(width, height), look = lookOver([now.doors.station, ...Object.values(WAY_THINGS).map(({ box }) => partOn(now, box))], now, width, height);
        for (const [id, { opens, board }] of Object.entries(WAY_THINGS)) for (const [what, part] of [['', opens], [', its board', [board[0][0], board[1][1], board[1][0], board[3][1]]]]) {
            const { x, y, width: wide, height: high } = partOn(now, part), left = width / 2 + (x - look.x) * look.zoom, top = height / 2 + (y - look.y) * look.zoom;
            assert.ok(left > -2 && left + wide * look.zoom < width + 2 && top > 50 && top + high * look.zoom < height + 2, `${width}x${height}, ${id}${what}: ${[left, top, wide * look.zoom, high * look.zoom].map(Math.round)}`);
        }
    }
});

test('a finger finds each of them: large enough on the smallest phone, none over another or over the station', () => {
    const now = hollowOn(360, 640), taken = [...Object.entries(WAY_THINGS).map(([id, { opens }]) => [id, edges(partOn(now, opens, LEAST))]), ['station', edges(now.doors.station)]];
    for (const [id, [left, top, right, bottom]] of taken) assert.ok(right - left >= 48 && bottom - top >= 48, id);
    for (const [i, [id, a]] of taken.entries()) for (const [other, b] of taken.slice(i + 1)) assert.ok(over(a, b) < 0.12 * Math.min(area(a), area(b)), `${id} and ${other}: ${(over(a, b) / Math.min(area(a), area(b))).toFixed(2)}`);
});
