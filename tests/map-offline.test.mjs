// The offline base map: what is written (scripts/base-layer/encode.mjs) is what is read (src/map/offline/),
// and the reader answers in the form and the names the game's rules know. All places here are made up.
import test from 'node:test';
import assert from 'node:assert/strict';
import { gzipSync, gunzipSync } from 'node:zlib';
import { encodeHeights, encodeLines, packBase } from '../scripts/base-layer/encode.mjs';
import { decodeHeights, decodeLines, entersSquare, outlines } from '../src/map/offline/decode.js';
import { readStart } from '../src/map/offline/file.js';
import { openBase } from '../src/map/offline/reader.js';
import { fromBlob } from '../src/map/offline/blob.js';
import { AREA_CLASSES, AREAS_BOTTOM_UP, LINE_CLASSES } from '../src/map/offline/classes.js';
import { pointOfTile, tileAt } from '../src/map/geo.js';
import { HALF_WIDTH, inPolygon, thingsUnder } from '../src/map/tiles/ask.js';
import { categoryFromTerrain } from '../src/map/terrain.js';
import { groundOf } from '../src/map/three/ground.js';
import { isPrivateGround } from '../src/map/publicLand.js';

const pack = (bytes) => new Uint8Array(gzipSync(bytes, { level: 9 }));
const unpack = async (bytes) => new Uint8Array(gunzipSync(bytes));
const META = { zoom: 11, cells: 128, heightCells: 64, heightStep: 2, extent: 4096, credit: 'made up', source: 'a test' };
const SIDE = META.cells, HIGH = META.heightCells, CODE = { farmland: 1, wood: 3, water: 5, stream: 0, minor: 6, rail: 12 };

// Two pieces side by side. The anchor lies in the middle of a cell of the western one.
const X = 1086, Y = 702, ANCHOR_CELL = [70, 40];
const ANCHOR = pointOfTile(X + (ANCHOR_CELL[0] + 0.5) / SIDE, Y + (ANCHOR_CELL[1] + 0.5) / SIDE, META.zoom);
/** The heights of both pieces lie on one slope, so they must meet at the shared edge: steps at a corner. */
const slope = (x, i, j) => 200 + 3 * ((x - X) * HIGH + i) - 2 * j;
const heightsOf = (x) => Int16Array.from({ length: (HIGH + 1) ** 2 }, (_, at) => slope(x, at % (HIGH + 1), Math.floor(at / (HIGH + 1))));

function westernCells() {
    const cells = new Uint8Array(SIDE * SIDE).fill(CODE.wood);
    for (let j = 0; j < SIDE; j++) cells[j * SIDE] = 0; // a strip beyond the border
    for (const [di, dj] of [[0, 0], [1, 0], [0, 1], [1, 1]]) cells[(ANCHOR_CELL[1] + dj) * SIDE + ANCHOR_CELL[0] + di] = CODE.water; // a pond at the anchor
    return cells;
}
const unitOf = ([i, j]) => [Math.round(((i + 0.5) / SIDE) * META.extent), Math.round(((j + 0.5) / SIDE) * META.extent)];
const [AX, AY] = unitOf(ANCHOR_CELL);
const PIECES = [
    { x: X, y: Y, cells: westernCells(), heights: heightsOf(X), lines: [
        { code: CODE.minor, points: [[AX - 200, AY], [AX, AY], [AX + 200, AY + 30]] }, // a small road through the anchor
        { code: CODE.stream, points: [[10, 10], [60, 12]] }, // a stream far away in the corner
        { code: CODE.rail, points: [[AX - 1500, AY - 40], [AX + 1500, AY - 40]] } // a straight railway past the anchor: both ends far away
    ] },
    { x: X + 1, y: Y, cells: new Uint8Array(SIDE * SIDE).fill(CODE.farmland), heights: heightsOf(X + 1), lines: [] }
];
const FILE = packBase({ meta: META, pieces: PIECES, pack });
const slice = async (from, to) => FILE.subarray(from, to);
const open = () => openBase({ slice, unpack });

