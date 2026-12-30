// What is built in the endless land, a piece for a cell (src/land/built/).
import test from 'node:test';
import assert from 'node:assert/strict';
import { boards } from '../src/land/built/board.js';
import { stone } from '../src/land/built/stone.js';
import { straw } from '../src/land/built/straw.js';
import { chance } from '../src/land/ground.js';

const SEED = 11, CELLS = Array.from({ length: 400 }, (_, n) => [n % 20 - 7, Math.floor(n / 20) - 9]);
const anyOf = (x, y) => (n) => chance(SEED, 401 + n, x, y), corners = [true, true, true, true], within = { right: true, below: true, sameLeft: true, sameRight: true, corners };
const area = (points) => points.reduce((sum, [x, y], n) => { const [nx, ny] = points[(n + 1) % points.length]; return sum + x * ny - nx * y; }, 0) / 2;
const layers = ({ tone, ...rest }) => Object.values(rest).flat(2);

test('every piece belongs to its cell: it fills most of it, reaches little into the next ones, and is the same every time', () => {
    for (const [x, y] of CELLS) {
        for (const [name, shapes] of Object.entries({ stone, boards, straw })) {
            const pieces = shapes(anyOf(x, y), within, SEED, x, y), full = pieces.reduce((sum, { body: [points] }) => sum + area(points), 0);
            assert.ok(full > 0.72 && full < 1.2, `${name} ${x},${y} fills ${full}`);
            assert.ok(pieces.flatMap(layers).every(([u, v]) => u > -0.35 && u < 1.35 && v > -0.35 && v < 1.35), `${name} ${x},${y} reaches too far`);
            assert.ok(pieces.every(({ tone }) => tone >= 0 && tone < 1));
            assert.deepEqual(shapes(anyOf(x, y), within, SEED, x, y), pieces);
        }
    }
});

test('no two stones are alike, and none reaches over the edge of its cell', () => {
    const seen = new Set();
    for (const [x, y] of CELLS) {
        const [{ body: [points] }] = stone(anyOf(x, y), within);
        assert.ok(points.every(([u, v]) => u > 0 && u < 1 && v > 0 && v < 1), `${x},${y}`);
        seen.add(JSON.stringify(points));
    }
    assert.equal(seen.size, CELLS.length);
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
