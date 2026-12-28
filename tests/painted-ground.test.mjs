import assert from 'node:assert/strict';
import { test } from 'node:test';
import { GRASS, SNOW } from '../src/data/schoolway.js';
import { caughtOn } from '../src/farm/dusted.js';
import { tuftsOfRow } from '../src/farm/turf.js';
import { evenOut } from '../src/kit/evened.js';
import { driftAt } from '../src/scene3d/drifts.js';

test('light and shade lie over the meadow in soft patches that do not come again', () => {
    for (const { drift } of [GRASS, SNOW]) {
        const row = (from) => Array.from({ length: 200 }, (_, i) => driftAt(from + i * 0.1, 1.3, drift));
        const here = row(-10), [least, most] = [Math.min, Math.max].map((end) => end(...here.map(([red]) => red)));
        for (const one of here) one.forEach((value, i) => assert.ok(value >= Math.min(drift.lit[i], drift.dark[i], 1) - 1e-9 && value <= Math.max(drift.lit[i], drift.dark[i], 1) + 1e-9));
        assert.ok(most - least > 0.6 * (drift.lit[0] - drift.dark[0]), 'light as well as shade');
        here.slice(1).forEach(([red], i) => assert.ok(Math.abs(red - here[i][0]) < 0.16, 'no hard edge'));
        for (const far of [5.12, 10.24, 20]) assert.notDeepEqual(row(-10 + far), here);
    }
});

test('snow has no yellow light on it', () => {
    for (let x = -12; x < 12; x += 0.37) for (let z = -10; z < 4; z += 0.7) { const [red, , blue] = driftAt(x, z, SNOW.drift); assert.ok(red <= blue + 0.012, `${x} ${z}`); }
});

test('a picture of ground loses its large patches and keeps its strokes and its colour', () => {
    const size = 64, points = new Uint8ClampedArray(size * size * 4), at = (x, y) => (y * size + x) * 4;
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) for (let c = 0; c < 4; c++) points[at(x, y) + c] = c === 3 ? 255 : 120 + 40 * Math.sin((x / size) * 2 * Math.PI) + (x % 2 ? 10 : -10);
    const half = (from) => { let sum = 0; for (let y = 0; y < size; y++) for (let x = from; x < from + size / 2; x++) sum += points[at(x, y)]; return sum / (size * size / 2); };
    const before = half(0) - half(size / 2), whole = half(0) + half(size / 2);
    evenOut(points, size, size, 8, 0.9);
    assert.ok(before > 45 && Math.abs(half(0) - half(size / 2)) < before * 0.2, `${half(0) - half(size / 2)}`);
    assert.ok(Math.abs(half(0) + half(size / 2) - whole) < 3);
    assert.ok(points[at(33, 9)] - points[at(32, 9)] > 14, 'its strokes');
    assert.equal(points[at(5, 5) + 3], 255);
});

test('snow catches on the clods that look up and not in the furrows', () => {
    assert.equal(caughtOn(40, 28, 24), 0);
    assert.ok(caughtOn(204, 164, 122) > 0.8 && caughtOn(255, 255, 255) < 0.9);
    assert.ok(caughtOn(120, 86, 63) > 0.1 && caughtOn(120, 86, 63) < 0.6);
});

test('the row of grass is thick everywhere, low ones stand before high ones', () => {
    const tufts = tuftsOfRow(), xs = tufts.map(({ x }) => x).toSorted((a, b) => a - b);
    assert.ok(xs.every((x, i) => !i || x - xs[i - 1] < 50) && xs[0] < 50 && xs.at(-1) > 960);
    assert.ok(tufts.every(({ tall, kind }, i) => tall <= 128 && tall > 40 && kind in [0, 1, 2] && (!i || tall <= tufts[i - 1].tall)));
});