test('heights and lines come back as they were written', () => {
    const heights = Int16Array.from({ length: 65 * 65 }, (_, at) => Math.round(700 * Math.sin(at / 9) + 600 * Math.cos(at / 301)) - 150);
    heights[5] = 1481; heights[6] = -250; heights[70] = 0; // a cliff, and below the sea
    assert.deepEqual(decodeHeights(encodeHeights(heights, 64), 64), heights);
    assert.throws(() => decodeHeights(new Uint8Array(10), 64), /heights/);

    const lines = [{ code: 12, points: [[0, 0], [4096, 4096], [-37, 5000], [300, -4]] }, { code: 0, points: [[2048, 2048]] }, { code: 3, points: [] }];
    assert.deepEqual(decodeLines(encodeLines(lines)), lines);
    assert.deepEqual(decodeLines(encodeLines([])), []);
    assert.throws(() => decodeLines(encodeLines(lines).subarray(0, 6)), /too early/);
});

test('the outlines hold every cell of a class and no other, whatever the land looks like', () => {
    // chance with a fixed start, so a failure can be found again
    let seed = 12345;
    const chance = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
    const grids = [
        { wide: 5, high: 4, cells: [0, 0, 0, 0, 0, 0, 3, 3, 3, 0, 0, 3, 0, 3, 0, 0, 3, 3, 3, 0] }, // a ring: one hole
        { wide: 3, high: 3, cells: [3, 0, 0, 0, 3, 0, 0, 0, 3] }, // touching at corners only: three patches
        { wide: 4, high: 4, cells: [3, 3, 3, 3, 3, 0, 0, 3, 3, 0, 3, 3, 3, 3, 0, 3] }, // a pocket that opens at a corner
        ...Array.from({ length: 60 }, (_, n) => {
            const wide = 3 + Math.floor(chance() * 12), high = 3 + Math.floor(chance() * 12), share = 0.25 + 0.5 * chance();
            return { wide, high, cells: Array.from({ length: wide * high }, () => (chance() < share ? 3 : n % 2 ? 1 : 0)) };
        })
    ];
    for (const { wide, high, cells } of grids) {
        const polygons = outlines(Uint8Array.from(cells), wide, high, 3), picture = `${wide} wide: ${cells.join('')}`;
        for (let j = 0; j < high; j++) {
            for (let i = 0; i < wide; i++) {
                const holding = polygons.filter((rings) => inPolygon(i + 0.5, j + 0.5, rings)).length;
                assert.equal(holding, cells[j * wide + i] === 3 ? 1 : 0, `cell ${i}, ${j} of ${picture}`);
            }
        }
        for (const rings of polygons) {
            for (const ring of rings) {
                assert.ok(ring.length >= 4, picture);
                // corners only: every point turns, along the lines of the grid
                for (let n = 0; n < ring.length; n++) {
                    const [p, q, r] = [ring[n], ring[(n + 1) % ring.length], ring[(n + 2) % ring.length]];
                    assert.ok((p[0] === q[0]) !== (p[1] === q[1]), picture);
                    assert.notEqual(p[0] === q[0], q[0] === r[0], `a point on a straight edge in ${picture}`);
                }
            }
        }
    }
    assert.equal(outlines(Uint8Array.from(grids[0].cells), 5, 4, 3)[0].length, 2, 'the ring: an outer edge and one hole');
    assert.equal(outlines(Uint8Array.from(grids[1].cells), 3, 3, 3).length, 3);
    assert.deepEqual(outlines(new Uint8Array(9), 3, 3, 3), []);
});

