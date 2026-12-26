// The leaves and the pollen in the meadow of the first questions: before the trees and above the ground, and a phone held upright sees them, too.
import test from 'node:test';
import assert from 'node:assert/strict';
import { CELLS, momentOf } from '../src/ambient/timing.js';
import { hill, seenAt } from '../src/scene3d/ground.js';
import { AIR, BY_NIGHT, EYE, HILL, MOVING, PLANTS, TALL } from '../src/data/schoolway.js';

const height = hill(HILL);
const planeOf = ([x, y]) => [AIR.left + x * (AIR.right - AIR.left), AIR.top - y * (AIR.top - AIR.bottom)];
const worldOf = (at, away) => [...planeOf(at), 0].map((one, i) => EYE[i] + ((one - EYE[i]) * away) / EYE[2]);

test('leaves fall before the trees and never go into the ground', () => {
    for (const line of MOVING.filter(({ kind }) => kind === 'leaf')) {
        assert.ok(PLANTS.filter(({ art }) => art.startsWith('sprites/tree')).every(({ z }) => EYE[2] - z > line.away), 'before every tree');
        for (let time = 0; time < 120; time += 0.15) {
            const moment = momentOf(line, time);
            if (!moment || moment.show < 0.1) continue;
            const [x, y, z] = worldOf(moment.at, line.away);
            assert.ok(y > height(x, z), `${time.toFixed(1)}: ${(y - height(x, z)).toFixed(2)} above the ground`);
        }
    }
});

test('pollen floats before the slope', () => {
    for (const line of MOVING.filter(({ kind }) => kind === 'dust')) for (const at of line.at) assert.ok(seenAt(height, { eye: EYE, window: AIR }, ...at), String(at));
});

test('an upright phone sees leaves and pollen', () => {
    const half = ((TALL.high.top - TALL.high.bottom) * (360 / 800)) / 2, seen = MOVING.filter((line) => line.at.some((at) => Math.abs(planeOf(at)[0]) < half)).map(({ kind }) => kind);
    assert.ok([...MOVING, ...BY_NIGHT].every(({ kind }) => kind in CELLS));
    assert.ok(BY_NIGHT.some(({ kind }) => kind === 'firefly') && !BY_NIGHT.some(({ kind }) => kind === 'dust'));
    assert.deepEqual(seen, ['leaf', 'dust']);
});
