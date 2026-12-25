// A map whose squares nobody sees: every tile keeps its neighbours and room to stand on, and a tap finds the way back.
import test from 'node:test';
import assert from 'node:assert/strict';
import { bendOf, bentNet, seedOf } from '../src/space/bend.js';

const SIZE = { width: 16, height: 14 };
const cornersOf = (bend, x, y) => [[0, 0], [1, 0], [1, 1], [0, 1]].map(([a, b]) => bend.to(x + a, y + b));
const areaOf = (points) => points.reduce((sum, [ax, ay], n) => { const [bx, by] = points[(n + 1) % points.length]; return sum + ax * by - bx * ay; }, 0) / 2;

test('no tile is turned over or squeezed away, and none stays a square', () => {
    for (let seed = 1; seed < 25; seed++) {
        const bend = bendOf(SIZE, seed);
        let skew = 0;
        for (let y = 0; y < SIZE.height; y++) for (let x = 0; x < SIZE.width; x++) {
            const points = cornersOf(bend, x, y), area = areaOf(points);
            assert.ok(area > 0.28 && area < 2.2, `seed ${seed}: tile ${x}, ${y} has ${area.toFixed(2)} of its room`);
            points.forEach(([ax, ay], n) => { const [bx, by] = points[(n + 1) % 4], [cx, cy] = points[(n + 2) % 4]; assert.ok((bx - ax) * (cy - by) - (by - ay) * (cx - bx) > 0, `seed ${seed}: tile ${x}, ${y} has a dent`); });
            skew = Math.max(skew, Math.abs(points[1][1] - points[0][1]));
        }
        assert.ok(skew > 0.15, `seed ${seed} is as good as straight`);
    }
});

test('the way back leads to the same point', () => {
    for (let seed = 1; seed < 25; seed++) {
        const bend = bendOf(SIZE, seed);
        for (let y = -2; y < SIZE.height + 2; y += 0.7) for (let x = -2; x < SIZE.width + 2; x += 0.7) {
            const [backX, backY] = bend.from(...bend.to(x, y));
            assert.ok(Math.hypot(backX - x, backY - y) < 0.02, `seed ${seed}: ${x}, ${y} comes back as ${backX}, ${backY}`);
        }
    }
});

test('the same name bends the same way every time, another one differently; far outside nothing is bent', () => {
    const [one, again, other] = ['sea', 'sea', 'oasis'].map((name) => bendOf(SIZE, seedOf(name)));
    assert.deepEqual(one.to(4.3, 5.1), again.to(4.3, 5.1));
    assert.notDeepEqual(one.to(4.3, 5.1), other.to(4.3, 5.1));
    for (const [x, z] of [[-20, 3], [40, 40], [5, -12]]) assert.deepEqual(one.to(x, z).map((value) => Number(value.toFixed(6))), [x, z]);
});

test('a net keeps its heights, pictures and light', () => {
    const net = { positions: [1, 0.5, 2, 2, 0.5, 2, 1, 0.5, 3], uvs: [0, 0, 1, 0, 0, 1], colors: Array(12).fill(1) }, bend = bendOf(SIZE, 3), bent = bentNet(net, bend);
    assert.equal(bent.uvs, net.uvs);
    assert.deepEqual([1, 4, 7].map((n) => bent.positions[n]), [0.5, 0.5, 0.5]);
    assert.deepEqual([bent.positions[0], bent.positions[2]], bend.to(1, 2));
});
