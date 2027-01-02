// The order in which the 3D map is built (three/land.js), and what the page knows of it (tiles/known.js). Made-up places.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { tileAt } from '../src/map/geo.js';
import { PIECE_ZOOM, TREE_ZOOM, createLand, packed } from '../src/map/three/land.js';
import { FETCH_M, HOUSES_M } from '../src/map/three/scale.js';
import { SQUARE_M } from '../src/map/three/squares.js';
import { createFrame } from '../src/map/tiles/frame.js';
import { createKnown, edgesOf } from '../src/map/tiles/known.js';

const HERE = { lat: 48, lon: 11 };
const frame = createFrame(HERE);
const tileOf = (zoom, dx = 0) => { const at = tileAt(HERE.lat, HERE.lon, zoom); return { x: Math.floor(at.x) + dx, y: Math.floor(at.y), z: zoom }; };
const box = (x, y, side) => [x, y, x + side, y + side];
const square = (x, y, side) => [[x, y], [x + side, y], [x + side, y + side], [x, y + side]];
const area = (layer, kind, x, y, side, props = {}) => ({ layer, class: kind, kind: 'area', parts: [[square(x, y, side)]], box: box(x, y, side), props });
const house = (x, y) => area('building', undefined, x, y, 10, { render_height: 6 });

/** A land with one piece around the child: a meadow and houses every 60 m. */
function made(options = { counted: true }) {
    const sent = [], land = createLand(frame, options, (message) => sent.push(message));
    const tile = tileOf(PIECE_ZOOM), [x0, y0, x1, y1] = edgesOf(tile, frame, PIECE_ZOOM);
    const things = [area('landcover', 'grass', x0, y0, x1 - x0)];
    for (let x = x0 + 5; x < x1; x += 60) for (let y = y0 + 5; y < y1; y += 60) things.push(house(x, y));
    land.around(HERE.lat, HERE.lon);
    land.addPiece(tile, things, [{ layer: 'transportation_name', class: 'minor', kind: 'line', parts: [[[-200, 20], [200, 20]]], props: { name: 'Drachenweg' } }]);
    return { land, sent, tile, things, all() { while (land.step()); return sent; } };
}
/** The middle of a block of houses, from the child. */
const middle = ({ mesh: { positions } }) => { let x = 0, y = 0; for (let i = 0; i < positions.length; i += 3) { x += positions[i]; y += positions[i + 1]; } return Math.hypot(x, y) / (positions.length / 3); };

test('land: one thing at a time, from near to far, and no house before the ground under it', () => {
    const { land, sent, all } = made();
    assert.equal(sent.length, 0, 'nothing is built before its turn');
    // first the piece is prepared, then its squares follow
    land.step();
    land.step();
    assert.deepEqual(sent.map((one) => one.what), ['ground']);
    assert.ok(sent[0].x <= 0 && sent[0].x + SQUARE_M > 0 && sent[0].y <= 0 && sent[0].y + SQUARE_M > 0, 'the square under the child comes first');
    all();
    const order = sent.map((one) => one.what);
    assert.ok(order.indexOf('block') < order.lastIndexOf('ground'), 'the houses close by do not wait for fields far away');
    sent.forEach((one, n) => {
        if (one.what !== 'block') return;
        const there = new Set(sent.slice(0, n).filter(({ what }) => what === 'ground').map(({ x, y }) => `${x} ${y}`)), { positions } = one.mesh;
        for (let i = 0; i < positions.length; i += 3) {
            const [x, y] = [positions[i], positions[i + 1]].map((value) => Math.floor(value / SQUARE_M) * SQUARE_M);
            if (sent.some((other) => other.what === 'ground' && other.x === x && other.y === y)) assert.ok(there.has(`${x} ${y}`), 'the ground under a house is there first');
        }
    });
    assert.ok(sent.filter((one) => one.what === 'ground').every((one) => Math.hypot(Math.max(one.x, 0, -one.x - SQUARE_M), Math.max(one.y, 0, -one.y - SQUARE_M)) <= FETCH_M));
    const blocks = sent.filter((one) => one.what === 'block'), far = blocks.map(middle);
    assert.ok(blocks.length > 5);
    // a block is 160 m wide: its houses may lie that much off its middle
    for (let i = 1; i < far.length; i++) assert.ok(far[i] > far[i - 1] - 160, `${far[i - 1]} before ${far[i]}`);
    assert.ok(Math.max(...far) < HOUSES_M + 120);
    assert.equal(land.step(), false);
});

test('land: walking on builds what comes near and takes down what is left behind, each once', () => {
    const { land, sent, all } = made();
    all();
    const built = () => sent.filter((one) => one.what === 'block' || one.what === 'ground'), first = new Set(built().map((one) => one.key));
    sent.length = 0;
    const there = frame.toPlace(1100, 0);
    land.around(there.lat, there.lon);
    all();
    const dropped = sent.filter((one) => one.what === 'drop').map((one) => one.key);
    assert.ok(dropped.length > 0 && dropped.every((key) => first.has(key)));
    assert.equal(new Set(dropped).size, dropped.length);
    assert.ok(built().length > 0 && built().every((one) => !first.has(one.key) || dropped.includes(one.key)));
});

