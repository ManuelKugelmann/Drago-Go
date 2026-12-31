// The hills in the distance of the 3D map. Made-up land.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { tileAt } from '../src/map/geo.js';
import { CROWN_STEP, RINGS, RING_SHARE, WAYS, countryAround, countryCorners, paintedAt } from '../src/map/three/country.js';
import { LOOK_AGAIN_M, RIDGE_ZOOM, RIM_M, taller } from '../src/map/three/horizon.js';
import { FAR_STEP, HIGH_STEP, drawPanorama, snowFrom } from '../src/map/three/panorama.js';
import { HEIGHT_PX, createHeights } from '../src/map/three/relief.js';
import { BUILT, VIEW } from '../src/map/three/scale.js';
import { BANDS_M } from '../src/map/three/slices.js';
import { createFrame } from '../src/map/tiles/frame.js';

const DEGREE = Math.PI / 180;
const flat = () => 500;
/** A wall of mountains 60 km to the south. */
const alps = (x, y) => (y < -58_000 && y > -62_000 ? 2700 : 500);

test('horizon: low mountains are painted taller, tall ones do not fill the sky, none changes places with another', () => {
    assert.equal(taller(-0.02), -0.02);
    assert.ok(taller(1 * DEGREE) > 2 * DEGREE && taller(1 * DEGREE) < 2.5 * DEGREE);
    assert.ok(taller(40 * DEGREE) < 13.01 * DEGREE);
    for (let a = -2; a < 30; a += 0.25) assert.ok(taller((a + 0.25) * DEGREE) > taller(a * DEGREE));
});

/** The points of countryAround() of the ring nearest to this distance. */
const ringOf = ({ points, on }, away) => {
    const ring = RINGS.length - 1 - RINGS.reduce((best, at, i) => (Math.abs(at - away) < Math.abs(RINGS[best] - away) ? i : best), 0);
    return Array.from({ length: WAYS }, (_, way) => { const i = ring * WAYS + way; return { x: points[i * 3], y: points[i * 3 + 1], z: points[i * 3 + 2], light: on[i * 2], crown: on[i * 2 + 1] * CROWN_STEP }; });
};

test('country: it lies as high as the built land up to its rim, and behind it goes on without a step', () => {
    const built = (x) => x * 0.03, own = countryAround((x) => 500 + x * 0.03, 0, 0, built);
    for (const { x, z } of ringOf(own, 400)) assert.ok(Math.abs(z - built(x)) < 0.01);
    for (let away = RIM_M; away < 6000; away += 20) assert.ok(Math.abs(paintedAt(flat, () => 0, 500, 0, away + 20, away + 20) - paintedAt(flat, () => 0, 500, 0, away, away)) < 0.5);
    assert.ok(ringOf(countryAround(flat, 0, 0, () => 0), 18_000).every(({ z }) => z < -5 && z > -60), 'far land sinks behind the curve of the earth');
});

test('country: a hill far away stands where it is, painted taller, and its side towards the light is the brighter one', () => {
    const hill = (x, y) => 500 + 300 * Math.max(0, 1 - Math.hypot(x, y - 6000) / 1500), all = countryAround(hill, 0, 0, () => 0);
    const north = ringOf(all, 6000)[0], south = ringOf(all, 6000)[WAYS / 2];
    assert.ok(north.z > 400 && south.z < 0, `${north.z}`);
    const lights = ringOf(all, 6000).slice(0, 40).map((one) => one.light);
    assert.ok(Math.max(...lights) - Math.min(...lights) > 40);
});

test('country: what grows on it is told apart from the land, and is painted taller the farther it is', () => {
    const all = countryAround(flat, 0, 0, () => 0, (east) => (east > 0 ? 20 : 0)), at = (away) => ringOf(all, away);
    assert.ok(Math.abs(at(800)[WAYS / 4].crown - 20 * (1 + 800 / 6000)) < 1 && at(800)[(WAYS / 4) * 3].crown === 0);
    assert.ok(at(9000)[WAYS / 4].crown > at(800)[WAYS / 4].crown * 1.5);
    assert.ok(Math.abs(at(800)[WAYS / 4].z) < 1, 'the land itself is as before');
});

