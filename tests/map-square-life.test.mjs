// What stands on paved squares and in courtyards: on the paving, clear of ways, houses and places, the same every time.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { placeAt } from '../src/map/three/box.js';
import { createBuilder } from '../src/map/three/builder.js';
import { createFrame } from '../src/map/tiles/frame.js';
import { distanceToLine } from '../src/map/tiles/ask.js';
import { groundOf } from '../src/map/three/ground.js';
import { blocksOf, raiseBlock } from '../src/map/three/houses.js';
import { SHELTERED } from '../src/map/three/marks.js';
import { signedArea } from '../src/map/three/rings.js';
import { squareLife } from '../src/map/three/square-life.js';
import { SQUARE_THINGS, addSquareThing, treeOf } from '../src/map/three/square-things.js';

const frame = createFrame({ lat: 48, lon: 11 }), piece = [0, 0, 400, 400];
const rect = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
const boxOf = (ring) => [Math.min(...ring.map((p) => p[0])), Math.min(...ring.map((p) => p[1])), Math.max(...ring.map((p) => p[0])), Math.max(...ring.map((p) => p[1]))];
const area = (layer, named, rings, props = {}) => ({ layer, class: named, kind: 'area', parts: [rings], box: boxOf(rings[0]), props });
const line = (points, props = {}) => ({ layer: 'transportation', class: 'path', kind: 'line', parts: [points], box: boxOf(points), props });
const square = (x, y, w, h, more = {}) => area('transportation', 'path', [rect(x, y, w, h)], { subclass: 'pedestrian', ...more });
const corners = (things) => things.flatMap((one) => one.parts[0][0]);
const within = ([px, py], [x, y, w, h], gap = 0) => px >= x + gap && px <= x + w - gap && py >= y + gap && py <= y + h - gap;

test('a large square has a well and other things, all of them on it, none on another', () => {
    const life = squareLife([square(50, 50, 60, 40)], piece, frame);
    assert.ok(life.length >= 4 && life.filter((one) => one.props.thing === 'well').length === 1, life.map((one) => one.props.thing).join());
    for (const point of corners(life)) assert.ok(within(point, [50, 50, 60, 40], 1), `${point}`);
    const middles = life.map(({ box }) => [(box[0] + box[2]) / 2, (box[1] + box[3]) / 2]);
    middles.forEach((a, i) => middles.slice(0, i).forEach((b) => assert.ok(Math.hypot(a[0] - b[0], a[1] - b[1]) > 7)));
    assert.deepEqual(squareLife([square(50, 50, 60, 40)], piece, frame), life);
});

test('ways, houses and the places of the map stay free', () => {
    const way = [[40, 70], [120, 72]], house = area('building', undefined, [rect(60, 52, 12, 9)], { render_height: 8 }), bush = { layer: 'poi', class: 'shop', kind: 'point', parts: [[95, 60]], box: [95, 60, 95, 60], props: {} };
    const life = squareLife([square(50, 50, 60, 40), line(way), house, bush], piece, frame);
    assert.ok(life.length > 0);
    for (const point of corners(life)) {
        assert.ok(distanceToLine(...point, way) > 1.6);
        assert.ok(!within(point, [60, 52, 12, 9]));
    }
    for (const { box } of life) assert.ok(Math.hypot((box[0] + box[2]) / 2 - 95, (box[1] + box[3]) / 2 - 60) >= 6);
});

test('platforms, small squares and bridges stay empty; a courtyard has no well', () => {
    assert.equal(squareLife([square(50, 50, 60, 40, { subclass: 'platform' }), square(150, 50, 9, 9), area('transportation', 'bridge', [rect(200, 50, 60, 40)])], piece, frame).length, 0);
    const life = squareLife([area('building', undefined, [rect(50, 50, 70, 70), rect(65, 65, 40, 40)], { render_height: 9 })], piece, frame);
    assert.ok(life.length > 0 && life.every((one) => one.props.thing !== 'well'));
    for (const point of corners(life)) assert.ok(within(point, [65, 65, 40, 40], 1));
});

test('a square in two pieces is filled by each up to the edge, with one well', () => {
    let wells = 0;
    for (const edges of [[0, 0, 80, 400], [80, 0, 400, 400]]) {
        const life = squareLife([square(50, 50, 60, 40)], edges, frame);
        for (const [x] of corners(life)) assert.ok(x > edges[0] && x < edges[2]);
        wells += life.filter((one) => one.props.thing === 'well').length;
    }
    assert.equal(wells, 1);
});

test('they are built with the houses, but are none: no strip around them, their own shadow, a tree on the deck', () => {
    const things = [square(50, 50, 80, 60)], life = squareLife(things, piece, frame), blocks = blocksOf([...things, ...life], piece);
    assert.equal(blocks.flatMap((block) => block.houses).length, 0);
    const furniture = blocks.flatMap((block) => block.furniture);
    assert.equal(furniture.length, life.length);
    assert.ok(furniture.every((one) => one.rings[0].length >= 4 && one.height === SQUARE_THINGS[one.thing].high && Math.abs(signedArea(one.rings[0])) > 5));
    assert.equal(groundOf([...things, ...life]).positions.length, groundOf(things).positions.length);
    const raised = blocks.map((block) => raiseBlock(block, frame));
    for (const { positions, stands, indices, edging } of raised) {
        assert.equal(stands.length / 2, positions.length / 3);
        assert.equal(edging.stands.length / 2, edging.positions.length / 3);
        assert.ok(positions.every(Number.isFinite) && indices.length / 3 < 9000);
        for (let i = 2; i < positions.length; i += 3) assert.ok(positions[i] >= -0.6 && positions[i] < 4, `height ${positions[i]}`);
    }
    assert.equal(raised.flatMap((one) => one.trees).length, furniture.filter((one) => one.thing === 'seats').length);
    assert.equal(treeOf({ thing: 'well', at: [0, 0], pick: 3 }), null);
});

test('no snow falls on the fruit of a stall, for it stands under the cloth; the cloth itself and all other things lie in the open', () => {
    const dry = (kind) => {
        const builder = createBuilder({ colors: true, surfaces: true, marks: true });
        builder.mark(3, 1, 4, 2); // a wall came before it
        addSquareThing(builder, kind, placeAt([0, 0], [1, 0]), 5, []);
        const { positions, marks } = builder.mesh(), heights = [[], []];
        for (let i = 0; i < positions.length / 3; i++) heights[+SHELTERED.every((byte, n) => marks[i * 4 + n] === byte)].push(positions[i * 3 + 2]);
        return { open: heights[0], dry: heights[1] };
    };
    const stall = dry('stall');
    assert.ok(stall.dry.length && Math.min(...stall.dry) > 0.8 && Math.max(...stall.dry) < 1.2, 'table and crates');
    assert.ok(Math.max(...stall.open) > 2.6, 'the cloth');
    for (const kind of Object.keys(SQUARE_THINGS).filter((one) => one !== 'stall')) assert.equal(dry(kind).dry.length, 0, kind);
});