test('a line counts as near when it only crosses the square, without a point in it', () => {
    assert.ok(entersSquare([[-5000, 20], [5000, -30]], 300), 'a long straight road through the middle');
    assert.ok(entersSquare([[-400, 0], [0, 400]], 300), 'across a corner');
    assert.ok(entersSquare([[290, 290]], 300));
    assert.ok(entersSquare([[900, 900], [100, 100]], 300));
    assert.ok(!entersSquare([[-5000, 320], [5000, 301]], 300), 'past it in the north');
    assert.ok(!entersSquare([[-700, 0], [0, 700]], 300), 'past the corner');
    assert.ok(!entersSquare([[400, -5000], [400, 5000]], 300), 'past it in the east, straight north');
    assert.ok(!entersSquare([[500, 0], [900, 0]], 300), 'pointing at it, but ending before');
    assert.ok(!entersSquare([], 300));
});

test('the file: the same input gives the same bytes, whatever the order of the pieces; its start tells what is in it', async () => {
    assert.deepEqual(packBase({ meta: META, pieces: [...PIECES].reverse(), pack }), FILE);
    const { meta, pieces } = await readStart(slice);
    assert.deepEqual(meta, META);
    assert.deepEqual([...pieces.keys()], [`${X}/${Y}`, `${X + 1}/${Y}`]);
    const last = pieces.get(`${X + 1}/${Y}`);
    assert.equal(last.lines[1], FILE.length, 'the last part ends where the file ends');
    assert.deepEqual(await unpack(await slice(...pieces.get(`${X}/${Y}`).areas)), PIECES[0].cells);
    const other = Uint8Array.from(FILE);
    other[4] = 9;
    await assert.rejects(readStart(async (from, to) => other.subarray(from, to)), /version 9/);
    await assert.rejects(readStart(async () => new Uint8Array(12)), /not such a file/);
});

test('read: what lies around the anchor, in metres from it, in the form and order of the fetched pieces', async () => {
    const base = await open();
    const things = await base.read(ANCHOR, 300);
    assert.deepEqual(things.map((one) => `${one.layer}/${one.class}/${one.kind}`), ['landcover/wood/area', 'water/lake/area', 'transportation/minor/line', 'transportation/rail/line']);
    const cell = 40_075_016.686 * Math.cos((ANCHOR.lat * Math.PI) / 180) / 2 ** META.zoom / SIDE;
    for (const one of things) {
        assert.deepEqual(Object.keys(one), ['layer', 'class', 'kind', 'parts', 'box', 'props', 'coarse']);
        assert.equal(one.coarse, true, 'so the game can tell it from a real piece');
        const points = one.parts.flat(one.kind === 'area' ? 2 : 1);
        for (const [x, y] of points) assert.ok(x >= one.box[0] && x <= one.box[2] && y >= one.box[1] && y <= one.box[3]);
        if (one.kind === 'area') for (const [x, y] of points) assert.ok(Math.abs(x) <= 300 + cell && Math.abs(y) <= 300 + cell, `${one.class} ${x} ${y}`);
    }
    // the pond is two cells wide; the anchor sits in the middle of its north-western cell
    const pond = things[1];
    assert.equal(pond.parts.length, 1);
    assert.deepEqual(things[0].parts.map((rings) => rings.length), [2], 'the wood is one patch with the pond as its hole');
    assert.equal(things[0].parts[0][0].length, 4, 'and no edges inside it');
    assert.ok(Math.abs(pond.box[0] + cell / 2) < 0.01 && Math.abs(pond.box[2] - cell * 1.5) < 0.01 && Math.abs(pond.box[3] - cell / 2) < 0.01 && Math.abs(pond.box[1] + cell * 1.5) < 0.01, pond.box.join(' '));
    // the road goes through the anchor; the game's rules read the answer
    assert.deepEqual(thingsUnder(things, 0, 0), [{ layer: 'transportation', class: 'minor' }, { layer: 'water', class: 'lake' }]);
    assert.deepEqual(thingsUnder(things, 0, -cell), [{ layer: 'water', class: 'lake' }]);
    assert.deepEqual(thingsUnder(things, -2 * cell, 2 * cell), [{ layer: 'landcover', class: 'wood' }]);
    assert.equal(categoryFromTerrain(thingsUnder(things, 0, -cell)), 'water');
    assert.equal(categoryFromTerrain(thingsUnder(things, -2 * cell, 2 * cell)), 'forest');
    assert.equal(isPrivateGround(thingsUnder(things, 0, 0)), false);
    // a wider look brings the stream in the corner, below the road
    const wide = (await base.read(ANCHOR, 9000)).map((one) => one.class);
    assert.deepEqual(wide, ['farmland', 'wood', 'lake', 'stream', 'minor', 'rail']);
});