test('land: a forgotten piece is taken down with all that stands on it', () => {
    const { land, sent, tile, all } = made();
    const piece = `piece ${tile.x}/${tile.y}`;
    assert.ok(all().filter((one) => one.what === 'block' || one.what === 'ground').every((one) => one.key.startsWith(`${piece} `)));
    sent.length = 0;
    land.dropPiece(tile);
    assert.deepEqual(all().filter((one) => one.what !== 'grove'), [{ what: 'drop', key: piece }, { what: 'signs', list: [] }]);
});

test('land: small plants follow the child, but not at every step; counted trees are planted once', () => {
    const { land, sent, all } = made();
    land.addTrees(tileOf(TREE_ZOOM), Array.from({ length: 60 }, (_, i) => ({ parts: [[i - 30, 3]], props: { hoehe: '12', nicht_im_wald: 'ja' } })));
    // the counted trees come in several groves
    const groves = () => [...new Set(sent.filter((one) => one.what === 'grove').map((one) => one.key.split(' ')[0]))].sort();
    all();
    assert.deepEqual(groves(), ['small', 'wood']);
    assert.ok(sent.filter((one) => one.what === 'grove').every((one) => one.spots instanceof Float32Array && one.spots.length > 0 && one.spots.length % 4 === 0));
    sent.length = 0;
    const walk = (metres) => { const to = frame.toPlace(metres, 0); land.around(to.lat, to.lon); all(); };
    walk(10);
    assert.deepEqual(groves(), []);
    walk(60);
    assert.deepEqual(groves(), ['small']);
});

test('land: the street signs around the child are told once, and again only when others stand there', () => {
    const { land, sent, all } = made(), signs = () => sent.filter((one) => one.what === 'signs');
    all();
    assert.equal(signs().length, 1);
    assert.ok(signs()[0].list.length > 0 && signs()[0].list.every((one) => one.name === 'Drachenweg'));
    const walk = (metres) => { const to = frame.toPlace(0, metres); land.around(to.lat, to.lon); all(); };
    walk(-70);
    assert.equal(signs().length, 1);
    walk(-900);
    assert.deepEqual(signs().at(-1).list, []);
});

test('land: where nobody has counted the trees they are strewn', () => {
    const { all } = made({ counted: false });
    assert.ok(all().some((one) => one.what === 'grove' && one.key === 'strewn'));
});

test('packed: a byte per colour, short indices for a small mesh', () => {
    const mesh = packed({ positions: new Float32Array(9), colors: Float32Array.of(0, 0.5, 1, 1, 1, 1, 0, 0, 0), uvs: new Float32Array(6), surfaces: new Uint8Array(3), stands: new Float32Array(6), indices: Uint32Array.of(0, 1, 2) });
    assert.deepEqual([...mesh.colors], [0, 128, 255, 255, 255, 255, 0, 0, 0]);
    assert.ok(mesh.indices instanceof Uint16Array);
});

test('known: the same answer as asking every thing, and null where the piece is missing', () => {
    const { tile, things } = made(), known = createKnown(frame, PIECE_ZOOM);
    assert.equal(known.near(HERE.lat, HERE.lon), null);
    known.add(tile, things);
    assert.ok(known.has(HERE.lat, HERE.lon));
    for (const one of things.slice(1, 40)) {
        const inside = frame.toPlace(one.box[0] + 5, one.box[1] + 5), near = known.near(inside.lat, inside.lon);
        assert.ok(near.includes(one) && near.includes(things[0]) && near.length < things.length / 4);
    }
    for (const gap of [1, 30, 200, 900]) {
        const [x, y] = [things[7].box[0], things[7].box[1]], close = ({ box }) => x >= box[0] - gap && x <= box[2] + gap && y >= box[1] - gap && y <= box[3] + gap;
        for (const layer of new Set(things.map((one) => one.layer))) {
            const wanted = things.filter((one) => one.layer === layer && close(one)), found = known.around(layer, x, y, gap);
            assert.equal(found.length, wanted.length, `${layer} within ${gap} m, each once`);
            assert.ok(wanted.every((one) => found.includes(one)));
        }
    }
    assert.deepEqual(known.around('building', 1e5, 1e5, 50), [], 'no piece there');
    const a = things[7].box, b = things[20].box, [x0, x1] = [a[0], b[0]].sort((p, q) => p - q), [y0, y1] = [a[1], b[1]].sort((p, q) => p - q);
    const lying = known.between('building', [b[0], b[1]], [a[0], a[1]]), wanted = things.filter(({ layer, box }) => layer === 'building' && box[0] <= x1 && box[2] >= x0 && box[1] <= y1 && box[3] >= y0);
    assert.ok(lying.length === wanted.length && wanted.every((one) => lying.includes(one)), 'between two points: what touches the box from one to the other');
    known.drop(tile);
    assert.equal(known.things().length, 0);
});
