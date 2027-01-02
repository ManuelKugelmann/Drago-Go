import test from 'node:test';
import assert from 'node:assert/strict';
import { PbfWriter } from 'pbf';
import { distanceMeters, pointOfTile, tileAt } from '../src/map/geo.js';
import { createFrame } from '../src/map/tiles/frame.js';
import { decodeTile } from '../src/map/tiles/decode.js';
import { comesWithin, distanceToLine, inPolygon, near, sortIntoSquares, thingsUnder, touch } from '../src/map/tiles/ask.js';
import { buffersOf, pack, unpack } from '../src/map/tiles/pack.js';
import { seeded } from './seeded.mjs';

const PLACE = { lat: 48.1517, lon: 11.5923 }; // the English Garden in Munich, a public park

test('the frame: metres east and north of the anchor, and back again', () => {
    const frame = createFrame(PLACE);
    assert.deepEqual(frame.toXY(PLACE.lat, PLACE.lon).map((n) => Math.abs(Math.round(n * 1000))), [0, 0]);
    const there = { lat: 48.1530, lon: 11.5950 };
    const [x, y] = frame.toXY(there.lat, there.lon);
    assert.ok(x > 0 && y > 0, 'east and north are positive');
    assert.ok(Math.abs(Math.hypot(x, y) - distanceMeters(PLACE, there)) < 1, 'a metre is a metre (the round earth and the flat one differ by a third of a percent)');
    const back = frame.toPlace(x, y);
    assert.ok(distanceMeters(back, there) < 0.01);
    const at = tileAt(PLACE.lat, PLACE.lon, 14), tile = frame.ofTile(Math.floor(at.x), Math.floor(at.y), 14);
    const corner = pointOfTile(Math.floor(at.x), Math.floor(at.y), 14), [cx, cy] = frame.toXY(corner.lat, corner.lon);
    assert.ok(Math.abs(tile.left - cx) < 0.01 && Math.abs(tile.top - cy) < 0.01 && tile.left <= 0 && tile.top >= 0);
});

/** A tile with one layer per entry: { name: [{ type, geometry: the numbers of the format, tags: { key: value } }] }. */
function tileOf(layers) {
    const out = new PbfWriter();
    for (const [name, features] of Object.entries(layers)) {
        const keys = [], values = [];
        const at = (list, one) => (list.includes(one) ? list.indexOf(one) : list.push(one) - 1);
        out.writeMessage(3, (_, pbf) => {
            pbf.writeVarintField(15, 2);
            pbf.writeStringField(1, name);
            for (const feature of features) {
                const tags = Object.entries(feature.tags).flatMap(([key, value]) => [at(keys, key), at(values, value)]);
                pbf.writeMessage(2, (__, one) => {
                    one.writePackedVarint(2, tags);
                    one.writeVarintField(3, feature.type);
                    one.writePackedVarint(4, feature.geometry);
                }, null);
            }
            for (const key of keys) pbf.writeStringField(3, key);
            for (const value of values) pbf.writeMessage(4, (__, one) => (typeof value === 'number' ? one.writeVarintField(4, value) : one.writeStringField(1, value)), null);
            pbf.writeVarintField(5, 4096);
        }, null);
    }
    return out.finish();
}
const zig = (n) => (n << 1) ^ (n >> 31);
const move = (x, y) => [(1 << 3) | 1, zig(x), zig(y)];
const line = (...steps) => [((steps.length / 2) << 3) | 2, ...steps.map(zig)];
const CLOSE = (1 << 3) | 7;