test('the 3D map can lay its ground from what read() gives: land, the pond, the road', async () => {
    const base = await open();
    const ground = groundOf(await base.read(ANCHOR, 2000));
    assert.ok(ground.positions.length > 100 && ground.indices.length > 100);
    for (const value of ground.positions) assert.ok(Number.isFinite(value));
    // a patch with a pocket that opens at a corner is one outline that touches itself: it must still be filled
    const pocket = [{ layer: 'landcover', class: 'wood', kind: 'area', parts: outlines(Uint8Array.from([3, 3, 3, 3, 3, 0, 0, 3, 3, 0, 3, 3, 3, 3, 0, 3]), 4, 4, 3).map((rings) => rings.map((ring) => ring.map(([i, j]) => [i * 100, -j * 100]))), box: [0, -400, 400, 0], props: {} }];
    assert.ok(groundOf(pocket).indices.length >= 3 * 2 * 12, 'twelve cells of wood, two triangles each at least');
});

test('read: across the edge of two pieces the land goes on, and beyond the border there is nothing', async () => {
    const base = await open();
    const edge = pointOfTile(X + 1 - 1.5 / SIDE, Y + 0.5, META.zoom), cell = 40_075_016.686 * Math.cos((edge.lat * Math.PI) / 180) / 2 ** META.zoom / SIDE;
    const things = await base.read(edge, 400);
    assert.deepEqual(things.map((one) => one.class), ['farmland', 'wood']);
    assert.deepEqual(thingsUnder(things, 0, 0), [{ layer: 'landcover', class: 'wood' }]);
    assert.deepEqual(thingsUnder(things, 2 * cell, 0), [{ layer: 'landcover', class: 'farmland' }]);
    const [farmland, wood] = things;
    assert.ok(Math.abs(wood.box[2] - farmland.box[0]) < 0.01, 'the two meet without a gap');
    // the strip beyond the border in the west, and a place the file does not have at all
    const west = pointOfTile(X + 0.5 / SIDE, Y + 0.5, META.zoom);
    assert.deepEqual(thingsUnder(await base.read(west, 200), 0, 0), []);
    const far = pointOfTile(X + 5.5, Y + 0.5, META.zoom);
    assert.deepEqual(await base.read(far, 500), []);
    assert.equal(base.covers(far.lat, far.lon), false);
    assert.equal(base.covers(ANCHOR.lat, ANCHOR.lon), true);
});

test('heightAt: metres between the measured corners, the same across the edge of two pieces, null where nothing is known', async () => {
    const base = await open();
    const place = (x, i, j) => pointOfTile(x + i / HIGH, Y + j / HIGH, META.zoom);
    const at = (x, i, j) => { const { lat, lon } = place(x, i, j); return base.heightAt(lat, lon); };
    assert.equal(at(X, 10, 10), null, 'not before read() has brought the piece in');
    const edge = place(X + 1, 0, 32);
    await base.read(edge, 300);
    const metres = (x, i, j) => META.heightStep * slope(x, i, j);
    assert.ok(Math.abs(at(X, 10, 20) - metres(X, 10, 20)) < 1e-6, 'at a corner');
    assert.ok(Math.abs(at(X, 10.5, 20) - (metres(X, 10, 20) + metres(X, 11, 20)) / 2) < 1e-6, 'between two corners');
    assert.ok(Math.abs(at(X, 10.25, 20.75) - META.heightStep * (200 + 3 * 10.25 - 2 * 20.75)) < 1e-6, 'inside a cell');
    // the slope runs on over the edge: a hair west of it, on it, a hair east of it
    for (const i of [-0.01, 0, 0.01, 0.5]) assert.ok(Math.abs(at(X + 1, i, 32) - META.heightStep * (200 + 3 * (HIGH + i) - 2 * 32)) < 1e-6, `${i} cells east of the edge`);
    const far = pointOfTile(X + 5.5, Y + 0.5, META.zoom);
    assert.equal(base.heightAt(far.lat, far.lon), null);
});

