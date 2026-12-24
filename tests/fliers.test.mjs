// Butterflies, fireflies and birds of the map: always some around the child, always the same ones at the same place, and nobody pops up.
import test from 'node:test';
import assert from 'node:assert/strict';
import { BUTTERFLIES, FIREFLIES, FLIERS_M, FLOCK, MOST, flockAt, homesAround, whoFlies } from '../src/map/three/fliers.js';
import { WEATHERS } from '../src/map/weather.js';

const listed = (homes) => Array.from({ length: homes.length / 4 }, (_, i) => homes.slice(i * 4, i * 4 + 4));

test('some live around every place, never more than there is room for', () => {
    for (const kind of [BUTTERFLIES, FIREFLIES]) for (let i = 0; i < 200; i++) {
        const x = Math.sin(i * 3.1) * 9000, y = Math.cos(i * 1.7) * 9000, homes = listed(homesAround(x, y, kind)), near = homes.filter(([a, b]) => Math.hypot(a - x, b - y) < FLIERS_M[0]);
        assert.ok(near.length >= 3 && homes.length < MOST, `${near.length} near, ${homes.length} in all`);
        for (const [, , high, own] of homes) assert.ok(high >= kind.high[0] && high <= kind.high[1] && own >= 0 && own < 1);
    }
});

test('while the child walks on inside a square, nobody it could see is missing', () => {
    for (const kind of [BUTTERFLIES, FIREFLIES]) for (let i = 0; i < 40; i++) {
        const col = i * 7 - 90, row = 31 - i * 3, corner = homesAround(col * kind.side + 0.1, row * kind.side + 0.1, kind).join(' ');
        const x = (col + 0.99) * kind.side, y = (row + 0.99) * kind.side;
        for (const one of listed(homesAround(x, y, kind)).filter(([a, b]) => Math.hypot(a - x, b - y) < FLIERS_M[1])) assert.ok(corner.includes(one.join(' ')));
    }
});

test('a flock comes, passes the child and is gone before the next one', () => {
    let nearest = Infinity, seen = 0;
    for (let t = 0; t < FLOCK.every * 20; t += 0.25) {
        const flock = flockAt(t);
        if (!flock) continue;
        seen++;
        nearest = Math.min(nearest, Math.hypot(flock.x, flock.y));
        assert.ok(flock.birds >= 3 && flock.birds <= FLOCK.birds);
    }
    assert.ok(nearest < 20 && seen > 20 * 60);
    for (let n = 1; n < 30; n++) assert.equal(flockAt(n * FLOCK.every - 0.01), null);
    assert.ok(Math.hypot(flockAt(FLOCK.every).x, flockAt(FLOCK.every).y) >= FLOCK.from - 1, 'it comes from far away');
});

test('butterflies by day, fireflies in the dark, nobody in rain, snow or fog', () => {
    assert.deepEqual(whoFlies('day', WEATHERS.fair), { butterflies: 1, fireflies: 0, birds: 1 });
    assert.deepEqual(whoFlies('night', WEATHERS.fair), { butterflies: 0, fireflies: 1, birds: 0 });
    assert.equal(whoFlies('dusk', WEATHERS.fair).fireflies, 1);
    for (const name of ['rain', 'snow', 'fog', 'white']) assert.ok(Object.values(whoFlies('day', WEATHERS[name])).every((much) => much === 0), name);
});
