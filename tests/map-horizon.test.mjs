// The hills in the distance of the 3D map. Made-up land.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { tileAt } from '../src/map/geo.js';
import { LOOKS, RIDGE_ZOOM, RIM_M, ROWS, WAYS, footOf, ridgesAround, skyline, taller } from '../src/map/three/horizon.js';
import { HEIGHT_PX, createHeights } from '../src/map/three/relief.js';
import { createFrame } from '../src/map/tiles/frame.js';

const DEGREE = Math.PI / 180, SOUTH = LOOKS / 2, FAR = ROWS.length - 1;
const flat = () => 500;
/** A wall of mountains 60 km to the south. */
const alps = (x, y) => (y < -58_000 && y > -62_000 ? 2700 : 500);

test('horizon: over flat land every row lies a little below the eye, the nearer the lower', () => {
    const { angles } = skyline(flat, 0, 0);
    for (let row = 0; row < ROWS.length; row++) {
        assert.ok(angles[row * LOOKS] < 0 && angles[row * LOOKS] > -3 * DEGREE, `row ${row}: ${angles[row * LOOKS]}`);
        for (let look = 1; look < LOOKS; look++) assert.equal(angles[row * LOOKS + look], angles[row * LOOKS]);
    }
    for (let row = 1; row < 4; row++) assert.ok(angles[row * LOOKS] > angles[(row - 1) * LOOKS]);
});

test('horizon: mountains stand where they are, in the row of their distance, and sink behind the curve of the earth', () => {
    const { angles, tops } = skyline(alps, 0, 0), seen = angles[FAR * LOOKS + SOUTH];
    assert.ok(seen > 1.4 * DEGREE && seen < Math.atan((2700 - 615) / 58_000), `${seen / DEGREE} degrees`);
    assert.equal(tops[FAR * LOOKS + SOUTH], 2700);
    assert.ok(angles[FAR * LOOKS] < 0, 'nothing in the north');
    assert.ok(angles[2 * LOOKS + SOUTH] < 0, 'nothing in the nearer rows');
    // from half way there they are taller, and in the row before
    assert.ok(skyline(alps, 0, -30_000).angles[3 * LOOKS + SOUTH] > seen * 1.8);
});

test('horizon: low mountains are painted taller, tall ones do not fill the sky, none changes places with another', () => {
    assert.equal(taller(-0.02), -0.02);
    assert.ok(taller(1 * DEGREE) > 2 * DEGREE && taller(1 * DEGREE) < 2.5 * DEGREE);
    assert.ok(taller(40 * DEGREE) < 13.01 * DEGREE);
    for (let a = -2; a < 30; a += 0.25) assert.ok(taller((a + 0.25) * DEGREE) > taller(a * DEGREE));
});

test('horizon: the edge of a row closes around the child, stands over its foot, and has crowns only where woods can be told', () => {
    const { heights, tops, rims, sea } = ridgesAround(flat, 0, 0);
    assert.equal(sea, 500);
    assert.ok(rims.length === WAYS && rims.every((rim) => rim === 0));
    // a slope that climbs to the east: there the mist lies higher
    const slope = ridgesAround((x) => 500 + x * 0.1, 0, 0).rims;
    assert.ok(Math.abs(slope[WAYS / 4] - RIM_M * 0.1) < 0.01 && Math.abs(slope[(WAYS / 4) * 3] + RIM_M * 0.1) < 0.01);
    // a hill in the middle of the built land hides more than its rim does
    const hill = ridgesAround(flat, 0, 0, (x, y) => (Math.hypot(x - 600, y) < 60 ? 80 : 0)).rims;
    assert.ok(hill[WAYS / 4] > 40 && hill[WAYS / 4] < 80 && Math.abs(hill[(WAYS / 4) * 3]) < 0.01, String(hill[WAYS / 4]));
    assert.equal(heights.length, ROWS.length * WAYS);
    assert.equal(tops.length, heights.length);
    ROWS.forEach((row, i) => {
        const own = heights.subarray(i * WAYS, (i + 1) * WAYS), low = Math.min(...own), high = Math.max(...own);
        assert.ok(own.every(Number.isFinite) && low > footOf(row));
        if (i < 3) assert.ok(high > low, `row ${i} is a ruler`);
        else assert.equal(high, low);
        // no step where the circle closes: no larger than those between its neighbours
        let most = 0;
        for (let way = 1; way < WAYS; way++) most = Math.max(most, Math.abs(own[way] - own[way - 1]));
        assert.ok(Math.abs(own[0] - own[WAYS - 1]) <= most);
    });
});

test('heights: coarse tiles say how high a place is, and nothing before the tile with the anchor is there', () => {
    const frame = createFrame({ lat: 48, lon: 11 }), at = tileAt(48, 11, RIDGE_ZOOM), own = { x: Math.floor(at.x), y: Math.floor(at.y) };
    const coarse = createHeights(frame, RIDGE_ZOOM), of = (height) => new Float32Array(HEIGHT_PX ** 2).fill(height);
    coarse.add({ x: own.x + 1, y: own.y }, of(900));
    assert.equal(coarse.over(0, 0), null);
    coarse.add(own, of(510));
    assert.equal(coarse.over(0, 0), 510);
    const { left, size } = frame.ofTile(own.x + 1, own.y, RIDGE_ZOOM);
    assert.equal(coarse.over(left + size / 2, 0), 900);
    // back again: the last tile looked at is not taken for the one that is asked for
    assert.equal(coarse.over(0, 0), 510);
    coarse.drop({ x: own.x + 1, y: own.y });
    assert.equal(coarse.over(left + size / 2, 0), 510);
});
