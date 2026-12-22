// The steps that make the offline base map out of the survey's shapes (scripts/base-layer/): where a point of the
// survey lies on the map, which class a cell gets, how ways become few lines. All shapes here are made up.
import test from 'node:test';
import assert from 'node:assert/strict';
import { gzipSync, gunzipSync } from 'node:zlib';
import { placeOfUtm, toMap } from '../scripts/base-layer/project.mjs';
import { createPainter, FINE } from '../scripts/base-layer/paint.mjs';
import { joined, thinned, cutIntoPieces } from '../scripts/base-layer/ways.mjs';
import { createMeasured, cornerSteps } from '../scripts/base-layer/heights.mjs';
import { packBase } from '../scripts/base-layer/encode.mjs';
import { openBase } from '../src/map/offline/reader.js';
import { AREA_CLASSES } from '../src/map/offline/classes.js';
import { tileAt } from '../src/map/geo.js';
import { thingsUnder } from '../src/map/tiles/ask.js';
import { createFrame } from '../src/map/tiles/frame.js';

const WOOD = 3, RESIDENTIAL = 4, WATER = 5, MINOR = 6, RAIL = 12;

// The way there, written out on its own (Krüger's series forwards), to hold against the way back.
function utmOf(lat, lon) {
    const a = 6378137, f = 1 / 298.257222101, n = f / (2 - f), radius = (a / (1 + n)) * (1 + n ** 2 / 4 + n ** 4 / 64);
    const alpha = [n / 2 - (2 * n ** 2) / 3 + (5 * n ** 3) / 16, (13 * n ** 2) / 48 - (3 * n ** 3) / 5, (61 * n ** 3) / 240];
    const phi = (lat * Math.PI) / 180, lambda = ((lon - 9) * Math.PI) / 180, e = (2 * Math.sqrt(n)) / (1 + n);
    const t = Math.sinh(Math.atanh(Math.sin(phi)) - e * Math.atanh(e * Math.sin(phi)));
    const xi = Math.atan2(t, Math.cos(lambda)), eta = Math.atanh(Math.sin(lambda) / Math.sqrt(1 + t * t));
    let east = eta, north = xi;
    alpha.forEach((each, at) => { const twice = 2 * (at + 1); east += each * Math.cos(twice * xi) * Math.sinh(twice * eta); north += each * Math.sin(twice * xi) * Math.cosh(twice * eta); });
    return [500000 + 0.9996 * radius * east, 0.9996 * radius * north];
}

test('a point of the survey lies where it should: on the middle line, at the edge of the zone, at the pole, and there and back', () => {
    assert.deepEqual(placeOfUtm(500000, 0), { lat: 0, lon: 9 });
    // the edge of a zone on the equator, three degrees from its middle: a number every table of UTM gives
    const edge = placeOfUtm(833978.5569, 0);
    assert.ok(Math.abs(edge.lon - 12) < 1e-8 && Math.abs(edge.lat) < 1e-12, JSON.stringify(edge));
    // a quarter of the earth's round, 10 001 965.7293 m on GRS80, times the scale 0.9996
    assert.ok(Math.abs(placeOfUtm(500000, 9997964.943).lat - 90) < 1e-6);
    for (const [lat, lon] of [[47.3, 9.1], [48.5, 11.25], [49.0, 12.9], [50.5, 13.8], [47.6, 13.0]]) {
        const back = placeOfUtm(...utmOf(lat, lon));
        assert.ok(Math.abs(back.lat - lat) < 1e-8 && Math.abs(back.lon - lon) < 1e-8, `${lat}, ${lon} -> ${back.lat}, ${back.lon}`); // 1e-8 degrees: a millimetre
    }
    const [east, north] = utmOf(48.5, 11.25), at = tileAt(48.5, 11.25, 11), [x, y] = toMap(11, 128)([east, north]);
    assert.ok(Math.abs(x - at.x * 128) < 1e-4 && Math.abs(y - at.y * 128) < 1e-4, 'in cells of 100 m: within a centimetre');
});

const square = (i0, j0, i1, j1) => [[i0, j0], [i1, j0], [i1, j1], [i0, j1]];
const painter = () => createPainter({ cells: 8, classes: AREA_CLASSES.length, wins: [WATER, RESIDENTIAL] });