test('a tile becomes things in metres, with open rings, holes and only the wanted properties', () => {
    const at = tileAt(PLACE.lat, PLACE.lon, 14), tile = { x: Math.floor(at.x), y: Math.floor(at.y), z: 14 };
    const frame = createFrame(pointOfTile(tile.x, tile.y, 14)); // the anchor is the tile's own upper left corner
    const bytes = tileOf({
        building: [{ type: 3, tags: { render_height: 9, colour: 'red' }, geometry: [
            ...move(100, 100), ...line(100, 0, 0, 100, -100, 0), CLOSE,
            ...move(20, -80), ...line(0, 60, 60, 0, 0, -60), CLOSE // the other way round: a courtyard
        ] }],
        transportation: [{ type: 2, tags: { class: 'path' }, geometry: [...move(0, 0), ...line(4096, 0)] }],
        poi: [{ type: 1, tags: { class: 'bus' }, geometry: move(2048, 2048) }],
        housenumber: [{ type: 1, tags: {}, geometry: move(1, 1) }]
    });
    const things = decodeTile(bytes, tile, frame, { building: ['render_height'], transportation: [], poi: [] });
    assert.deepEqual(things.map((one) => [one.layer, one.class, one.kind]), [['building', undefined, 'area'], ['transportation', 'path', 'line'], ['poi', 'bus', 'point']]);
    const [house, path, stop] = things, step = frame.ofTile(tile.x, tile.y, 14).size / 4096;
    assert.deepEqual(house.props, { render_height: 9 });
    assert.deepEqual(house.parts[0].map((ring) => ring.length), [4, 4], 'outline and courtyard, the first point not repeated');
    assert.ok(Math.abs(house.parts[0][0][0][0] - 100 * step) < 0.01 && Math.abs(house.parts[0][0][0][1] + 100 * step) < 0.01, 'down in the tile is south');
    assert.ok(Math.abs(house.box[2] - 200 * step) < 0.01 && Math.abs(house.box[1] + 200 * step) < 0.01);
    assert.ok(Math.abs(distanceToLine(0, 0, path.parts[0])) < 0.01 && stop.parts.length === 1);
});

test('what a tile packs into one feature comes apart: every house and every way is a thing with its own box', () => {
    const at = tileAt(PLACE.lat, PLACE.lon, 14), tile = { x: Math.floor(at.x), y: Math.floor(at.y), z: 14 }, frame = createFrame(pointOfTile(tile.x, tile.y, 14)), step = frame.ofTile(tile.x, tile.y, 14).size / 4096;
    const things = decodeTile(tileOf({
        building: [{ type: 3, tags: { render_height: 9 }, geometry: [...move(0, 0), ...line(10, 0, 0, 10, -10, 0), CLOSE, ...move(1000, -10), ...line(10, 0, 0, 10, -10, 0), CLOSE] }],
        transportation: [{ type: 2, tags: { class: 'path' }, geometry: [...move(0, 0), ...line(50, 0), ...move(0, 500), ...line(50, 0)] }],
        poi: [{ type: 1, tags: { class: 'bus' }, geometry: [(2 << 3) | 1, ...[5, 5, 9, 9].map(zig)] }]
    }), tile, frame, { building: ['render_height'], transportation: [], poi: [] });
    assert.deepEqual(things.map((one) => [one.kind, one.parts.length]), [['area', 1], ['area', 1], ['line', 1], ['line', 1], ['point', 2]]);
    assert.ok(things.filter((one) => one.kind !== 'point').every(({ box }) => box[2] - box[0] < 51 * step), 'no box from one house to the other');
    assert.ok(things[1].props === things[0].props && things[1].props.render_height === 9);
});

const area = (layer, name, x0, y0, x1, y1) => ({ layer, class: name, kind: 'area', parts: [[[[x0, y0], [x1, y0], [x1, y1], [x0, y1]]]], box: [x0, y0, x1, y1], props: {} });
const way = (name, ...points) => ({ layer: 'transportation', class: name, kind: 'line', parts: [points], box: [Math.min(...points.map((p) => p[0])), Math.min(...points.map((p) => p[1])), Math.max(...points.map((p) => p[0])), Math.max(...points.map((p) => p[1]))], props: {} });

test('what lies under a point: the topmost first, a way also a step beside its middle', () => {
    const things = [area('landuse', 'residential', 0, 0, 100, 100), area('building', undefined, 10, 10, 20, 20), way('path', [0, 50], [100, 50]), { ...area('water', 'pond', 60, 60, 70, 70) }];
    assert.deepEqual(thingsUnder(things, 15, 15).map((one) => one.layer), ['building', 'landuse']);
    assert.deepEqual(thingsUnder(things, 50, 52).map((one) => one.class), ['path', 'residential']);
    assert.deepEqual(thingsUnder(things, 50, 56).map((one) => one.class), ['residential']);
    assert.deepEqual(thingsUnder(things, 65, 65).map((one) => one.class), ['pond', 'residential']);
    assert.deepEqual(thingsUnder(things, 200, 200), []);
    assert.ok(!inPolygon(5, 5, [[[0, 0], [10, 0], [10, 10], [0, 10]], [[4, 4], [6, 4], [6, 6], [4, 6]]]), 'a courtyard is outside');
});

