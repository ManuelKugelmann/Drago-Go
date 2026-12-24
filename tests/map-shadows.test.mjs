// What lies around the houses of the 3D map: the shadow they throw, the seam at their foot, a strip of paving or grass.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { groundOf } from '../src/map/three/ground.js';
import { LIGHT } from '../src/map/three/light.js';
import { signedArea, widened } from '../src/map/three/rings.js';
import { shadowsOf } from '../src/map/three/shadows.js';

const SQUARE = [[0, 0], [10, 0], [10, 10], [0, 10]];
const near = (a, b, why) => assert.ok(Math.hypot(a[0] - b[0], a[1] - b[1]) < 1e-6, `${why ?? ''} ${a} is not ${b}`);

test('an outline moved outwards keeps its corners, wall by wall', () => {
    widened(SQUARE, 1).forEach((p, i) => near(p, [[-1, -1], [11, -1], [11, 11], [-1, 11]][i]));
    widened(SQUARE, -1).forEach((p, i) => near(p, [[1, 1], [9, 1], [9, 9], [1, 9]][i], 'inwards'));
    widened(SQUARE, [2, 0, 1, 0]).forEach((p, i) => near(p, [[0, -2], [10, -2], [10, 11], [0, 11]][i], 'each wall by its own'));
    const angle = [[0, 0], [20, 0], [20, 8], [8, 8], [8, 20], [0, 20]], wide = widened(angle, 1);
    near(wide[3], [9, 9], 'the corner in the angle');
    assert.ok(signedArea(wide) > signedArea(angle));
    // a needle does not shoot out, a corner on a straight wall is none
    const needle = [[0, 0], [40, 1], [0, 2]];
    widened(needle, 1).forEach(([x, y], i) => assert.ok(Math.hypot(x - needle[i][0], y - needle[i][1]) < 2.01));
    near(widened([[0, 0], [5, 0], [10, 0], [10, 10], [0, 10]], 1)[1], [5, -1]);
    assert.deepEqual(widened(SQUARE, 0).map((p) => p.map(Math.round)), SQUARE);
});

test('a house throws its shadow away from the light, the longer the higher; the sunny side has a seam', () => {
    const spread = (height, base = 0) => { const { points } = shadowsOf([{ rings: [SQUARE], height, base }]), xs = [...points].filter((_, i) => i % 2 === 0), ys = [...points].filter((_, i) => i % 2); return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; };
    const low = spread(5), high = spread(15);
    assert.ok(LIGHT[0] < 0 && LIGHT[1] < 0, 'it comes from the south-west');
    assert.ok(low[2] > 12 && low[3] > 12 && high[2] > low[2] + 3 && high[3] > low[3] + 3);
    assert.ok(low[0] > -3.5 && low[1] > -3.5 && low[0] < -1 && low[1] < -1, 'only the seam lies towards the light');
    assert.ok(spread(15, 10)[0] >= 0, 'what stands on another part has no foot');
    const { points, darks, indices } = shadowsOf([{ rings: [SQUARE], height: 8, base: 0 }, { rings: [SQUARE.map(([x, y]) => [-x - 5, y])], height: 8, base: 0 }]);
    assert.equal(points.length, darks.length * 2);
    assert.ok(points.every(Number.isFinite) && indices.every((i) => i < darks.length));
    // seams come last: what is drawn first at a point stays
    const light = [...darks].findIndex((dark) => dark === 0);
    assert.ok([...darks].slice(light).every((dark) => dark <= 240) && [...darks].slice(0, light - 1).every((dark) => dark >= 150));
    assert.equal(shadowsOf([]).indices.length, 0);
});

test('every house stands on a strip of paving, gravel, earth or grass; a shed and an upper part do not', () => {
    const house = (ring, props = {}) => ({ layer: 'building', kind: 'area', class: undefined, props, parts: [[ring]], box: [0, 0, 99, 99] });
    const strip = (...things) => { const { positions } = groundOf(things); return [...positions].filter((_, i) => i % 3 === 0); };
    const xs = strip(house(SQUARE));
    assert.ok(Math.min(...xs) < -1 && Math.min(...xs) > -2 && Math.max(...xs) > 11);
    assert.equal(strip(house([[0, 0], [3, 0], [3, 3], [0, 3]])).length, 0, 'a shed');
    assert.equal(strip(house(SQUARE, { render_min_height: 6 })).length, 0);
    assert.equal(strip(house(SQUARE, { hide_3d: true })).length, 0);
});