test('a cell gets the class that covers most of it; less than half covered is nothing', () => {
    const paint = painter();
    paint.paint(WOOD, [square(3, 2, 6, 5)]); // exactly nine cells
    paint.paint(WATER, [square(0, 0, 0.6, 1)]); // 60 % of a cell
    paint.paint(WOOD, [square(1, 0, 1.4, 1)]); // 40 % of a cell: not enough
    paint.paint(RESIDENTIAL, [square(7.99, 7.99, 8, 8)]); // smaller than any point looked at
    assert.deepEqual(paint.pieces(), [{ x: 0, y: 0 }]);
    const cells = paint.cellsOf(0, 0);
    for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) assert.equal(cells[j * 8 + i], i >= 3 && i < 6 && j >= 2 && j < 5 ? WOOD : i === 0 && j === 0 ? WATER : 0, `cell ${i}, ${j}`);
    assert.deepEqual(paint.cellsOf(5, 5), new Uint8Array(64), 'a piece nothing was painted on');
});

test('two classes side by side in one cell: the larger share wins, and at half and half water and houses do', () => {
    const paint = painter();
    paint.paint(WOOD, [square(0, 0, 0.7, 1)]);
    paint.paint(RESIDENTIAL, [square(0.7, 0, 1, 1)]);
    paint.paint(WOOD, [square(1, 0, 1.5, 1)]);
    paint.paint(WATER, [square(1.5, 0, 2, 1)]);
    paint.paint(RESIDENTIAL, [square(2, 0, 2.5, 1)]);
    paint.paint(WATER, [square(2.5, 0, 3, 1)]);
    paint.paint(WATER, [square(3, 0, 3.3, 1)]);
    paint.paint(WOOD, [square(3.3, 0, 4, 1)]);
    assert.deepEqual([...paint.cellsOf(0, 0).subarray(0, 4)], [WOOD, WATER, WATER, WOOD]);
    assert.equal(FINE * FINE <= 255, true, 'the points of a cell fit the count');
});

test('holes stay open, slanted edges are followed, and an area reaches into the next piece', () => {
    const paint = painter();
    paint.paint(WOOD, [square(1, 1, 7, 7), square(3, 3, 5, 5)]); // a wood with a clearing
    const cells = paint.cellsOf(0, 0);
    for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) assert.equal(cells[j * 8 + i], i >= 1 && i < 7 && j >= 1 && j < 7 && !(i >= 3 && i < 5 && j >= 3 && j < 5) ? WOOD : 0, `cell ${i}, ${j}`);

    const slanted = painter();
    slanted.paint(WATER, [[[0, 0], [8, 0], [0, 8]]]); // the half north-west of the diagonal
    const half = slanted.cellsOf(0, 0);
    for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) if (i + j !== 7) assert.equal(half[j * 8 + i], i + j < 7 ? WATER : 0, `cell ${i}, ${j}`);

    const wide = painter();
    wide.paint(WOOD, [square(6, 14, 18, 17)]); // from piece 0/1 over 1/1 into 2/2
    assert.deepEqual(wide.pieces(), [{ x: 0, y: 1 }, { x: 1, y: 1 }, { x: 2, y: 1 }, { x: 0, y: 2 }, { x: 1, y: 2 }, { x: 2, y: 2 }]);
    assert.equal([...wide.cellsOf(1, 1)].filter((code) => code === WOOD).length, 8 * 2);
    assert.equal([...wide.cellsOf(2, 2)].filter((code) => code === WOOD).length, 2 * 1);
    // the same area twice over (the survey should not do that) must not turn a full cell into an empty one
    for (let n = 0; n < 4; n++) wide.paint(WOOD, [square(6, 14, 18, 17)]);
    assert.equal([...wide.cellsOf(1, 1)].filter((code) => code === WOOD).length, 8 * 2);
});

