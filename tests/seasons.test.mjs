// The season on the real map (src/map/three/seasons.js): how much of each there is, and that its colours stay natural ones.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { seasonsAt } from '../src/data/hills.js';
import { BUSHES, LAWN, STRAW, SUMMER, TURNED, TWIGS, YOUNG, seasonMix } from '../src/map/three/seasons.js';
import { whoFlies } from '../src/map/three/fliers.js';
import { WEATHERS } from '../src/map/weather.js';

const on = (month, day) => seasonMix(seasonsAt(2026, month - 1, day));

test('in the middle of a season there is only that one', () => {
    assert.deepEqual(on(7, 15), SUMMER);
    assert.deepEqual(on(4, 15), [1, 0, 0, 0]);
    assert.deepEqual(on(10, 15), [0, 1, 0, 0]);
    assert.deepEqual(on(1, 15), [0, 0, 1, 1]);
});

test('one season goes over into the next, day by day, and the trees are bare from the middle of that on', () => {
    let last = on(11, 20);
    for (let day = 21; day <= 40; day++) {
        const now = day > 30 ? on(12, day - 30) : on(11, day);
        assert.ok(now[1] <= last[1] && now[2] >= last[2] && now[2] - last[2] < 0.1, `day ${day}`);
        assert.ok(Math.abs(now[1] + now[2] - 1) < 1e-9);
        assert.equal(now[3], now[2] >= 0.5 ? 1 : 0);
        last = now;
    }
    assert.deepEqual([on(2, 20)[3], on(3, 5)[3]], [1, 0]);
});

test('no colour is a loud one', () => {
    for (const color of [STRAW, TWIGS, YOUNG, ...TURNED]) {
        assert.ok(color.every((part) => part > 0.2 && part <= 0.95), String(color));
        assert.ok(Math.max(...color) - Math.min(...color) < 0.65, String(color));
    }
    for (const { much } of [LAWN.autumn, LAWN.winter, BUSHES]) assert.ok(much > 0 && much < 1);
});

test('butterflies and fireflies are gone in winter, birds are not', () => {
    assert.deepEqual(whoFlies('day', WEATHERS.fair, 1), { butterflies: 0, fireflies: 0, birds: 1 });
    assert.equal(whoFlies('dusk', WEATHERS.fair, 1).fireflies, 0);
});
