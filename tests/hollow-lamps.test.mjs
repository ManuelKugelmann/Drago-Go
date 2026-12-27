import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fireIn, lampsNear, lanternAt } from '../src/base/hollow/lamps.js';
import { HOLLOW } from '../src/data/hollow.js';

const windowAt = (x, y, half = 300) => ({ left: x - half, right: x + half, bottom: y - half, top: y + half });
const row = [-900, -500, -100, 300, 700].map((x) => ({ at: [x, 0, 0], color: [1, 1, 1], strength: 1, reach: 200 }));

test('lamps of the cavern: never more than a stage has, those in sight burn', () => {
    const lit = lampsNear(row, windowAt(-100, 0));
    assert.equal(lit.length, 3);
    assert.equal(lit[0].at[0], -100);
    assert.equal(lit[0].strength, 1);
    assert.deepEqual(lampsNear([], windowAt(0, 0)), []);
});

test('lamps of the cavern: none goes on or out at once while one pans', () => {
    const strengths = (x) => { const lit = lampsNear(row, windowAt(x, 0)); return row.map(({ at }) => lit.find((one) => one.at[0] === at[0])?.strength ?? 0); };
    for (let x = -1200; x < 1000; x += 4) {
        const [now, next] = [strengths(x), strengths(x + 4)];
        for (const [i, much] of now.entries()) assert.ok(Math.abs(much - next[i]) < 0.12, `lamp ${i} jumps at ${x}: ${much} -> ${next[i]}`);
    }
});

test('lamps of the cavern: they stand before their wall and are strongest at night', () => {
    const [lantern] = HOLLOW.lanterns, night = lanternAt(lantern, 'night'), fire = fireIn(HOLLOW.doors['cave-fire'], '#ff8a3e', 'night');
    assert.ok(night.at[2] > lantern[2]);
    assert.ok(night.strength > lanternAt(lantern, 'dusk').strength && lanternAt(lantern, 'dusk').strength > lanternAt(lantern, 'day').strength);
    assert.ok(fire.color[0] > fire.color[1] && fire.color[1] > fire.color[2]);
    assert.ok(fire.at[1] > HOLLOW.doors['cave-fire'].at[1]);
});
