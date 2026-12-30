import assert from 'node:assert/strict';
import { test } from 'node:test';
import { liftTowers } from '../src/map/three/churches.js';

const lifted = (...houses) => { liftTowers(houses); return houses.map(({ base = 0, height }) => [Math.round(base), Math.round(height)]); };
const hall = { church: [5, 5], top: 'nave', height: 12 };

test('a church tower stands well above its hall, what is as low as the hall stays', () => {
    assert.deepEqual(lifted({ ...hall }, { church: [5, 5], top: 'spire', height: 22 }, { church: [5, 5], height: 9 }), [[0, 12], [0, 30], [0, 9]]);
    assert.deepEqual(lifted({ ...hall }, { church: [5, 5], height: 20 }, { church: [5, 5], base: 20, top: 'dome', height: 25 }), [[0, 12], [0, 26], [26, 35]], 'a tower in two parts stays in one piece');
});

test('high towers do not grow without end, and nothing else on the map grows', () => {
    assert.deepEqual(lifted({ ...hall }, { church: [5, 5], top: 'spire', height: 32 }, { church: [5, 5], top: 'spire', height: 70 }), [[0, 12], [0, 40], [0, 70]]);
    assert.deepEqual(lifted({ ...hall }, { church: [5, 5], top: 'spire', guessed: true, base: 10, height: 17 }), [[0, 12], [10, 17]], 'the turret on a ridge');
    assert.deepEqual(lifted({ ...hall }, { height: 30 }, { church: [90, 5], top: 'spire', height: 30 }), [[0, 12], [0, 30], [0, 30]], 'a block of flats, the tower of another church');
});