test('what lies around a place: only what comes near enough', () => {
    const things = [way('path', [0, 0], [0, 100]), way('motorway', [5, 0], [5, 100]), way('minor', [300, 0], [300, 100])];
    const count = (gap) => sortIntoSquares(things, [0, 0, 400, 400]).box([20 - gap, 50 - gap, 20 + gap, 50 + gap]).filter((thing) => near(thing.box, 20, 50, gap)).length;
    assert.equal(count(80), 2);
    assert.equal(count(400), 3);
});

test('a piece packed for the way from the worker to the page comes out as it went in', () => {
    const shared = { render_height: 9 }, square = (x, y) => [[x, y], [x + 8.125, y], [x + 8.125, y + 7.3], [x, y + 7.3]];
    const things = [
        { layer: 'building', class: undefined, kind: 'area', parts: [[square(1.7, -3.1), square(3, -1)]], box: [1.7, -3.1, 9.825, 4.2], props: shared },
        { layer: 'building', class: undefined, kind: 'area', parts: [[square(50, 60)]], box: [50, 60, 58.125, 67.3], props: shared },
        { layer: 'transportation', class: 'path', kind: 'line', parts: [[[0, 0], [1 / 3, 2 / 3], [-4, 5]]], box: [-4, 0, 1 / 3, 5], props: { brunnel: 'bridge' } },
        { layer: 'poi', class: 'school', kind: 'point', parts: [[12, 13], [14, 15]], box: [12, 13, 14, 15], props: {} },
        { layer: 'landuse', class: 'park', kind: 'area', parts: [], box: [0, 0, 0, 0], props: {} }
    ];
    const packed = pack(things), sent = structuredClone(packed, { transfer: buffersOf(packed) }), back = unpack(sent);
    assert.equal(packed.points.length, 0, 'handed over, not copied');
    // the shapes last, and from the end, as somebody may ask for them
    const shapes = back.map((_, i) => back[back.length - 1 - i].parts).reverse();
    assert.deepEqual(back.map(({ layer, class: name, kind, box, props }, i) => ({ layer, class: name, kind, parts: shapes[i], box, props })), things);
    assert.equal(back[0].props, back[1].props, 'the houses of one feature still share their properties');
    assert.equal(back[0].parts, back[0].parts, 'a shape is made once');
    assert.deepEqual(unpack(pack([])), []);
});

test('whether a line comes near is the same as measuring how far it is', () => {
    const random = seeded(5), at = () => random() * 100;
    let near = 0;
    for (let n = 0; n < 3000; n++) {
        const line = Array.from({ length: 2 + (n % 5) }, () => [at(), at()]), x = at(), y = at(), metres = random() * 30;
        assert.equal(comesWithin(x, y, line, metres), distanceToLine(x, y, line) < metres);
        assert.equal(comesWithin(x, y, line, metres, true), distanceToLine(x, y, [...line, line[0]]) < metres);
        near += comesWithin(x, y, line, metres);
    }
    assert.ok(near > 300 && near < 2700, 'both answers come up');
});

test('what lies in a box: each thing once, of one layer or of all, and none is missed', () => {
    const random = seeded(8), things = Array.from({ length: 300 }, (_, i) => {
        const x = random() * 400, y = random() * 400, wide = random() * (i % 10 ? 20 : 250), high = random() * (i % 10 ? 20 : 250);
        return { layer: i % 3 ? 'building' : 'transportation', class: 'path', kind: i % 3 ? 'area' : 'line', box: [x, y, x + wide, y + high], parts: [] };
    });
    const squares = sortIntoSquares(things, [0, 0, 400, 400]);
    for (let n = 0; n < 300; n++) {
        const x = random() * 400, y = random() * 400, box = [x, y, x + random() * 120, y + random() * 120], all = things.filter((one) => touch(one.box, box));
        for (const layer of [null, 'building']) {
            const found = squares.box(box, layer), wanted = all.filter((one) => !layer || one.layer === layer);
            assert.equal(found.length, wanted.length);
            assert.deepEqual(new Set(found), new Set(wanted));
        }
    }
});
