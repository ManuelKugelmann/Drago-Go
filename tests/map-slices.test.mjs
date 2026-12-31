import test from 'node:test';
import assert from 'node:assert/strict';
import { CORNERS_A_WAY, RINGS, WAYS, countryCorners } from '../src/map/three/country.js';
import { cornersOf, createBoxes, holds, isUnder, mayBeSeen, runOf, sliceOf } from '../src/map/three/slices.js';

test('slices: clockwise from the north, every place lies inside the box of its own slice', () => {
    assert.deepEqual([[1, 9], [9, 1], [9, -1], [-1, 9]].map(([x, y]) => sliceOf(x, y, 8)), [0, 1, 2, 7]);
    const size = { from: 300, to: 5000, low: -40, high: 200 };
    for (let i = 0; i < 720; i++) {
        const turn = (i / 720) * 2 * Math.PI, away = 300 + ((i * 37) % 4700), [x, y] = [Math.sin(turn) * away, Math.cos(turn) * away], slice = sliceOf(x, y, 24), corners = cornersOf(slice, 24, size);
        // no straight edge through the place has the whole box on its other side
        for (let k = 0; k < 16; k++) {
            const a = (k / 16) * 2 * Math.PI, normal = { x: Math.cos(a), y: Math.sin(a), z: 0 }, plane = { normal, constant: -(normal.x * x + normal.y * y) + 1e-6 };
            assert.ok(mayBeSeen(corners, [plane], 0, 0, 0));
        }
    }
});

test('slices: what lies behind the edge of the picture is left out, also when the middle lies elsewhere', () => {
    const east = [{ normal: { x: 1, y: 0, z: 0 }, constant: -100 }], boxes = Array.from({ length: 8 }, (_, i) => cornersOf(i, 8, { from: 200, to: 900, low: 0, high: 30 }));
    assert.deepEqual(boxes.map((corners) => mayBeSeen(corners, east, 0, 0, 0)), [true, true, true, true, false, false, false, false]);
    assert.ok(boxes.every((corners) => !mayBeSeen(corners, east, -2000, 0, 0)) && boxes.every((corners) => mayBeSeen(corners, east, 2000, 0, 0)));
});

test('boxes around things: what is seen is in one of them, from far above the land behind the eye is left out', () => {
    const boxes = createBoxes(8, { spare: 30 });
    for (let i = 0; i < 400; i++) { const turn = i * 2.4, away = 230 + i * 12; boxes.add(Math.sin(turn) * away, Math.cos(turn) * away, 0, 12); }
    const slices = boxes.done(), at = [0, -180, 200], down = 0.75, half = 0.4;
    // an eye south of the middle that looks north and down: the edges above and below, left and right
    const edge = (x, y, z) => ({ normal: { x, y, z }, constant: -(x * at[0] + y * at[1] + z * at[2]) }), rise = (angle) => [Math.cos(angle), Math.sin(angle)];
    const [cu, su] = rise(-down + half - Math.PI / 2), [cd, sd] = rise(-down - half + Math.PI / 2), planes = [edge(0, cu, su), edge(0, cd, sd), edge(1, 0.25, -0.2), edge(-1, 0.25, -0.2), edge(0, Math.cos(down), -Math.sin(down))];
    const seen = slices.map((list) => list.some((corners) => mayBeSeen(corners, planes, 0, 0, 0)));
    assert.ok(seen[0] && seen[7] && !seen[3] && !seen[4], String(seen));
    for (let i = 0; i < 400; i++) {
        const turn = i * 2.4, away = 230 + i * 12, [x, y] = [Math.sin(turn) * away, Math.cos(turn) * away];
        if (planes.every(({ normal, constant }) => normal.x * x + normal.y * y + normal.z * 6 + constant >= 0)) assert.ok(seen[sliceOf(x, y, 8)]);
    }
});

test('what is near the eye on all sides lies under the built land', () => {
    const box = cornersOf(0, 8, { from: 80, to: 400, low: 0, high: 10 });
    assert.ok(isUnder(box, 0, 100, 500) && !isUnder(box, 0, -300, 500), 'seen from the other side it reaches out');
});

test('the run of slices that are seen: the shortest one, also over the north', () => {
    const seen = (...list) => Array.from({ length: 8 }, (_, i) => list.includes(i));
    assert.deepEqual(runOf(seen(2, 3, 4)), [2, 3]);
    assert.deepEqual(runOf(seen(7, 0, 1)), [7, 3]);
    assert.deepEqual(runOf(seen(1, 3)), [1, 3]);
    assert.deepEqual(runOf(seen()), [0, 0]);
    assert.equal(runOf(seen(0, 1, 2, 3, 4, 5, 6, 7))[1], 8);
    assert.ok(holds([6, 4], [7, 2], 8) && holds([6, 4], [0, 2], 8) && !holds([6, 4], [1, 2], 8) && holds([3, 1], [0, 0], 8) && holds([3, 8], [1, 8], 8));
});

test('the country has the same triangles in parts as as a whole, the farthest first', () => {
    const whole = countryCorners(), part = countryCorners(WAYS - 10, 20);
    assert.ok(whole.length === WAYS * CORNERS_A_WAY && part.length === 20 * CORNERS_A_WAY);
    const threes = (list) => new Set(Array.from({ length: list.length / 3 }, (_, i) => list.slice(i * 3, i * 3 + 3).join()));
    const all = threes(whole);
    assert.ok([...threes(part)].every((one) => all.has(one)));
    const ringOf = (corner) => Math.floor(corner / WAYS);
    for (let i = 6; i < part.length; i += 6) assert.ok(ringOf(part[i]) >= ringOf(part[i - 6]));
    assert.equal(ringOf(part.at(-2)), RINGS.length - 1);
});
