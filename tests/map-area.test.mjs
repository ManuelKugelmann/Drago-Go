// The map of the area that comes with the game: what the script writes (scripts/area/) is what the game reads (src/map/tiles/).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { PbfWriter } from 'pbf';
import { slimTile } from '../scripts/area/slim.mjs';
import { areaFile, treeRows } from '../scripts/area/write.mjs';
import { fromBlob } from '../src/map/offline/blob.js';
import { tileAt } from '../src/map/geo.js';
import { TEST_START } from '../src/map/location.js';
import { HEIGHT_ZOOM } from '../src/map/three/relief.js';
import { PIECE_ZOOM, TREE_ZOOM } from '../src/map/three/land.js';
import { openArea } from '../src/map/tiles/area.js';
import { decodeTile } from '../src/map/tiles/decode.js';
import { createFrame } from '../src/map/tiles/frame.js';
import { createTileStore } from '../src/map/tiles/store.js';
import { TREE_STEPS, readTrees } from '../src/map/tiles/tree-rows.js';
import { WANTED, WANTED_NAMES } from '../src/map/tiles/wanted.js';

const opened = (bytes) => openArea(fromBlob(new Blob([bytes])));

test('every piece comes out as it went in, an empty one is empty, a piece beyond the edge is unknown', async () => {
    const area = await opened(areaFile({ made: '20260101' }, {
        map: { packed: true, pieces: [{ x: 2, y: 1, bytes: Uint8Array.from([5, 5, 5, 5]) }, { x: 1, y: 9, bytes: new Uint8Array() }] },
        heights: { packed: false, pieces: [{ x: 2, y: 1, bytes: Uint8Array.from([7, 8]) }] }
    }));
    assert.deepEqual([...await area.piece('map', 2, 1)], [5, 5, 5, 5]);
    assert.deepEqual([...await area.piece('heights', 2, 1)], [7, 8]);
    assert.equal((await area.piece('map', 1, 9)).length, 0);
    assert.equal(await area.piece('map', 3, 3), undefined);
    assert.equal(await area.piece('trees', 2, 1), undefined);
    assert.equal(area.meta.made, '20260101');
    await assert.rejects(opened(Uint8Array.from([1, 2, 3])));
});

test('trees keep their place, height and whether they stand in the open', () => {
    const tile = { x: 17000, y: 11400, z: TREE_ZOOM }, frame = createFrame({ lat: 48, lon: 11 });
    const trees = [{ x: 4095, y: 0, height: 30, open: false }, { x: 0, y: 4095, height: 12, open: true }, { x: 700, y: 701, height: 12, open: true }, { x: 3, y: 2, height: 12, open: false }];
    const things = readTrees(treeRows(trees), tile, frame), { left, top, size } = frame.ofTile(tile.x, tile.y, tile.z);
    const back = things.flatMap(({ parts, props }) => parts.map(([x, y]) => ({ x: Math.round(((x - left) / size) * TREE_STEPS), y: Math.round(((top - y) / size) * TREE_STEPS), height: props.hoehe, open: props.nicht_im_wald === 'ja' })));
    const sorted = (list) => list.map((one) => JSON.stringify(one)).sort();
    assert.deepEqual(sorted(back), sorted(trees));
    assert.equal(things.length, 3);
    for (const { box, parts } of things) for (const [x, y] of parts) assert.ok(x >= box[0] && x <= box[2] && y >= box[1] && y <= box[3]);
    assert.deepEqual(readTrees(new Uint8Array(), tile, frame), []);
});