test('as the page reads it: out of a Blob, each part unpacked by the browser\'s own gzip', async () => {
    const base = await openBase(fromBlob(new Blob([FILE])));
    assert.deepEqual(base.meta, META);
    assert.deepEqual((await base.read(ANCHOR, 300)).map((one) => one.class), ['wood', 'lake', 'minor', 'rail']);
    assert.ok(Math.abs(base.heightAt(ANCHOR.lat, ANCHOR.lon) - META.heightStep * (200 + 3 * (ANCHOR_CELL[0] + 0.5) / 2 - 2 * (ANCHOR_CELL[1] + 0.5) / 2)) < 1e-6);
});

test('only a few pieces stay unpacked, and one that was put away is read again when asked for', async () => {
    const xs = Array.from({ length: 14 }, (_, n) => X + n);
    const file = packBase({ meta: META, pieces: xs.map((x) => ({ x, y: Y, cells: new Uint8Array(SIDE * SIDE).fill(CODE.wood), heights: heightsOf(x), lines: [] })), pack });
    let unpacked = 0;
    const base = await openBase({ slice: async (from, to) => file.subarray(from, to), unpack: (bytes) => { unpacked += 1; return unpack(bytes); } });
    const middle = (x) => pointOfTile(x + 0.5, Y + 0.5, META.zoom);
    for (const x of xs) await base.read(middle(x), 100);
    assert.equal(unpacked, 14 * 3, 'three parts a piece, each piece once');
    assert.equal(base.heightAt(middle(X).lat, middle(X).lon), null, 'the first piece is put away');
    assert.notEqual(base.heightAt(middle(X + 13).lat, middle(X + 13).lon), null);
    await base.read(middle(X + 13), 100);
    assert.equal(unpacked, 14 * 3, 'a piece that is still there is not unpacked again');
    await base.read(middle(X), 100);
    assert.equal(unpacked, 15 * 3);
    assert.notEqual(base.heightAt(middle(X).lat, middle(X).lon), null);
});

test('every number stands for a name the game knows', () => {
    const AREAS = { landcover: ['farmland', 'grass', 'wood', 'rock', 'wetland', 'ice', 'sand'], landuse: ['residential', 'industrial'], water: ['lake'] };
    assert.equal(AREA_CLASSES[0], null);
    for (const named of AREA_CLASSES.slice(1)) assert.ok(AREAS[named.layer]?.includes(named.class), `${named.layer} ${named.class}`);
    assert.deepEqual([...AREAS_BOTTOM_UP].sort((a, b) => a - b), AREA_CLASSES.slice(1).map((_, at) => at + 1), 'every class is handed out, once');
    for (const named of LINE_CLASSES) {
        assert.ok(['transportation', 'waterway'].includes(named.layer));
        assert.ok(HALF_WIDTH[named.class] > 0, `${named.class} has a width`);
    }
    assert.equal(new Set(LINE_CLASSES.map((named) => named.class)).size, LINE_CLASSES.length);
    // what the dragons' rules make of the land classes
    const category = (code) => categoryFromTerrain([AREA_CLASSES[code]]);
    assert.deepEqual([3, 5, 6, 7, 10, 11].map(category), ['forest', 'water', 'mountain', 'water', 'ice', 'desert']);
    assert.deepEqual([1, 2, 4, 8, 9].map(category), [null, null, null, null, null]);
    assert.equal(isPrivateGround([AREA_CLASSES[4]]), true);
    assert.equal(isPrivateGround([AREA_CLASSES[2]]), false);
    assert.equal(tileAt(ANCHOR.lat, ANCHOR.lon, META.zoom).x > X, true);
});