test('stretches that meet end to end become one line; a crossing and another class keep them apart', () => {
    const a = [0, 0], b = [10, 0], c = [20, 5], d = [30, 5], e = [10, 40], f = [10, -40];
    const road = joined([{ code: MINOR, points: [b, c] }, { code: MINOR, points: [b, a] }, { code: MINOR, points: [d, c] }]);
    assert.equal(road.length, 1);
    assert.ok([[a, b, c, d], [d, c, b, a]].some((order) => JSON.stringify(order) === JSON.stringify(road[0].points)), JSON.stringify(road[0].points));

    const crossing = joined([{ code: MINOR, points: [a, b] }, { code: MINOR, points: [b, c] }, { code: MINOR, points: [b, e] }]);
    assert.equal(crossing.length, 3, 'three meet at b: none is joined there');
    const mixed = joined([{ code: MINOR, points: [a, b] }, { code: RAIL, points: [b, c] }, { code: MINOR, points: [b, e] }, { code: RAIL, points: [f, b] }]);
    assert.deepEqual(mixed.map((line) => [line.code, line.points.length]), [[MINOR, 3], [RAIL, 3]]);
    // a round of two stretches closes and stays one line; a single point is no line
    const round = joined([{ code: MINOR, points: [a, b, c] }, { code: MINOR, points: [c, e, a] }, { code: MINOR, points: [d] }]);
    assert.equal(round.length, 1);
    assert.equal(round[0].points.length, 5);
    assert.deepEqual(round[0].points[0], round[0].points.at(-1));
    // many stretches, given in no order
    const chain = Array.from({ length: 40 }, (_, n) => ({ code: MINOR, points: n % 3 ? [[n, n * n], [n + 1, (n + 1) ** 2]] : [[n + 1, (n + 1) ** 2], [n, n * n]] }));
    const shuffled = chain.map((line, n) => chain[(n * 17) % 40]);
    const whole = joined(shuffled);
    assert.equal(whole.length, 1);
    assert.equal(whole[0].points.length, 41);
    const xs = whole[0].points.map(([x]) => x);
    assert.ok(xs.every((x, n) => n === 0 || Math.abs(x - xs[n - 1]) === 1), 'every point beside its neighbour');
});

test('a line keeps its bends and loses the points between them', () => {
    const line = [[0, 0], [10, 0.4], [20, -0.3], [30, 0], [29.7, 10], [30.2, 20], [30, 30]];
    assert.deepEqual(thinned(line, 1), [[0, 0], [30, 0], [30, 30]]);
    assert.deepEqual(thinned(line, 0.1), line);
    assert.deepEqual(thinned([[0, 0], [5, 5]], 100), [[0, 0], [5, 5]]);
    assert.deepEqual(thinned([[0, 0], [50, 30], [0, 0]], 1), [[0, 0], [50, 30], [0, 0]], 'out and back the same way');
    assert.deepEqual(thinned([[0, 0], [100, 1], [50, 0]], 2), [[0, 0], [100, 1], [50, 0]], 'out and half the way back: the far end stays');
    assert.deepEqual(thinned([[0, 0], [100, 1], [50, 0], [51, 0.5], [52, 0]], 2), [[0, 0], [100, 1], [52, 0]]);
});

test('a line is cut where two pieces meet, and both parts hold the point on the edge', () => {
    const extent = 4096;
    assert.deepEqual(cutIntoPieces([[100, 200], [900.4, 250.6]], extent), [{ x: 0, y: 0, points: [[100, 200], [900, 251]] }]);
    // east into the next piece, half way up the edge
    const east = cutIntoPieces([[4000, 1000], [4192, 1200]], extent);
    assert.deepEqual(east, [{ x: 0, y: 0, points: [[4000, 1000], [4096, 1100]] }, { x: 1, y: 0, points: [[0, 1100], [96, 1200]] }]);
    // through three pieces in one stretch, and back into the first with the next
    const far = cutIntoPieces([[4000, 100], [4096 * 2 + 96, 100], [4000, 300]], extent);
    assert.deepEqual(far.map((one) => `${one.x}/${one.y}`), ['0/0', '1/0', '2/0', '1/0', '0/0']);
    assert.deepEqual(far[1].points, [[0, 100], [4096, 100]]);
    assert.deepEqual(far[2].points.at(0), [0, 100]);
    // exactly through the corner where four pieces meet: only the two it really passes
    const corner = cutIntoPieces([[4000, 4000], [4192, 4192]], extent);
    assert.deepEqual(corner, [{ x: 0, y: 0, points: [[4000, 4000], [4096, 4096]] }, { x: 1, y: 1, points: [[0, 0], [96, 96]] }]);
    // south, in pieces far from the corner of the map
    const south = cutIntoPieces([[1086 * extent + 10, 702 * extent + 4090], [1086 * extent + 10, 703 * extent + 6]], extent);
    assert.deepEqual(south, [{ x: 1086, y: 702, points: [[10, 4090], [10, 4096]] }, { x: 1086, y: 703, points: [[10, 0], [10, 6]] }]);
    assert.deepEqual(cutIntoPieces([[5, 5]], extent), []);
});

