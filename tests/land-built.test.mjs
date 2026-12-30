// What is built in the endless land, a piece for a cell (src/land/built/).
import test from 'node:test';
import assert from 'node:assert/strict';
import { boards } from '../src/land/built/board.js';
import { masonry } from '../src/land/built/masonry.js';
import { straw } from '../src/land/built/straw.js';
import { chance } from '../src/land/ground.js';

const SEED = 11, CELLS = Array.from({ length: 400 }, (_, n) => [n % 20 - 7, Math.floor(n / 20) - 9]);
const anyOf = (x, y) => (n) => chance(SEED, 401 + n, x, y), corners = [true, true, true, true], within = { right: true, below: true, sameLeft: true, sameRight: true, corners };
const area = (points) => points.reduce((sum, [x, y], n) => { const [nx, ny] = points[(n + 1) % points.length]; return sum + x * ny - nx * y; }, 0) / 2;
const layers = ({ tone, ...rest }) => Object.values(rest).flat(2);

test('every piece belongs to its cell: it fills most of it, reaches little into the next ones, and is the same every time', () => {
    for (const [x, y] of CELLS) {
        for (const [name, shapes] of Object.entries({ masonry, boards, straw })) {
            const pieces = shapes(anyOf(x, y), within, SEED, x, y), full = pieces.reduce((sum, { body: [points] }) => sum + area(points), 0);
            assert.ok(full > 0.66 && full < 1.25, `${name} ${x},${y} fills ${full}`);
            assert.ok(pieces.flatMap(layers).every(([u, v]) => u > -0.35 && u < 1.65 && v > -0.35 && v < 1.35), `${name} ${x},${y} reaches too far`); // a stone runs on into the next cell
            assert.ok(pieces.every(({ tone }) => tone >= 0 && tone < 1));
            assert.deepEqual(shapes(anyOf(x, y), within, SEED, x, y), pieces);
        }
    }
});

test('a wall is one piece of masonry: its stones fill it without lying over one another, end where it ends, and no two are alike', () => {
    const wide = 5, high = 4, stones = [];
    for (let y = 0; y < high; y++) for (let x = 0; x < wide; x++) {
        const beside = { right: x < wide - 1, below: y < high - 1, sameLeft: x > 0, sameRight: x < wide - 1, corners };
        for (const { body: [points] } of masonry(anyOf(x, y), beside, SEED, x, y)) stones.push(points.map(([u, v]) => [x + u, y + v]));
    }
    const full = stones.reduce((sum, points) => sum + area(points), 0);
    assert.ok(full > 0.84 * wide * high && full < 0.98 * wide * high, `the stones fill ${full} of ${wide * high}`);
    assert.ok(stones.flat().every(([u, v]) => u > -0.01 && u < wide + 0.01 && v > -0.05 && v < high + 0.05));
    assert.ok(stones.length > 2.5 * wide * high && stones.every((points) => area(points) > 0.02), 'no splinters');
    const within = ([px, py], points) => points.reduce((odd, [x1, y1], n) => { const [x2, y2] = points[(n + 1) % points.length]; return (y1 > py) !== (y2 > py) && px < x1 + ((py - y1) / (y2 - y1)) * (x2 - x1) ? !odd : odd; }, false);
    const middle = (points) => [0, 1].map((k) => points.reduce((sum, point) => sum + point[k], 0) / points.length);
    for (const one of stones) assert.equal(stones.filter((other) => within(middle(one), other)).length, 1);
    assert.equal(new Set(stones.map((points) => { const [x, y] = points[0]; return JSON.stringify(points.map(([u, v]) => [(u - x).toFixed(4), (v - y).toFixed(4)])); })).size, stones.length);
    assert.ok(stones.filter((points) => { const us = points.map(([u]) => u); return Math.floor(Math.min(...us) + 0.02) !== Math.floor(Math.max(...us) - 0.02); }).length > wide * high / 2, 'they run on over the edges of the cells');
});

test('a board runs on without a gap, never over more than three cells, and has a nail at the edge of every cell', () => {
    for (let y = -4; y < 4; y++) {
        for (const half of [0, 1]) {
            let long = 0;
            for (let x = -12; x < 12; x++) {
                const { body: [points], marks } = boards(anyOf(x, y), within, SEED, x, y)[half], us = points.map(([u]) => u), next = boards(anyOf(x + 1, y), within, SEED, x + 1, y)[half].body[0].map(([u]) => u);
                assert.equal(Math.max(...us) === 1, Math.min(...next) === 0, 'an end meets a board that runs on');
                long = Math.min(...us) === 0 ? long + 1 : 1;
                assert.ok(long <= 3, `a board of ${long} cells`);
                assert.ok(marks.some((nail) => nail.every(([u]) => Math.abs(u) < 0.15)), `no nail at the left edge of ${x},${y}`);
            }
        }
    }
});

test('straw hangs over the row below and casts its shade only where something is there', () => {
    for (const [x, y] of CELLS) {
        const [{ body: [points], joint }] = straw(anyOf(x, y), within), [alone] = straw(anyOf(x, y), { ...within, below: false });
        assert.ok(Math.max(...points.map(([, v]) => v)) > 1.05);
        assert.equal(joint.length, 1);
        assert.equal(alone.joint.length, 0);
    }
});
