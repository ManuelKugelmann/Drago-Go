import { test } from 'node:test';
import assert from 'node:assert/strict';
import { country, shore } from '../src/games/treasure/island.js';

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

test('hills and dunes keep to the squares between the crossings, and to those that are free', () => {
    for (const [columns, rows, pitch] of [[5, 5, 58], [5, 5, 40], [9, 7, 34]]) {
        const pad = 28, squares = { pad, pitch, columns, rows, free: (column, row) => row !== 2 && column !== 1 };
        const { things, meadows } = country(columns * pitch + 2 * pad, rows * pitch + 2 * pad, squares);
        assert.ok(things.length > 3 && meadows.length);
        for (const { x, y, size } of things) {
            const column = (x - pad) / pitch - 0.5, row = (y - pad) / pitch - 0.5;
            assert.ok(Number.isInteger(Math.round(column * 1e6) / 1e6) && Math.round(row) !== 2 && Math.round(column) !== 1);
            assert.ok(18 * size <= pitch / 2 - 6, 'clear of the crossings');
        }
    }
    assert.deepEqual(country(380, 380, { pad: 28, pitch: 20, columns: 9, rows: 9 }).things, [], 'no room for them');
});