test('a slimmer piece reads the same, without the layers and names nobody asks for', () => {
    const layer = (name, keys, values, features) => (_, pbf) => {
        pbf.writeVarintField(15, 2);
        pbf.writeStringField(1, name);
        for (const { type, tags, shape } of features) pbf.writeMessage(2, (__, to) => { to.writeVarintField(1, 77); to.writePackedVarint(2, tags); to.writeVarintField(3, type); to.writePackedVarint(4, shape); }, null);
        for (const key of keys) pbf.writeStringField(3, key);
        for (const value of values) pbf.writeMessage(4, (__, to) => (typeof value === 'number' ? to.writeVarintField(5, value) : to.writeStringField(1, value)), null);
        pbf.writeVarintField(5, 4096);
    };
    const pbf = new PbfWriter(), square = [9, 20, 20, 26, 200, 0, 0, 200, 199, 0, 15], dot = [9, 60, 60];
    pbf.writeMessage(3, layer('building', ['name:xx', 'render_height'], ['long name', 9], [{ type: 3, tags: [0, 0, 1, 1], shape: square }]), null);
    pbf.writeMessage(3, layer('housenumber', ['housenumber'], ['12 a'], [{ type: 1, tags: [0, 0], shape: dot }]), null);
    pbf.writeMessage(3, layer('poi', ['class', 'name', 'name:xx', 'rank'], ['school', 'Schule', 'other', 3], [{ type: 1, tags: [2, 2, 0, 0, 1, 1, 3, 3], shape: dot }]), null);
    const bytes = pbf.finish(), wanted = { ...WANTED, ...WANTED_NAMES }, tile = { x: 8700, y: 5680, z: 14 }, frame = createFrame({ lat: 48, lon: 11 });
    const less = slimTile(bytes, wanted), things = decodeTile(less, tile, frame, wanted);
    assert.deepEqual(things, decodeTile(bytes, tile, frame, wanted));
    assert.deepEqual(things.map(({ layer: name, props }) => [name, props]), [['building', { render_height: 9 }], ['poi', { rank: 3, name: 'Schule' }]]);
    assert.ok(less.length < bytes.length && !Buffer.from(less).includes('housenumber') && !Buffer.from(less).includes('other'));
});

test('what lies in the game’s own map is never fetched; beyond its edge it is', async (t) => {
    const asked = [];
    t.mock.method(globalThis, 'fetch', async (address) => { asked.push(address); return { ok: true, status: 200, arrayBuffer: async () => new ArrayBuffer(1) }; });
    const place = { lat: 48, lon: 11 }, at = tileAt(place.lat, place.lon, 14), edge = Math.floor(at.x), there = [];
    const store = createTileStore({ template: async () => '{z}/{x}/{y}', zoom: 14, decode: () => 'fetched', own: async ({ x }) => (x <= edge ? 'own' : undefined), frame: createFrame(place), onTile: (tile, content) => there.push([tile.x, content]) });
    store.around(place.lat, place.lon, 2500);
    await new Promise((resolve) => setTimeout(resolve, 20));
    assert.ok(there.some(([, content]) => content === 'own') && there.some(([, content]) => content === 'fetched'));
    for (const [x, content] of there) assert.equal(content, x <= edge ? 'own' : 'fetched');
    const before = asked.length;
    store.again();
    await new Promise(setImmediate);
    assert.equal(asked.length, before * 2, 'only the fetched ones are asked for again');
});

test('the file that comes with the game knows the start place and stays small enough to be kept', async () => {
    const file = new URL('../public/map/town.bin', import.meta.url), area = await opened(readFileSync(file)), frame = createFrame(TEST_START);
    assert.ok(statSync(file).size < 10_000_000);
    const piece = (set, zoom) => { const { x, y } = tileAt(TEST_START.lat, TEST_START.lon, zoom); return { tile: { x: Math.floor(x), y: Math.floor(y), z: zoom }, bytes: area.piece(set, Math.floor(x), Math.floor(y)) }; };
    const map = piece('map', PIECE_ZOOM), things = decodeTile(await map.bytes, map.tile, frame, { ...WANTED, ...WANTED_NAMES });
    for (const layer of ['building', 'transportation', 'transportation_name', 'poi']) assert.ok(things.some((one) => one.layer === layer), layer);
    const trees = piece('trees', TREE_ZOOM);
    assert.ok(readTrees(await trees.bytes, trees.tile, frame).length > 5);
    assert.equal(Buffer.from((await piece('heights', HEIGHT_ZOOM).bytes).subarray(8, 12)).toString(), 'WEBP');
});
