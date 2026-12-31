import { test } from 'node:test';
import assert from 'node:assert/strict';
import { country } from '../src/games/treasure/country.js';
import { shore } from '../src/games/treasure/shore.js';

test('the island keeps inside its sea and leaves the crossings on the sand', () => {
    for (const [width, height] of [[176, 146], [236, 326], [326, 326], [380, 380]]) {
        const values = shore(width, height).match(/-?[\d.]+/g).map(Number);
        assert.ok(values.every(Number.isFinite));
        const points = values.flatMap((x, i) => (i % 2 ? [] : [[x, values[i + 1]]]));
        assert.ok(points.every(([x, y]) => Math.min(x, width - x) + Math.min(y, height - y) < 2 * 28 - 4 || Math.min(x, width - x) < 24 || Math.min(y, height - y) < 24), 'the crossings in the corners (28 px from both edges) are on land');
        for (const [x, y] of points) {
            assert.ok(x >= 13 && x <= width - 13 && y >= 13 && y <= height - 13, 'in the sea');
            assert.ok(x <= 22 || x >= width - 22 || y <= 22 || y >= height - 22 || Math.min(x, width - x) + Math.min(y, height - y) < 60, 'near the edge');
        }
    }
    assert.equal(shore(300, 200), shore(300, 200));
});

const MAPS = [[5, 5, 58], [5, 5, 40], [4, 4, 58], [6, 6, 34], [9, 7, 34], [7, 7, 30]], pad = 28;
const mapOf = (columns, rows, pitch, free) => country(columns * pitch + 2 * pad, rows * pitch + 2 * pad, { pad, pitch, columns, rows, free });
/** px from a place to the nearest crossing. */
const fromCrossing = (x, y, pitch) => { const off = (value) => { const part = (((value - pad) % pitch) + pitch) % pitch; return Math.min(part, pitch - part); }; return Math.hypot(off(x), off(y)); };

test('what is drawn keeps to the squares between the crossings, and to those that are free', () => {
    for (const [columns, rows, pitch] of MAPS) {
        const { things, trees, river } = mapOf(columns, rows, pitch, (column, row) => row !== 2 && column !== 1), squareOf = (x, y) => [(x - pad) / pitch - 0.5, (y - pad) / pitch - 0.5];
        assert.ok(things.length > 2 && trees.length > 3);
        for (const { x, y, size } of things) {
            const [column, row] = squareOf(x, y);
            assert.ok(Number.isInteger(Math.round(column * 1e6) / 1e6) && Math.round(row) !== 2 && Math.round(column) !== 1);
            assert.ok(18 * size <= pitch / 2 - 4, 'clear of the crossings');
        }
        for (const { x, y } of [...trees, ...(river ?? []).slice(1, -1).map(([a, b]) => ({ x: a, y: b }))]) { const [column, row] = squareOf(x, y).map(Math.round); assert.ok(row !== 2 && column !== 1); }
    }
    assert.deepEqual(mapOf(9, 9, 20).things, [], 'no room for them');
});

test('trees and the river stay away from the crossings; the river comes from the mountains and reaches the sea', () => {
    for (const [columns, rows, pitch] of MAPS) {
        const { things, trees, river } = mapOf(columns, rows, pitch), width = columns * pitch + 2 * pad, height = rows * pitch + 2 * pad;
        assert.ok(trees.length > 5 && things.some(({ kind }) => kind === 'peaks') && things.some(({ kind }) => kind === 'dunes' || kind === 'grass'));
        for (const { x, y } of trees) assert.ok(fromCrossing(x, y, pitch) > 0.3 * pitch);
        for (const [x, y] of river.slice(0, -1)) assert.ok(fromCrossing(x, y, pitch) > 0.45 * pitch, `${columns}x${rows}`);
        const [x, y] = river.at(-1), peaks = things.filter(({ kind }) => kind === 'peaks');
        assert.ok(x === 0 || y === 0 || x === width || y === height);
        assert.ok(peaks.some((peak) => Math.hypot(peak.x - river[0][0], peak.y - river[0][1]) < 0.51 * pitch));
    }
    assert.deepEqual(mapOf(6, 6, 40), mapOf(6, 6, 40));
});
