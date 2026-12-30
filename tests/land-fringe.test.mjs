// The blades of grass and the roots round a lump in the endless land (src/land/fringe.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import { strandsRound } from '../src/land/fringe.js';
import { createClods, maskOf, outlinesOf } from '../src/land/clods.js';

const SEED = 11, CELL = 48, LUMP = [[2, 2], [3, 2], [4, 2], [3, 3]], BOX = { left: 0, right: 7, top: 0, bottom: 6 };
const [{ points: places }] = outlinesOf(createClods(SEED).shapeOf, BOX, maskOf(BOX, (x, y) => LUMP.some(([u, v]) => u === x && v === y)));
const onScreen = (points) => points.map((point) => point.map((part) => part * CELL)), corners = onScreen(places);
const middle = ([ax, ay], [bx, by]) => [(ax + bx) / 2, (ay + by) / 2];
const drawn = corners.flatMap((corner, n) => { // rounded through the middles of the edges, as paint.js does it
    const from = middle(corners.at(n - 1), corner), to = middle(corner, corners[(n + 1) % corners.length]);
    return Array.from({ length: 12 }, (_, k) => [0, 1].map((i) => (1 - k / 12) ** 2 * from[i] + 2 * (1 - k / 12) * (k / 12) * corner[i] + (k / 12) ** 2 * to[i]));
});
const inside = ([px, py]) => drawn.reduce((odd, [ax, ay], n) => { const [bx, by] = drawn[(n + 1) % drawn.length]; return (ay > py) !== (by > py) && px < ax + (bx - ax) * (py - ay) / (by - ay) ? !odd : odd; }, false);
const foot = ({ root: [a, b] }) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const MANNERS = ['grass', 'roots'];
const sorted = (blades) => blades.map((blade) => JSON.stringify(blade)).sort();

test('blades of grass stand close together, roots far apart; all begin in the lump, most end outside of it', () => {
    const [blades, roots] = MANNERS.map((manner) => strandsRound(manner, corners, places, SEED)), round = corners.reduce((sum, [x, y], n) => sum + Math.hypot(corners[(n + 1) % corners.length][0] - x, corners[(n + 1) % corners.length][1] - y), 0);
    assert.ok(blades.length > round / 8 && blades.length < round / 3 && roots.length < blades.length / 3, `${blades.length} blades, ${roots.length} roots on ${Math.round(round)} px`);
    for (const strands of [blades, roots]) {
        assert.ok(strands.every((strand) => inside(foot(strand))), 'one floats');
        assert.ok(strands.filter(({ tip }) => !inside(tip)).length > strands.length * 0.7, 'the lump keeps its cut edge');
        assert.ok(strands.every(({ tone }) => tone >= 0 && tone < 1));
    }
});

test('they are the same ones wherever the outline begins, and wherever the land lies in the window', () => {
    const turned = (list) => [...list.slice(3), ...list.slice(0, 3)], blades = strandsRound('grass', corners, places, SEED);
    assert.deepEqual(sorted(strandsRound('grass', turned(corners), turned(places), SEED)), sorted(blades));
    const moved = strandsRound('grass', corners.map(([x, y]) => [x + 96, y - 32]), places, SEED);
    moved.forEach(({ tip }, n) => assert.ok(Math.hypot(tip[0] - 96 - blades[n].tip[0], tip[1] + 32 - blades[n].tip[1]) < 1e-6));
    assert.notDeepEqual(sorted(strandsRound('grass', corners, places, SEED + 1)), sorted(blades));
});
