// The natural ground as clods (src/land/clods.js): shapes, the cell under a point, edges, outlines.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createClods, maskOf, outlinesOf as outlinesIn } from '../src/land/clods.js';

const outlinesOf = (shapeOf, box, has) => outlinesIn(shapeOf, box, maskOf(box, has)).map((ring) => ring.points);
import { chance } from '../src/land/ground.js';
import { CLODS } from '../src/data/land.js';

const SEEDS = [777, 1, 20261228], SIDE = 60; // cells along a side that are looked at, for every seed
const WAY = 0.35, NECK = 0.7; // cells: an edge between two cells above or beside one another is at least so long; one between two that meet at a corner at most
const area = (points) => points.reduce((sum, [x, y], n) => { const [nx, ny] = points[(n + 1) % points.length]; return sum + x * ny - nx * y; }, 0) / 2;
const long = ([[ax, ay], [bx, by]]) => Math.hypot(bx - ax, by - ay);
const inside = (points, [px, py]) => points.every(([ax, ay], n) => { const [bx, by] = points[(n + 1) % points.length]; return (bx - ax) * (py - ay) - (by - ay) * (px - ax) >= -1e-9; });

test('a clod is all that lies nearer to its point than to any other, and no two are alike', () => {
    for (const seed of SEEDS) {
        const clods = createClods(seed), seen = new Set();
        for (let y = -SIDE / 2; y < SIDE / 2; y++) {
            for (let x = -SIDE / 2; x < SIDE / 2; x++) {
                const { points, beside } = clods.shapeOf(x, y), [sx, sy] = clods.siteOf(x, y), label = `seed ${seed} cell ${x},${y}`;
                assert.ok(points.length >= 4 && points.length <= 8 && beside.length === points.length, `${label}: ${points.length} corners`);
                assert.ok(Math.hypot(sx - x - 0.5, sy - y - 0.5) <= CLODS.push + 1e-9, `${label}: its point is pushed too far`);
                assert.ok(area(points) > 0.5 && area(points) < 1.6, `${label}: its size is ${area(points)}`); // clockwise, where y counts downwards
                assert.ok(inside(points, [sx, sy]) && inside(points, [x + 0.5, y + 0.5]), `${label}: its point and the cell's middle lie in it`);
                for (let n = 0; n < 5; n++) { // points all around: the nearest of the 25 points nearby says whose they are
                    const at = [x - 0.7 + 2.4 * chance(seed, 900 + n, x, y), y - 0.7 + 2.4 * chance(seed, 950 + n, x, y)];
                    let nearest = null, least = Infinity;
                    for (let v = y - 2; v <= y + 2; v++) for (let u = x - 2; u <= x + 2; u++) { const [px, py] = clods.siteOf(u, v), far = Math.hypot(px - at[0], py - at[1]); if (far < least) { least = far; nearest = [u, v]; } }
                    assert.deepEqual(clods.cellAt(...at), nearest, `${label}: the cell under ${at}`);
                    assert.equal(inside(points, at), nearest[0] === x && nearest[1] === y, `${label}: ${at} and its clod`);
                }
                seen.add(points.map(([px, py]) => `${(px - x).toFixed(3)} ${(py - y).toFixed(3)}`).join());
            }
        }
        assert.equal(seen.size, SIDE * SIDE, 'two clods have the same shape');
    }
});

test('two cells above or beside one another share an edge wide enough for a dug way; at a corner two meet along a short one', () => {
    for (const seed of SEEDS) {
        const clods = createClods(seed);
        let necks = 0;
        for (let y = -SIDE / 2; y < SIDE / 2; y++) {
            for (let x = -SIDE / 2; x < SIDE / 2; x++) {
                for (const [dx, dy] of [[1, 0], [0, 1]]) {
                    const edge = clods.edgeBetween([x, y], [x + dx, y + dy]), back = clods.edgeBetween([x + dx, y + dy], [x, y]);
                    assert.ok(edge && long(edge) >= WAY, `seed ${seed}: ${x},${y} and ${x + dx},${y + dy} share ${edge && long(edge)}`);
                    assert.deepEqual(back, [edge[1], edge[0]], 'both clods have the very same edge, each its own way round');
                }
                const down = clods.edgeBetween([x, y], [x + 1, y + 1]), up = clods.edgeBetween([x + 1, y], [x, y + 1]);
                assert.ok(Boolean(down) !== Boolean(up), `seed ${seed}: at the corner under ${x},${y} exactly two cells meet`);
                assert.ok(long(down ?? up) <= NECK, `seed ${seed}: a neck of ${long(down ?? up)} at ${x},${y}`);
                necks += 1;
            }
        }
        assert.equal(clods.edgeBetween([0, 0], [2, 0]), null);
        assert.equal(necks, SIDE * SIDE);
    }
});