test('country: every triangle is seen from above, the farthest is drawn first', () => {
    const { points } = countryAround(flat, 0, 0, () => 0), corners = countryCorners(), of = (i) => [points[corners[i] * 3], points[corners[i] * 3 + 1]];
    assert.ok(Math.max(...corners.slice(0, 60)) < RINGS.length * WAYS && RINGS.length * WAYS < 65_536);
    let last = Infinity;
    for (let i = 0; i < corners.length; i += 3 * 7) {
        const [a, b, c] = [of(i), of(i + 1), of(i + 2)], away = Math.hypot(...a);
        assert.ok((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 0, `corner ${i}`);
        assert.ok(away <= last * 1.06);
        last = away;
    }
});

const drawn = (height, x = 0, y = 0, most = 512) => { const work = drawPanorama(height, x, y, most); let one = work.next(); while (!one.done) one = work.next(); return one.value; };
/** What a point of the drawing holds, by direction (degrees) and row. */
const pointOf = ({ from, wide, columns, data }, degrees, row) => { const column = Math.floor((((degrees * DEGREE - from + 4 * Math.PI) % (2 * Math.PI)) / wide) * columns); return [...data.subarray((row * columns + column) * 4, (row * columns + column) * 4 + 4)]; };

test('mountains: over flat land nothing is drawn', () => assert.equal(drawn(flat), null));

test('mountains: they stand in the south, as far off and as high as they are, and nothing but air is over them', () => {
    const picture = drawn(alps), middle = ((picture.from + picture.wide / 2) / DEGREE) % 360;
    assert.ok(Math.abs(middle - 180) < 3, `${middle}`);
    assert.ok(picture.wide < Math.PI && picture.data.length === picture.columns * picture.rows * 4 && picture.columns <= 512);
    const at = Array.from({ length: picture.rows }, (_, row) => pointOf(picture, 180, row)), top = at.findLastIndex(([, , , there]) => there > 0);
    assert.ok(top > 5 && top < picture.rows - 1, 'air over the highest');
    assert.ok(Math.abs(at[top][2] * FAR_STEP - 58_000) < 1500 && Math.abs(at[top][1] * HIGH_STEP - 2700) < 20, String(at[top]));
    at.forEach(([, , , there], row) => assert.ok(row < top ? there === 255 : row === top || there === 0));
    // where they end, the colour goes on over them: a smooth edge has no rim
    assert.deepEqual(at[top].slice(0, 3), at.at(-1).slice(0, 3));
});

test('mountains: a higher one is seen behind a lower one, the farther above the nearer', () => {
    const picture = drawn((x, y) => (y < -40_000 && y > -43_000 ? 1500 : y < -80_000 && y > -84_000 ? 3600 : 500)), far = Array.from({ length: picture.rows }, (_, row) => pointOf(picture, 180, row)).filter(([, , , there]) => there > 200).map(([, , away]) => away * FAR_STEP);
    assert.ok(far[0] < 45_000 && far.at(-1) > 78_000, `${far[0]} ${far.at(-1)}`);
    for (let i = 1; i < far.length; i++) assert.ok(far[i] >= far[i - 1]);
});

test('mountains: the side to the left lies in the light', () => {
    // one round mountain in the south: from the north its left side is the eastern one
    const picture = drawn((x, y) => 500 + 2600 * Math.exp(-((x / 6000) ** 2) - ((y + 50_000) / 6000) ** 2)), row = Math.floor(picture.rows * 0.35);
    assert.ok(pointOf(picture, 176, row)[0] > pointOf(picture, 184, row)[0] + 40, `${pointOf(picture, 176, row)} ${pointOf(picture, 184, row)}`);
});

test('mountains: every month has its snow, least of it in summer', () => {
    const line = Array.from({ length: 12 }, (_, month) => snowFrom(month));
    assert.ok(line.every((metres) => metres >= 1000 && metres < 2900) && line[0] < line[4] && line[7] === Math.max(...line));
});

test('mountains: all around the child the drawing closes', () => {
    const picture = drawn((x, y) => (Math.hypot(x, y) > 30_000 ? 2800 : 600));
    assert.ok(Math.abs(picture.wide - 2 * Math.PI) < 1e-6);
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

test('no gap opens between the built land and the country, also for a child that has gone on and looks back', () => {
    for (let away = VIEW.nearest; away <= VIEW.farthest; away += 10) {
        const ends = BUILT.from + Math.max(0, away - VIEW.distance), before = ends - away * Math.sin(VIEW.flattest * DEGREE); // metres from the child, straight ahead
        assert.ok(before - LOOK_AGAIN_M > RINGS[0], `the eye ${away} m away: ${before - LOOK_AGAIN_M}`);
    }
    for (const [i, ring] of RINGS.slice(1).entries()) assert.ok(ring > RINGS[i] && (!BANDS_M.some((to) => RINGS[i] < to && ring >= to) || ring * (1 - RING_SHARE) <= RINGS[i] * (1 + RING_SHARE)), `${ring}`);
});
