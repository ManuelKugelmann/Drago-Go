import assert from 'node:assert/strict';
import { test } from 'node:test';
import { GRASS } from '../src/data/schoolway.js';
import { tuftsOfRow } from '../src/farm/turf.js';
import { driftAt } from '../src/scene3d/drifts.js';

test('light and shade lie over the meadow in soft patches that do not come again', () => {
    const { drift } = GRASS;
    const row = (from) => Array.from({ length: 200 }, (_, i) => driftAt(from + i * 0.1, 1.3, drift));
    const here = row(-10), [least, most] = [Math.min, Math.max].map((end) => end(...here.map(([red]) => red)));
    for (const one of here) one.forEach((value, i) => assert.ok(value >= Math.min(drift.lit[i], drift.dark[i], 1) - 1e-9 && value <= Math.max(drift.lit[i], drift.dark[i], 1) + 1e-9));
    assert.ok(most - least > 0.6 * (drift.lit[0] - drift.dark[0]), 'light as well as shade');
    here.slice(1).forEach(([red], i) => assert.ok(Math.abs(red - here[i][0]) < 0.16, 'no hard edge'));
    for (const far of [5.12, 10.24, 20]) assert.notDeepEqual(row(-10 + far), here);
});

test('the row of grass is thick everywhere, low ones stand before high ones', () => {
    const tufts = tuftsOfRow(), xs = tufts.map(({ x }) => x).toSorted((a, b) => a - b);
    assert.ok(xs.every((x, i) => !i || x - xs[i - 1] < 50) && xs[0] < 50 && xs.at(-1) > 960);
    assert.ok(tufts.every(({ tall, kind }, i) => tall <= 128 && tall > 40 && kind in [0, 1, 2] && (!i || tall <= tufts[i - 1].tall)));
});