test('measured heights are read between their values, also across two tiles; where one is missing there is no answer', () => {
    const px = 4, measured = createMeasured(px);
    // a slope over two tiles side by side: 10 m more with every value to the east, 1 m more to the south
    const tile = (x) => Float32Array.from({ length: px * px }, (_, at) => 300 + 10 * (x * px + (at % px)) + Math.floor(at / px));
    measured.add(5, 9, tile(5));
    measured.add(6, 9, tile(6));
    const slope = (u, v) => 300 + 10 * (u * px - 0.5) + ((v - 9) * px - 0.5);
    for (const [u, v] of [[5.125, 9.125], [5.5, 9.5], [5.99, 9.4], [6, 9.5], [6.01, 9.6], [6.8, 9.8]]) assert.ok(Math.abs(measured.at(u, v) - slope(u, v)) < 1e-9, `${u}, ${v}`);
    assert.equal(measured.at(5.05, 9.5), null, 'half a value from the western edge: the tile beside it is missing');
    assert.equal(measured.at(5.5, 9.95), null);
    assert.equal(measured.at(7.5, 9.5), null);
    assert.throws(() => measured.add(1, 1, new Float32Array(5)), /values/);
});

test('the corners of a piece: whole steps; beyond the border the nearest height from inside, never a measured one', () => {
    const side = 4, across = side + 1;
    const metresAt = (i, j) => (i === 4 && j === 4 ? null : 500 + 7 * i + 100 * j); // one corner was not measured
    const inside = (i) => i >= 2; // the border runs north to south
    const steps = cornerSteps({ side, step: 2, metresAt, inside });
    assert.equal(steps.length, across * across);
    for (let j = 0; j < across; j++) {
        for (let i = 0; i < across; i++) {
            const from = i === 4 && j === 4 ? [3, 4] : [Math.max(2, i), j]; // the unmeasured corner takes its neighbour's
            const wanted = Math.round((500 + 7 * from[0] + 100 * from[1]) / 2);
            if (i === 4 && j === 4) assert.ok([wanted, Math.round((500 + 28 + 300) / 2)].includes(steps[j * across + i]), 'from the corner west of it or north of it');
            else assert.equal(steps[j * across + i], wanted, `corner ${i}, ${j}`);
        }
    }
    assert.deepEqual(cornerSteps({ side, step: 2, metresAt, inside: () => false }), new Int16Array(across * across), 'a piece with no corner inside');
    assert.equal(cornerSteps({ side, step: 1, metresAt: () => -3.4, inside: () => true })[7], -3, 'below the sea');
});

