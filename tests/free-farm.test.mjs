import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crosses, standAt, wayRound } from '../src/care/around.js';
import { FIELD, FIRST, MOST, within } from '../src/care/plots.js';
import { plantsOf, rowsOf } from '../src/care/rows.js';
import { CROPS } from '../src/data/crops.js';

test('every crop stands in rows that are sums of the times tables', () => {
    for (const crop of Object.keys(CROPS)) for (let wide = 1; wide <= MOST.wide; wide++) for (let deep = 1; deep <= MOST.deep; deep++) {
        const plot = { x: 1, z: -2, wide, deep, turn: 30 }, { rows, each } = rowsOf(plot, crop), plants = plantsOf(plot, crop, 3);
        assert.ok(rows <= 10 && each <= 10, `${crop} ${each} x ${rows}`);
        assert.equal(plants.length, rows * each);
        for (const { x, z } of plants) assert.ok(within(plot, [x, z]), `${crop} stands in its bed`);
    }
});

test('the dragon goes round beds', () => {
    for (const one of FIRST) for (const other of FIRST) {
        if (one === other) continue;
        const from = standAt(FIRST, one, [0, 6]), to = standAt(FIRST, other, from), way = wayRound(FIRST, from, to);
        assert.deepEqual([way[0], way.at(-1)], [from, to]);
        for (let i = 1; i < way.length; i++) for (const plot of FIRST) assert.ok(!crosses(plot, way[i - 1], way[i]), `${one.id} to ${other.id} over ${plot.id}`);
    }
});

test('with a free view it goes straight, and where it stands nothing grows', () => {
    assert.equal(wayRound([], [0, 0], [3, 3]).length, 2);
    for (const one of FIRST) { const at = standAt(FIRST, one, [0, 6]); assert.ok(FIRST.every((plot) => !within(plot, at, 0.2)), one.id); assert.ok(Math.abs(at[0]) <= FIELD.wide / 2 + 1); }
});
