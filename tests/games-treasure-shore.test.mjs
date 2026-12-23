import { test } from 'node:test';
import assert from 'node:assert/strict';
import { shore } from '../src/games/treasure/island.js';

test('the island keeps inside its sea and leaves the crossings on the sand', () => {
    for (const [width, height] of [[176, 146], [236, 326], [326, 326], [380, 380]]) {
        const values = shore(width, height).match(/-?[\d.]+/g).map(Number);
        assert.ok(values.every(Number.isFinite));
        const points = values.flatMap((x, i) => (i % 2 ? [] : [[x, values[i + 1]]]));
        for (const [x, y] of points) {
            assert.ok(x >= 13 && x <= width - 13 && y >= 13 && y <= height - 13, 'in the sea');
            assert.ok(x <= 20 || x >= width - 20 || y <= 20 || y >= height - 20 || Math.min(x, width - x) + Math.min(y, height - y) < 60, 'near the edge');
        }
    }
    assert.equal(shore(300, 200), shore(300, 200));
});