test('from the survey\'s metres to the game: a wood with a pond and a road through it are found again at their place', async () => {
    const meta = { zoom: 11, cells: 128, heightCells: 64, heightStep: 2, extent: 4096, credit: 'made up', source: 'a test' };
    const middle = utmOf(48.9, 11.6), around = (half) => [[-half, -half], [half, -half], [half, half], [-half, half]].map(([e, n]) => [middle[0] + e, middle[1] + n]);
    const paint = createPainter({ cells: meta.cells, classes: AREA_CLASSES.length, wins: [WATER, RESIDENTIAL] });
    paint.paint(WOOD, [around(1500).map(toMap(meta.zoom, meta.cells)), around(250).map(toMap(meta.zoom, meta.cells))]);
    paint.paint(WATER, [around(250).map(toMap(meta.zoom, meta.cells))]);
    const stretches = [[[-3000, 10], [-800, 10]], [[-800, 10], [0, 20], [900, 10]], [[900, 10], [3000, 10]]].map((points) => ({ code: MINOR, points: points.map(([e, n]) => [middle[0] + e, middle[1] + n]).map(toMap(meta.zoom, meta.extent)) }));
    const lines = new Map();
    for (const { code, points } of joined(stretches)) {
        for (const part of cutIntoPieces(thinned(points, 2), meta.extent)) lines.set(`${part.x}/${part.y}`, [...(lines.get(`${part.x}/${part.y}`) ?? []), { code, points: part.points }]);
    }
    for (const own of lines.values()) assert.equal(own.length, 1, 'the three stretches are one line, cut only where pieces meet');
    // heights measured in tiles two levels up: 400 m at the west of the map tile the middle lies in, 3000 m more at its east – a steep made-up land
    const up = 2 ** 2, measured = createMeasured(64), home = tileAt(48.9, 11.6, meta.zoom - 2), [hx, hy] = [Math.floor(home.x), Math.floor(home.y)];
    for (let x = hx - 1; x <= hx + 1; x++) for (let y = hy - 1; y <= hy + 1; y++) measured.add(x, y, Float32Array.from({ length: 64 * 64 }, (_, at) => 400 + (3000 * ((x - hx) * 64 + (at % 64) + 0.5)) / 64));
    const land = (i, j) => paint.cellsOf(Math.floor(i / meta.cells), Math.floor(j / meta.cells))[(j % meta.cells) * meta.cells + (i % meta.cells)];
    const ratio = meta.cells / meta.heightCells;
    const heightsFor = (x, y) => cornerSteps({
        side: meta.heightCells, step: meta.heightStep,
        metresAt: (i, j) => measured.at((x + i / meta.heightCells) / up, (y + j / meta.heightCells) / up),
        inside: (i, j) => [[-1, -1], [0, -1], [-1, 0], [0, 0]].some(([di, dj]) => land(x * meta.cells + i * ratio + di, y * meta.cells + j * ratio + dj) > 0)
    });
    const pieces = paint.pieces().map(({ x, y }) => ({ x, y, cells: paint.cellsOf(x, y), heights: heightsFor(x, y), lines: lines.get(`${x}/${y}`) ?? [] }));
    const file = packBase({ meta, pieces, pack: (bytes) => new Uint8Array(gzipSync(bytes)) });
    const base = await openBase({ slice: async (from, to) => file.subarray(from, to), unpack: async (bytes) => new Uint8Array(gunzipSync(bytes)) });

    const anchor = placeOfUtm(...middle), things = await base.read(anchor, 2000);
    assert.deepEqual(things.map((one) => one.class), ['wood', 'lake', 'minor']);
    // asked in the survey's metres east and north of the middle; the game's frame is turned against that grid by about 2 degrees here
    const frame = createFrame(anchor);
    const under = (east, north) => { const { lat, lon } = placeOfUtm(middle[0] + east, middle[1] + north); return thingsUnder(things, ...frame.toXY(lat, lon)).map((one) => one.class); };
    assert.deepEqual(under(0, 20), ['minor', 'lake'], 'the bend of the road, over the pond');
    assert.deepEqual(under(0, -120), ['lake']);
    assert.deepEqual(under(0, 900), ['wood']);
    assert.deepEqual(under(-900, -900), ['wood']);
    assert.deepEqual(under(1200, 10), ['minor', 'wood']);
    assert.deepEqual(under(-2500, 10), ['minor'], 'the road beyond the wood, in open land the file knows nothing about');
    assert.deepEqual(under(0, 1900), []);
    // in the wood the heights are the measured slope, to within a step; far outside the wood they are no longer measured
    for (const [east, north] of [[0, 0], [700, -900], [-1200, 300]]) {
        const { lat, lon } = placeOfUtm(middle[0] + east, middle[1] + north), at = tileAt(lat, lon, meta.zoom - 2);
        assert.ok(Math.abs(base.heightAt(lat, lon) - (400 + 3000 * (at.x - hx))) <= meta.heightStep, `${east}, ${north}: ${base.heightAt(lat, lon)}`);
    }
    const outside = placeOfUtm(middle[0] - 1900, middle[1]), there = tileAt(outside.lat, outside.lon, meta.zoom - 2);
    assert.ok(base.heightAt(outside.lat, outside.lon) - (400 + 3000 * (there.x - hx)) > 5, 'west of the wood the land falls, but the file holds the height of the wood\'s edge');
});