test('the line between two rows is drawn through the middles of the edges', () => {
    const clods = createClods(777);
    for (let x = -8; x < 8; x++) {
        const [from, to] = clods.edgeBetween([x, 2], [x, 3]), middle = (from[1] + to[1]) / 2; // the lower edge of the cell above
        assert.ok(Math.abs(clods.floorAt(x + 0.5, 3) - middle) < 1e-9);
        assert.ok(Math.abs(middle - 3) <= CLODS.push + 1e-9, `the floor lies ${middle - 3} from its line`);
        const between = clods.floorAt(x + 1, 3), [nextFrom, nextTo] = clods.edgeBetween([x + 1, 2], [x + 1, 3]);
        assert.ok(Math.abs(between - (middle + (nextFrom[1] + nextTo[1]) / 2) / 2) < 1e-9, 'half way between two middles it lies half way between them');
    }
});

test('the outline of cells of one kind goes round all of them once, and round every hole', () => {
    const clods = createClods(777), box = { left: -6, right: 6, top: -6, bottom: 6 };
    const total = (rings) => rings.reduce((sum, ring) => sum + area(ring), 0), sizeOf = (cells) => cells.reduce((sum, [x, y]) => sum + area(clods.shapeOf(x, y).points), 0);
    const one = outlinesOf(clods.shapeOf, box, (x, y) => x === 1 && y === 2);
    assert.deepEqual(one, [[...clods.shapeOf(1, 2).points.slice(1), clods.shapeOf(1, 2).points[0]]]);
    // a row of three: one ring, without the edges between them
    const row = [[0, 0], [1, 0], [2, 0]], ofRow = outlinesOf(clods.shapeOf, box, (x, y) => row.some(([u, v]) => u === x && v === y));
    assert.equal(ofRow.length, 1);
    assert.ok(Math.abs(total(ofRow) - sizeOf(row)) < 1e-9);
    const inner = clods.edgeBetween([0, 0], [1, 0]);
    assert.ok(!ofRow[0].some((point, n) => point === inner[0] && ofRow[0][(n + 1) % ofRow[0].length] === inner[1]), 'the edge between two of them is no outline');
    // a ring of eight round a hole: an outer ring clockwise and the hole the other way round
    const round = [-1, 0, 1].flatMap((dx) => [-1, 0, 1].map((dy) => [dx, dy])).filter(([dx, dy]) => dx || dy), ofRound = outlinesOf(clods.shapeOf, box, (x, y) => round.some(([u, v]) => u === x && v === y));
    assert.equal(ofRound.length, 2);
    assert.ok(Math.abs(total(ofRound) - sizeOf(round)) < 1e-9);
    assert.ok(Math.abs(Math.min(...ofRound.map(area)) + area(clods.shapeOf(0, 0).points)) < 1e-9, 'the hole is the clod in the middle');
    // everything in the box: one ring along its rim; what lies outside is never of the kind
    const all = outlinesOf(clods.shapeOf, box, () => true);
    assert.equal(all.length, 1);
    assert.ok(Math.abs(total(all) - 13 * 13) < 13 * 4 * CLODS.push);
    // two that meet at a corner only: every ring is closed, and together they are as large as the two
    for (const pair of [[[0, 0], [1, 1]], [[1, 0], [0, 1]], [[3, 3], [4, 4]], [[4, 3], [3, 4]]]) {
        const rings = outlinesOf(clods.shapeOf, box, (x, y) => pair.some(([u, v]) => u === x && v === y));
        assert.ok(rings.length === 1 || rings.length === 2);
        assert.ok(Math.abs(total(rings) - sizeOf(pair)) < 1e-9);
    }
});
