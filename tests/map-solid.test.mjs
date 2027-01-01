// The pure parts of the 3D map: the eye, the ground, the houses, the plants. The places are made up.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { VIEW, WAY_M, lessNear, raised, sizesOn } from '../src/map/three/scale.js';
import { UPRIGHT, dragonPoints, eyeOf, firstLook, isFromAbove, pixelsPerMetre, sideways, turnTowards } from '../src/map/three/eye.js';
import { LAND, groundOf } from '../src/map/three/ground.js';
import { blocksOf, raiseBlock, storeyed, wallOf } from '../src/map/three/houses.js';
import { signedArea } from '../src/map/three/rings.js';
import { createBuilder } from '../src/map/three/builder.js';
import { PER_STRIP, STRIPS, addBorder, shoresOf } from '../src/map/three/borders.js';
import { addBridge, bridgesOf, deckAt, shapeOf } from '../src/map/three/bridges.js';
import { fortify } from '../src/map/three/castle.js';
import { addChimneys } from '../src/map/three/chimneys.js';
import { addEdging, roofLines } from '../src/map/three/edging.js';
import { addHouse } from '../src/map/three/house.js';
import { inside } from '../src/map/three/rings.js';
import { TRIMS, facadeOf } from '../src/map/three/facades.js';
import { GABLE, HEWN, STONES } from '../src/map/three/marks.js';
import { besideWays, countedTrees, evenly, strewnTrees } from '../src/map/three/plants.js';
import { smallPlants } from '../src/map/three/small-plants.js';
import { hash } from '../src/map/spawn.js';
import { REPEAT_M, SURFACE } from '../src/map/three/surfaces.js';
import { CELLS, FILES, SHEET_SIDE } from '../src/map/three/sheet-cells.js';
import { TALLER } from '../src/map/three/temple.js';
import { createFrame } from '../src/map/tiles/frame.js';

const HERE = { lat: 48, lon: 11 };
const close = (a, b, by = 1e-6) => assert.ok(Math.abs(a - b) < by, `${a} is not ${b}`);
const view = (more) => ({ x: 10, y: 20, distance: 200, pitch: 60, bearing: 0, ...more });
const square = (x, y, side) => [[x, y], [x + side, y], [x + side, y + side], [x, y + side]];
const area = (layer, kind, rings, props = {}) => ({ layer, class: kind, kind: 'area', parts: [rings], props, box: [0, 1, 2, 3].map((i) => Math[i < 2 ? 'min' : 'max'](...rings[0].map((p) => p[i % 2]))) });

test('eye: it stands behind the child and looks the way the map is turned', () => {
    const north = eyeOf(view()), east = eyeOf(view({ bearing: 90 }));
    close(north.at[0], 10); assert.ok(north.at[1] < 20 && north.at[2] > 0);
    close(east.at[1], 20); assert.ok(east.at[0] < 10);
    close(Math.hypot(north.at[0] - 10, north.at[1] - 20, north.at[2]), 200);
    close(north.right[0], 1); close(east.right[1], -1);
});

test('eye: nearer is larger; a turn takes the short way', () => {
    assert.ok(pixelsPerMetre(100, 45, 800) > pixelsPerMetre(200, 45, 800));
    close(turnTowards(350, 10, 0.5), 360); close(turnTowards(10, 350, 0.5), 0); close(turnTowards(30, 90, 1), 90);
});

test('the first look goes to the nearest dragon, unless one is there to be seen', () => {
    const v = { x: 0, y: 0, bearing: 90 };
    close(sideways(v, 10, 0), 0); close(sideways(v, 0, 10), -90); close(sideways(v, 0, -10), 90);
    const left = { x: 0, y: 50 }, farther = { x: 0, y: 90 }, right = { x: -5, y: -60 }, seen = { x: 3, y: 10, seen: true };
    assert.equal(firstLook(v, [farther, left, seen]), null);
    assert.ok([left, right].includes(firstLook(v, [farther, left, right])));
    assert.equal(firstLook(v, [left, { x: 250, y: 0, seen: true }]), left, 'one that is only a dot in the distance does not count');
    assert.equal(firstLook(v, []), null);
    const hidden = { x: 0, y: 20, seen: true, free: false }, open = { ...farther, free: true };
    assert.equal(firstLook(v, [hidden, open]), open, 'one behind a house does not count while another one stands free');
    assert.equal(firstLook(v, [hidden]), null, 'but it is better than none');
});

test('ground: every vertex has a colour and a stroke, water lies over the meadow', () => {
    const meadow = area('landcover', 'grass', [square(0, 0, 100)]), lake = area('water', 'lake', [square(20, 20, 30)]);
    const mesh = groundOf([lake, meadow]);
    assert.equal(mesh.colors.length, mesh.positions.length);
    assert.equal(mesh.surfaces.length, mesh.positions.length / 3);
    assert.ok(mesh.indices.every((i) => i < mesh.surfaces.length));
    const order = [...mesh.indices].map((i) => mesh.surfaces[i]);
    assert.ok(order.indexOf(SURFACE.grass) < order.indexOf(SURFACE.water), 'the order they come in does not matter');
    assert.equal(LAND.length, 3);
});

test('ground: what runs in a tunnel is not drawn; an empty piece is an empty mesh', () => {
    const stream = (brunnel) => ({ layer: 'waterway', class: 'stream', kind: 'line', parts: [[[0, 0], [50, 0]]], props: { brunnel } });
    assert.equal(groundOf([stream('tunnel')]).indices.length, 0);
    assert.ok(groundOf([stream(undefined)]).indices.length > 0);
    assert.equal(groundOf([]).positions.length, 0);
});

test('houses: each belongs to one piece and one block, and hidden ones stay out', () => {
    const piece = [0, 0, 400, 400], house = (x, y, props) => area('building', undefined, [square(x, y, 10)], { render_height: 6, ...props });
    const blocks = blocksOf([house(10, 10), house(30, 10), house(350, 350), house(-5, 10), house(400, 10), house(50, 50, { hide_3d: true })], piece);
    assert.deepEqual(blocks.map((b) => b.houses.length).sort(), [1, 2]);
    assert.deepEqual([blocks[0].x, blocks[0].y], [80, 80]);
});

test('houses: low ones as they are, tall ones pressed down, and taller stays taller', () => {
    assert.equal(raised(5), 5);
    for (let metres = 1; metres < 80; metres++) assert.ok(raised(metres + 1) > raised(metres));
    assert.ok(raised(20) < 12 && raised(300) <= 32);
    assert.deepEqual([1.5, 2.2, 4.4, 5, 8, 11.6].map(storeyed), [1.5, 3, 3, 6, 9, 12], 'whole storeys, or the windows are cut or stretched');
});

test('houses: the same house looks the same from every start place', () => {
    const colorsFrom = (anchor) => {
        const frame = createFrame(anchor), [x, y] = frame.toXY(48.001, 11.001);
        const [block] = blocksOf([area('building', undefined, [square(x, y, 10)], { render_height: 6 })], [x - 5, y - 5, x + 500, y + 500]);
        return [...raiseBlock(block, frame).colors.slice(0, 12)];
    };
    assert.deepEqual(colorsFrom(HERE), colorsFrom({ lat: 48.003, lon: 11.002 }));
});

test('houses: a real colour of the map shows, softened; what is no colour changes nothing', () => {
    const plain = [0.95, 0.88, 0.75], [r, g, b] = wallOf('#5a81a0', plain);
    assert.ok(b > g && g > r, 'blue stays blue');
    assert.ok(Math.min(...wallOf('black', plain), ...wallOf('#000000', plain)) > 0.35, 'never dark');
    assert.ok(wallOf('white', plain).every((part) => part > 0.8 && part < 0.92), 'white is not glaring');
    for (const none of [undefined, '', '#12', 'plaster']) assert.deepEqual(wallOf(none, plain), plain);
});

test('trees: a slow phone draws the first of a list, and they stand everywhere in the wood', () => {
    const frame = createFrame(HERE), plants = Array.from({ length: 900 }, (_, i) => [(i % 30) * 8, Math.floor(i / 30) * 8, 10, 0]), order = evenly(plants, frame), first = order.slice(0, 270);
    assert.equal(new Set(order).size, plants.length);
    assert.deepEqual(evenly([...plants].reverse(), frame), order, 'whatever order they came in');
    for (let field = 0; field < 9; field++) {
        const here = first.filter(([x, y]) => Math.floor(x / 80) === field % 3 && Math.floor(y / 80) === Math.floor(field / 3)).length;
        assert.ok(here > 15 && here < 48, `field ${field}: ${here} of 100`);
    }
});

test('trees: counted ones are thinned, the same way every time, and none stands in water', () => {
    const frame = createFrame(HERE);
    const tree = (i, props) => ({ parts: [[(i % 30) * 7, Math.floor(i / 30) * 7]], props: { hoehe: '12', nicht_im_wald: 'ja', ...props } });
    const all = Array.from({ length: 600 }, (_, i) => tree(i)), plants = countedTrees(all, frame);
    assert.ok(plants.length > 120 && plants.length < 290, String(plants.length));
    assert.deepEqual(countedTrees(all, frame), plants);
    assert.equal(countedTrees(all.map((one) => ({ ...one, props: { ...one.props, im_wasser: 'ja' } })), frame).length, 0);
    assert.ok(plants.every(([, , height, cell]) => height > 0 && cell < SHEET_SIDE ** 2));
    // along a stream there are twice as many, and those that stood there before still do
    const stream = { layer: 'waterway', kind: 'line', class: 'stream', props: {}, parts: [[[-50, 63], [300, 63]]] }, rows = countedTrees(all, frame, () => [stream]), beside = (list) => list.filter(([, y]) => Math.abs(y - 63) < 14 + 3.4 / 2).length;
    assert.ok(beside(rows) > 1.6 * beside(plants) && rows.length - plants.length === beside(rows) - beside(plants), `${beside(plants)} ${beside(rows)}`);
    assert.ok(plants.every((plant) => rows.some((one) => one[0] === plant[0] && one[1] === plant[1])));
    // leaf trees, even where the survey has tall ones; elsewhere those are conifers
    const tall = all.map((one) => ({ ...one, props: { ...one.props, hoehe: '30' } })), pointed = (list) => list.filter(([, , , cell]) => cell === CELLS.fir || cell === CELLS.spruce).length / list.length;
    const bank = countedTrees(tall, frame, () => [stream]).filter(([, y]) => Math.abs(y - 63) < 15);
    assert.ok(pointed(countedTrees(tall, frame)) === 1 && pointed(bank) < 0.25, String(pointed(bank)));
    assert.ok(bank.every(([, , height, cell]) => ![CELLS.linden, CELLS.oak].includes(cell) || height < 24));
});

test('trees: none has its foot on a way, in the water or in a house', () => {
    const line = (layer, type, points, props = {}) => ({ layer, kind: 'line', class: type, props, parts: [points] }), area = (layer, x, y) => ({ layer, kind: 'area', props: {}, parts: [[[[x, y], [x + 20, y], [x + 20, y + 20], [x, y + 20]]]] });
    const things = [line('transportation', 'secondary', [[-100, 0], [100, 0]]), line('waterway', 'stream', [[-100, 30], [100, 30]]), area('water', 0, 50), area('building', 40, 50)];
    const planted = besideWays([[5, 1, 10, 0], [9, 0, 10, 0], [5, -40, 10, 0], [5, 30.5, 10, 0], [10, 60, 10, 0], [50, 60, 10, 0]], () => things);
    assert.equal(planted.length, 3, 'stream, lake and house have none');
    for (const [, y] of planted) assert.ok(Math.abs(y) > WAY_M.secondary / 2 + 1);
    assert.deepEqual(planted[2], [5, -40, 10, 0], 'where there is room it stays');
    // between two streets with no room left
    assert.equal(besideWays([[0, 3, 10, 0]], () => [line('transportation', 'minor', [[-50, 0], [50, 0]]), line('transportation', 'minor', [[-50, 6], [50, 6]])]).length, 0);
});

test('bushes stand at the walls of houses, outside, and leave the street free', () => {
    const frame = createFrame(HERE), house = { box: [-20, -10, 20, 10], parts: [[[[-20, -10], [20, -10], [20, 10], [-20, 10], [-20, -10]]]] }, land = () => [{ layer: 'landuse', class: 'residential' }];
    const bushes = smallPlants(HERE, 200, frame, land, (layer) => (layer === 'building' ? [house] : []));
    assert.ok(bushes.length >= 2 && bushes.length <= 14, String(bushes.length));
    for (const [x, y] of bushes) assert.ok(Math.abs(x) > 21 || Math.abs(y) > 11);
    assert.equal(smallPlants(HERE, 200, frame, () => [{ layer: 'transportation', class: 'minor' }], (layer) => (layer === 'building' ? [house] : [])).length, 0);
});

test('strewn trees and tufts: only where they may grow', () => {
    const frame = createFrame(HERE), wood = () => [{ layer: 'landcover', class: 'wood' }], road = () => [{ layer: 'transportation', class: 'minor' }, ...wood()];
    assert.ok(strewnTrees(HERE, 200, frame, wood).length > 10);
    assert.equal(strewnTrees(HERE, 200, frame, road).length, 0);
    assert.equal(strewnTrees(HERE, 200, frame, () => null).length, 0, 'not loaded yet');
    const tufts = smallPlants(HERE, 150, frame, () => [{ layer: 'landcover', class: 'grass' }]);
    assert.ok(tufts.length > 5 && tufts.every(([x, y]) => Math.hypot(x, y) < 230));
    const floor = smallPlants(HERE, 150, frame, wood);
    assert.ok(floor.length > 5 && floor.every(([, , , cell]) => [CELLS.fern, CELLS.shrub].includes(cell)));
    assert.equal(smallPlants(HERE, 150, frame, road).length, 0);
});

test('reeds: along the bank of a pond and of a stream, never where a piece of the map ends in the water or on a bridge', () => {
    const frame = createFrame(HERE), pond = area('water', 'river', [[...square(-60, -40, 80), [-60, -40]]]);
    const stream = { layer: 'waterway', class: 'stream', kind: 'line', parts: [[[60, -150], [60, 150]]], props: {}, box: [60, -150, 60, 150] };
    const wet = (x, y) => x > -60 && x < 20 && y > -40 && y < 40;
    // west of -60 the lake goes on in the next piece; a road crosses the stream at 0
    const under = (lat, lon) => { const [x, y] = frame.toXY(lat, lon); return [{ layer: wet(x, y) || x <= -60 ? 'water' : Math.abs(x - 60) < 1.7 ? 'waterway' : Math.abs(y) < 5 ? 'transportation' : 'landcover', class: 'farmland' }]; };
    const reeds = smallPlants(HERE, 200, frame, under, (layer) => ({ water: [pond], waterway: [stream] })[layer] ?? []);
    assert.ok(reeds.length > 20 && reeds.every(([, , , cell]) => cell === CELLS.reeds));
    const atPond = reeds.filter(([x]) => x < 40), atStream = reeds.filter(([x]) => x > 40);
    assert.ok(atPond.length > 8 && atStream.length > 8);
    for (const [x, y] of atPond) assert.ok(wet(x, y) && (x > -58 || Math.abs(y) > 37), `${x} ${y}`);
    for (const [x, y] of atStream) assert.ok(Math.abs(Math.abs(x - 60) - 1) < 0.7 && Math.abs(y) > 4, `${x} ${y}`);
    assert.deepEqual(smallPlants(HERE, 200, frame, under, (layer) => ({ water: [pond], waterway: [stream] })[layer] ?? []), reeds);
});

test('edge of a wood: bushes close it, behind the way that runs along it, and none where a piece of the map ends in the wood', () => {
    const frame = createFrame(HERE), wood = { ...area('landcover', 'wood', [[...square(-100, -100, 100), [-100, -100]]]), box: [-100, -100, 0, 0] };
    // to the west the wood goes on in the next piece, along the south runs a way; to the north and the east lies a field
    const under = (lat, lon) => { const [x, y] = frame.toXY(lat, lon); return y > -106 && y < -97 ? [{ layer: 'transportation', class: 'minor' }, ...(y > -100 && x < 0 ? [{ layer: 'landcover', class: 'wood' }] : [])] : [{ layer: 'landcover', class: x < 0 && y < 0 && y > -100 ? 'wood' : 'farmland' }]; };
    const at = (x0, x1, y0, y1) => smallPlants(HERE, 200, frame, under, (layer) => (layer === 'landcover' ? [wood] : [])).filter(([x, y, , cell]) => [CELLS.bush, CELLS.roses].includes(cell) && x > x0 && x < x1 && y > y0 && y < y1);
    // of some twenty spots on either side three in four have a plant, and every other one of those is a bush or a rose
    const north = at(-95, -5, -4, 4).length, east = at(-4, 4, -90, -5).length;
    assert.ok(north > 2 && east > 2 && north + east > 8, `${north} ${east}`);
    assert.equal(at(-104, -96, -90, -10).length, 0, 'no edge in the middle of the wood');
    assert.equal(at(-95, -5, -106, -97).length, 0, 'none on the way');
    assert.ok(at(-95, -5, -97, -88).length > 3, 'but behind it');
});

test('picture sheet: every plant has a cell of its own and a file', () => {
    const cells = Object.values(CELLS);
    assert.equal(new Set(cells).size, cells.length);
    assert.ok(cells.every((cell) => cell < SHEET_SIDE ** 2));
    assert.deepEqual(Object.keys(FILES), Object.keys(CELLS));
});

test('houses: a building people walk over lies under the ground and is not raised; a real house stays', () => {
    const piece = [0, 0, 1000, 1000], building = (props) => area('building', undefined, [square(100, 100, 50)], props);
    const way = (props = {}, y = 125) => ({ layer: 'transportation', class: 'path', kind: 'line', parts: [[[80, y], [170, y]]], props });
    const count = (...things) => blocksOf(things, piece).reduce((sum, block) => sum + block.houses.length, 0);
    assert.equal(count(building({ render_height: 5 }), way()), 0);
    assert.equal(count(building({ render_height: 5 })), 1);
    assert.equal(count(building({ render_height: 5 }), way({}, 160)), 1, 'the way runs beside it');
    assert.equal(count(building({ render_height: 12 }), way()), 1, 'somebody has measured it');
    for (const props of [{ brunnel: 'tunnel' }, { brunnel: 'bridge' }, { subclass: 'corridor' }]) assert.equal(count(building({ render_height: 5 }), way(props)), 1);
});

test('houses: a part above the ground stands where the part under it does, so a slope does not tear them apart', () => {
    const piece = [0, 0, 1000, 1000], part = (x, y, size, height, base) => area('building', undefined, [square(x, y, size)], { render_height: height, render_min_height: base });
    const houses = (...things) => blocksOf(things, piece).flatMap((block) => block.houses);
    const of = (all, base) => all.find((one) => one.base === base).stand;
    // a hall, a tower at its corner that begins on the roof, and a top on the tower; told in any order
    const all = houses(part(104, 104, 4, 8, 7), part(100, 100, 40, 6, 0), part(102, 102, 10, 7, 6));
    assert.deepEqual(of(all, 0), [120, 120]);
    assert.deepEqual(of(all, 6), [120, 120]);
    assert.deepEqual(of(all, 7), [120, 120]);
    // nothing under it: its own middle; and a neighbour is not under it
    assert.deepEqual(of(houses(part(300, 300, 10, 8, 5), part(320, 300, 10, 5, 0)), 5), [305, 305]);
});

test('houses: what stands inside a larger one and is not higher is drawn only once', () => {
    const piece = [0, 0, 1000, 1000], part = (x, y, size, height, base = 0) => area('building', undefined, [square(x, y, size)], { render_height: height, render_min_height: base });
    const sizes = (...things) => blocksOf(things, piece).flatMap((block) => block.houses).map(({ rings: [ring] }) => ring[1][0] - ring[0][0]).sort((a, b) => a - b);
    assert.deepEqual(sizes(part(100, 100, 60, 11), part(100, 100, 20, 4), part(130, 120, 20, 11)), [60], 'a school and its parts');
    assert.deepEqual(sizes(part(100, 100, 60, 11), part(110, 110, 20, 25)), [20, 60], 'a higher part looks out');
    assert.deepEqual(sizes(part(100, 100, 60, 11), part(110, 110, 20, 14, 11)), [20, 60], 'one on the roof');
    assert.deepEqual(sizes(part(100, 100, 60, 11), part(160, 100, 20, 4), part(80, 100, 20, 4)), [20, 20, 60], 'neighbours, wall to wall');
    assert.deepEqual(sizes(part(100, 100, 20, 8), part(100, 100, 20, 8)), [20], 'the same house twice');
    const court = area('building', undefined, [square(100, 100, 60), square(110, 110, 40)], { render_height: 11 });
    assert.deepEqual(sizes(court, part(120, 120, 20, 4)), [20, 60], 'a shed in the courtyard');
});

test('houses: a tower top without its tower gets walls down to the ground, an archway stays open', () => {
    const piece = [0, 0, 1000, 1000], part = (x, size, props) => area('building', undefined, [square(x, 100, size)], props), outline = part(90, 60, { hide_3d: true, render_height: 30 });
    const base = (...things) => blocksOf(things, piece).flatMap((block) => block.houses)[0].base;
    assert.equal(base(outline, part(100, 6, { render_height: 30, render_min_height: 7 })), 0);
    assert.equal(base(outline, part(100, 6, { render_height: 9, render_min_height: 4 })), 4, 'an archway');
    assert.equal(base(part(100, 6, { render_height: 30, render_min_height: 7 })), 7, 'a bridge between two houses');
});

test('towers: a tall slender building ends in a point at its height, only its topmost part; halls, blocks and houses do not', () => {
    const piece = [0, 0, 1000, 1000], part = (x, size, height, base = 0) => area('building', undefined, [square(x, 100, size)], { render_height: height, render_min_height: base });
    const spires = (...things) => blocksOf(things, piece).flatMap((block) => block.houses).map((house) => house.top === 'spire');
    assert.deepEqual(spires(part(100, 6, 50)), [true]);
    assert.deepEqual(spires(part(100, 30, 50)), [false], 'a block of flats');
    assert.deepEqual(spires(part(100, 6, 12)), [false], 'a narrow house');
    assert.deepEqual(spires(part(100, 7, 40), part(101, 5, 60, 40)), [false, true]);
    assert.deepEqual(spires(part(100, 6, 50), part(102, 1, 54, 50)), [true, false], 'a cross on the tower');
    const round = area('building', undefined, [[...Array(9).keys()].map((i) => [106 + 7 * Math.cos((i * Math.PI) / 4), 106 + 7 * Math.sin((i * Math.PI) / 4)])], { render_height: 90 });
    assert.equal(blocksOf([round], piece)[0].houses[0].top, 'dome');
    for (const [thing, height, x] of [[part(100, 6, 50), 50, 103], [round, 90, 106]]) {
        const [block] = blocksOf([thing], piece), { positions, stands } = raiseBlock(block, createFrame({ lat: 48.1517, lon: 11.5923 }));
        let tip = 0, at = null;
        for (let i = 0; i < positions.length; i += 3) if (positions[i + 2] > tip) { tip = positions[i + 2]; at = [positions[i], positions[i + 1]]; }
        assert.ok(Math.abs(tip - raised(height)) < 1e-3, 'the tip is at the height');
        assert.ok(Math.abs(at[0] - x) < 1e-3 && positions.every(Number.isFinite) && stands.length / 2 === positions.length / 3);
    }
});

test('churches: the hall under the symbol gets a steep roof up to its height; other houses, faiths and blocks with a chapel stay as they are', () => {
    const piece = [0, 0, 1000, 1000], frame = createFrame({ lat: 48.1517, lon: 11.5923 });
    const rect = (x, y, wide, deep) => [[x, y], [x + wide, y], [x + wide, y + deep], [x, y + deep]];
    const part = (ring, height, base = 0, more = {}) => area('building', undefined, [ring], { render_height: height, render_min_height: base, ...more });
    const symbol = (x, y, subclass = 'christian') => ({ layer: 'poi', class: 'place_of_worship', kind: 'point', parts: [[x, y]], box: [x, y, x, y], props: { subclass } });
    const built = (...things) => blocksOf(things, piece).flatMap((block) => block.houses), tops = (...things) => built(...things).map((house) => house.top);
    const hall = part(rect(100, 100, 40, 16), 30);
    assert.deepEqual(tops(hall), [undefined], 'no symbol, no church');
    assert.deepEqual(tops(hall, symbol(110, 105)), ['nave', 'spire'], 'and a turret on its ridge');
    assert.deepEqual(tops(hall, symbol(110, 90)), [undefined], 'a shrine beside a house');
    assert.deepEqual(tops(hall, symbol(110, 105, 'muslim')), [undefined]);
    assert.deepEqual(tops(part(rect(100, 100, 90, 90), 20), symbol(110, 105)), [undefined], 'a whole block');
    assert.deepEqual(tops(part(rect(100, 100, 6, 6), 60), hall, symbol(120, 105)), ['spire', 'nave']);
    assert.ok(built(part(rect(94, 104, 6, 6), 60), hall, symbol(120, 105)).every((house) => house.church), 'the tower beside it belongs to it');
    assert.ok(built(part(rect(100, 100, 30, 12), undefined), symbol(110, 105))[0].height > 8, 'nobody told its height');
    const [block] = blocksOf([hall, symbol(110, 105)], piece), { positions, surfaces, stands, marks } = raiseBlock(block, frame);
    const heights = [...positions].filter((_, i) => i % 3 === 2);
    // a turret with the look of a temple begins as deep in the roof and ends higher
    const { base, height } = block.houses.find((house) => house.top === 'spire');
    assert.ok(Math.abs(height - raised(30) - 5) < 1e-3 && [1, TALLER].some((part) => Math.abs(Math.max(...heights) - base - (height - base) * part) < 1e-3), 'the ridge is at the height, the turret above it');
    assert.ok(positions.every(Number.isFinite) && stands.length / 2 === surfaces.length && surfaces.includes(SURFACE.church));
    assert.ok(surfaces.every((surface, i) => surface !== SURFACE.wall || (marks[i * 4 + 1] === HEWN && marks[i * 4 + 2] === GABLE)), 'no windows of a dwelling, only cornices of hewn stone');
    // a church drawn in parts, its choir in slices
    const outline = part(rect(100, 100, 60, 16), 30, 0, { hide_3d: true });
    const slices = [[[140, 100], [160, 100], [150, 108]], [[160, 100], [160, 116], [150, 108]], [[160, 116], [140, 116], [150, 108]], [[140, 116], [140, 100], [150, 108]]].map((ring, i) => part(ring, 28 + i * 0.1, i * 6));
    const church = built(outline, hall, ...slices, symbol(110, 105), symbol(150, 104));
    assert.deepEqual(church.map((house) => house.top).sort(), ['nave', 'nave', 'spire'], 'four slices are one choir, and one turret for both symbols');
    const choir = church.filter((house) => house.top === 'nave')[1];
    assert.equal(choir.rings[0].length, 4);
    assert.deepEqual([choir.base, ...choir.stand], [0, 150, 108]);
});

test('aisles: a low part of a church along a higher one gets one slope down from its wall', () => {
    const piece = [0, 0, 1000, 1000], frame = createFrame({ lat: 48.1517, lon: 11.5923 });
    const rect = (x, y, wide, deep) => [[x, y], [x + wide, y], [x + wide, y + deep], [x, y + deep]];
    const part = (ring, height, more = {}) => area('building', undefined, [ring], { render_height: height, ...more });
    const symbol = { layer: 'poi', class: 'place_of_worship', kind: 'point', parts: [[110, 105]], box: [110, 105, 110, 105], props: { subclass: 'christian' } };
    const outline = part(rect(80, 80, 90, 60), 30, { hide_3d: true }), hall = part(rect(100, 100, 40, 14), 30), built = (...things) => blocksOf([outline, hall, symbol, ...things], piece).flatMap((block) => block.houses);
    const lean = (ring, height = 9) => built(part(ring, height)).find((house) => !house.base && Math.abs(house.rings[0][0][0] - ring[0][0]) < 1e-9 && Math.abs(house.rings[0][0][1] - ring[0][1]) < 1e-9).lean;
    const aisle = lean(rect(102, 114, 36, 5));
    assert.deepEqual([aisle.out.map(Math.round), Math.round(aisle.deep)], [[0, 1], 5]);
    assert.deepEqual(lean(rect(102, 94, 36, 6)).out.map(Math.round), [0, -1], 'on the other side');
    for (const [why, ring, height] of [['a wing that goes away from the hall', rect(105, 114, 8, 20)], ['nearly as high', rect(102, 114, 36, 5), 29.9], ['away from the wall', rect(102, 116, 36, 5)], ['only its corner touches', rect(135, 114, 30, 5)], ['a large square wing', rect(105, 114, 14, 13)]]) assert.ok(!lean(ring, height), why);
    // as a mesh: closed towards the hall and away from it, its upper edge at its height, one line of eaves
    const builder = createBuilder({ colors: true }), roof = addHouse(builder, rect(102, 114, 36, 5), [], 9, 0, { wall: [1, 1, 1], roof: [1, 0, 0], church: true, lean: aisle }, 'lean'), { positions } = builder.mesh();
    const heights = [...positions].filter((_, i) => i % 3 === 2), { eaves, verges, ridges } = roofLines(roof.triangles);
    close(Math.max(...heights), 9, 1e-4);
    assert.ok(roof.lid > 5 && roof.lid < 7);
    assert.deepEqual([eaves.length, verges.length, ridges.length], [1, 3, 0], 'the third one is towards the hall: nothing is open where the aisle is longer');
    for (let i = 0; i < positions.length; i += 3) if (positions[i + 2] > roof.lid + 0.1) close(positions[i + 1], 114, 1e-3);
    // on the map the roof of the hall begins where that of the aisle ends, and nothing juts out of it
    const houses = built(part(rect(102, 114, 36, 5), 20)), [nave, side] = ['nave', 'lean'].map((top) => houses.find((house) => house.top === top));
    assert.ok(side.height < nave.height * 0.63 && nave.eaves === side.height);
    const high = createBuilder({ colors: true }), over = addHouse(high, nave.rings[0], [], nave.height, 0, { wall: [1, 1, 1], roof: [1, 0, 0], church: true, eaves: nave.eaves }, 'nave');
    assert.ok(over.lid >= side.height - 1e-6);
    const [block] = blocksOf([outline, hall, symbol, part(rect(102, 114, 36, 5), 9)], piece);
    assert.ok(raiseBlock(block, frame).positions.every(Number.isFinite));
});

test('church towers: a small square house at the wall of a church, of a height nobody told, is its tower', () => {
    const piece = [0, 0, 1000, 1000], frame = createFrame({ lat: 48.1517, lon: 11.5923 });
    const rect = (x, y, wide, deep) => [[x, y], [x + wide, y], [x + wide, y + deep], [x, y + deep]];
    const part = (ring, height) => area('building', undefined, [ring], { render_height: height });
    const symbol = { layer: 'poi', class: 'place_of_worship', kind: 'point', parts: [[110, 105]], box: [110, 105, 110, 105], props: { subclass: 'christian' } };
    const built = (...things) => blocksOf(things, piece).flatMap((block) => block.houses), tops = (...things) => built(...things).map((house) => house.top);
    const hall = part(rect(100, 100, 40, 14), undefined), square = (x, y, side = 6, height) => part(rect(x, y, side, side), height);
    const [nave, tower] = built(hall, square(130, 114), symbol);
    assert.deepEqual([nave.top, tower.top, tower.guessed], ['nave', 'spire', true]);
    assert.ok(tower.height > nave.height * 1.5 && tower.church === nave.church);
    assert.deepEqual(tops(hall, square(130, 106), symbol), ['nave', 'spire'], 'drawn inside the hall');
    assert.deepEqual(tops(hall, square(100, 114), square(134, 114), symbol), ['nave', 'spire', 'spire'], 'a pair');
    assert.deepEqual(tops(hall, square(100, 114, 4), square(130, 114), symbol), ['nave', undefined, 'spire'], 'the larger one of two');
    const eight = Array.from({ length: 8 }, (_, i) => [130 + 3.4 * Math.cos((i * Math.PI) / 4), 117 + 3.4 * Math.sin((i * Math.PI) / 4)]);
    assert.deepEqual(built(hall, part(eight, undefined), symbol).map((house) => [house.top, Boolean(house.guessed)]), [['nave', false], ['dome', false]], 'an octagon');
    // what is none
    for (const [why, ...things] of [['no church', hall, square(130, 114)], ['a height is told', hall, square(130, 114, 6, 8), symbol], ['away from the wall', hall, square(130, 122), symbol], ['a long shed', hall, part(rect(120, 114, 12, 4), undefined), symbol],
        ['a hall of its own', hall, square(130, 114, 9), symbol], ['there is a tower', hall, square(94, 104, 6, 60), square(130, 114), symbol]]) assert.equal(built(...things).filter((house) => house.guessed && things.some((thing) => thing.parts[0].includes(house.rings[0]))).length, 0, why);
    const { positions, stands, surfaces } = raiseBlock(blocksOf([hall, square(130, 114), symbol], piece)[0], frame);
    assert.ok(positions.every(Number.isFinite) && stands.length / 2 === surfaces.length && [1, TALLER].some((part) => Math.abs(Math.max(...positions.filter((_, i) => i % 3 === 2)) - tower.height * part) < 1e-3));
});

test('churches drawn as one outline: a tower at the west end inside it, a turret for a chapel, none where one stands', () => {
    const piece = [0, 0, 1000, 1000], frame = createFrame({ lat: 48.1517, lon: 11.5923 });
    const rect = (x, y, wide, deep) => [[x, y], [x + wide, y], [x + wide, y + deep], [x, y + deep]], part = (ring, height, base = 0) => area('building', undefined, [ring], { render_height: height, render_min_height: base });
    const symbol = (x, y, name) => ({ layer: 'poi', class: 'place_of_worship', kind: 'point', parts: [[x, y]], box: [x, y, x, y], props: { subclass: 'christian', name } });
    const built = (...things) => blocksOf(things, piece).flatMap((block) => block.houses), spires = (...things) => built(...things).filter((house) => house.top === 'spire');
    const [nave, tower] = built(part(rect(100, 100, 40, 14)), symbol(120, 107));
    const xs = tower.rings[0].map((p) => p[0]), ys = tower.rings[0].map((p) => p[1]);
    assert.ok(Math.min(...xs) < 100 && Math.min(...xs) > 99 && Math.max(...xs) < 108, `in the west, a little before the front: ${xs}`);
    assert.ok(Math.abs((Math.min(...ys) + Math.max(...ys)) / 2 - 107) < 1e-6 && Math.min(...ys) > 100 && Math.max(...ys) < 114, 'in the middle of the front');
    assert.ok(tower.height > nave.height * 1.4 && !tower.base && tower.stand === nave.stand, 'on the same floor');
    const [turret] = spires(part(rect(100, 100, 14, 7)), symbol(107, 103));
    assert.ok(turret.base > 0 && Math.abs(signedArea(turret.rings[0])) < 7, 'a chapel has a turret');
    assert.equal(spires(part(rect(100, 100, 40, 14)), part(rect(90, 104, 6, 6), 60), symbol(120, 107)).length, 1, 'there is a tower beside it');
    assert.equal(spires(part(rect(100, 100, 40, 14)), symbol(120, 107), symbol(105, 103)).length, 1, 'two symbols, one church');
    // a large one counts when it is called a church
    const large = part(rect(100, 100, 80, 25));
    assert.deepEqual([symbol(120, 107, 'Sankt Michael'), symbol(120, 107, 'Hauskapelle'), symbol(120, 107)].map((one) => spires(large, one).length), [1, 0, 0]);
    const block = blocksOf([part(rect(100, 100, 40, 14)), symbol(120, 107)], piece)[0], { positions, stands, surfaces } = raiseBlock(block, frame);
    assert.ok(positions.every(Number.isFinite) && stands.length / 2 === surfaces.length);
});

test('walls: every kind comes up, more wood in the south and more timber frames in the north; a told colour is plaster, a large block never of wood, a high house not of logs', () => {
    const count = (place) => { const seen = {}; for (let i = 0; i < 3000; i++) { const { facade } = facadeOf(hash(i, 7, 31), { area: 120, ...place }); seen[facade] = (seen[facade] ?? 0) + 1; } return seen; };
    const south = count({ lat: 47.5 }), middle = count({ lat: 48.2 }), north = count({ lat: 49.9 });
    for (const surface of [SURFACE.wall, SURFACE.timber, SURFACE.lodge, SURFACE.brick, SURFACE.masonry]) for (const seen of [south, middle, north]) assert.ok(seen[surface] > 60, `${surface}`);
    assert.ok(south[SURFACE.lodge] > middle[SURFACE.lodge] && north[SURFACE.timber] > middle[SURFACE.timber]);
    assert.deepEqual(Object.keys(count({ lat: 48.2, colour: '#5a81a0' })), [String(SURFACE.wall)]);
    const large = count({ lat: 47.5, area: 2000 });
    assert.ok(!large[SURFACE.lodge] && !large[SURFACE.timber] && large[SURFACE.brick]);
    const high = count({ lat: 47.5, floors: 3 });
    assert.ok(!high[SURFACE.lodge] && high[SURFACE.timber] && high[SURFACE.brick]);
    const walls = (area) => new Set(Array.from({ length: 3000 }, (_, i) => facadeOf(hash(i, 7, 31), { lat: 48.2, area, floors: 3 })).filter(({ facade }) => facade === SURFACE.wall).map(({ wall }) => String(wall)));
    assert.equal(walls(120).size - walls(2000).size, 1, 'no large block as green as its meadow');
    const both = count({ lat: 47.5, floors: 3, area: 2000 });
    assert.deepEqual(Object.keys(both).map(Number).toSorted((a, b) => a - b), [SURFACE.wall, SURFACE.masonry].toSorted((a, b) => a - b));
    assert.ok(Object.values(SURFACE).every((surface) => REPEAT_M[surface] > 0), 'every surface has a size');
});

test('walls: every point knows how far it is from the corners of its wall, a gable that it is one', () => {
    const piece = [0, 0, 1000, 1000], frame = createFrame({ lat: 48.1517, lon: 11.5923 }), house = area('building', undefined, [[[100, 100], [112, 100], [112, 109], [100, 109]]], { render_height: 6 });
    const { marks, surfaces, positions } = raiseBlock(blocksOf([house], piece)[0], frame), walls = [];
    assert.equal(marks.length, surfaces.length * 4);
    surfaces.forEach((surface, i) => { if (surface !== SURFACE.tiles && surface !== SURFACE.shingles) walls.push([...marks.subarray(i * 4, i * 4 + 4), positions[i * 3 + 2]]); });
    assert.ok(walls.every(([trim]) => trim < TRIMS.length) && new Set(walls.map(([trim]) => trim)).size === 1, 'one colour for all its shutters');
    const upright = walls.filter(([, , wide]) => wide !== GABLE);
    assert.equal(upright.length, 16);
    assert.deepEqual(upright.slice(0, 4).map(([, left, wide]) => [left, wide]), [[0, 4], [4, 4], [4, 4], [0, 4]]);
    assert.ok(upright.every(([, , , high]) => high % STONES === 2), 'two storeys');
    assert.ok(walls.every(([, , wide, , z]) => wide !== GABLE || z >= 6));
});

test('castles: battlements all around, turrets at the corners that point outwards, nothing broken where a wall is short', () => {
    const colours = { wall: [0.9, 0.9, 0.9], facade: SURFACE.masonry, trim: 1, roof: [0.3, 0.5, 0.7] };
    const build = (ring) => { const builder = createBuilder({ colors: true, surfaces: true, marks: true }); fortify(builder, [ring], 9, colours, [1, 0]); return builder.mesh(); };
    const hall = build([[0, 0], [40, 0], [40, 25], [0, 25]]), high = [...hall.positions].filter((_, i) => i % 3 === 2);
    assert.ok(hall.positions.every(Number.isFinite) && Math.max(...high) > 16 && Math.max(...high) < 30);
    // every pointed roof has a pole of four corners and a pennant of three
    const tips = (mesh) => mesh.surfaces.filter((surface) => surface === SURFACE.plain).length / 7;
    assert.equal(tips(hall), 5, 'four turrets and a keep in the middle');
    assert.equal(tips(build([[0, 0], [12, 0], [12, 14], [0, 14]])), 0, 'a small one has battlements only');
    // an L: the inner corner has none
    const angle = build([[0, 0], [60, 0], [60, 20], [20, 20], [20, 60], [0, 60]]);
    angle.surfaces.forEach((surface, i) => { if (surface === SURFACE.shingles) assert.ok(Math.hypot(angle.positions[i * 3] - 20, angle.positions[i * 3 + 1] - 20) > 3); });
    assert.ok(build([[0, 0], [30, 0], [30, 0.2], [30, 20], [0, 20]]).positions.every(Number.isFinite));
    // the merlons are not all of one height, their stones stand out a little, and the same house always looks the same
    const tops = new Set([...build([[0, 0], [12, 0], [12, 14], [0, 14]]).positions].filter((z, i) => i % 3 === 2 && z > 10.2).map((z) => z.toFixed(2)));
    assert.ok(tops.size > 8, String(tops.size));
    assert.deepEqual(hall.positions, build([[0, 0], [40, 0], [40, 25], [0, 25]]).positions);
    // only the outside of a wall is drawn: whatever is nearly level faces up, and the battlements of the south wall face south outside, north inside
    const small = build([[0, 0], [12, 0], [12, 14], [0, 14]]), corner = (i) => [0, 1, 2].map((n) => small.positions[small.indices[i] * 3 + n]);
    for (let i = 0; i < small.indices.length; i += 3) {
        const [p, q, r] = [corner(i), corner(i + 1), corner(i + 2)], [ux, uy, uz, vx, vy, vz] = [...q.map((v, n) => v - p[n]), ...r.map((v, n) => v - p[n])];
        const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, long = Math.hypot(nx, ny, nz);
        if (long < 1e-9) continue;
        assert.ok(nz / long > -0.01, 'nothing faces down');
        const y = (p[1] + q[1] + r[1]) / 3;
        if (Math.abs(ny / long) > 0.99 && y < 1) assert.ok(ny < 0 ? y < 0 : y > 0, `${y} ${ny}`);
    }
    // a town hall of 90 x 60 m stays cheap
    assert.ok(build([[0, 0], [90, 0], [90, 60], [0, 60]]).indices.length / 3 < 1300);
});

test('bridges: over water only, a footway belongs to the road beside it, and the two parts of one that is cut meet', () => {
    const river = { ...area('water', 'river', [square(0, 40, 200)]), parts: [[[[-50, 40], [250, 40], [250, 60], [-50, 60]]]] }, piece = [0, 0, 100, 100], next = [100, 0, 200, 100];
    const way = (line, kind = 'minor', brunnel = 'bridge') => ({ layer: 'transportation', class: kind, kind: 'line', parts: [line], props: { brunnel } });
    const over = way([[30, 35], [30, 65]]), foot = way([[35, 35], [35, 65]], 'path'), dry = way([[60, 5], [60, 25]]), slant = way([[85, 35], [130, 65]]);
    assert.deepEqual(bridgesOf([river, over, foot, dry, way([[70, 35], [70, 65]], 'minor', ''), way([[80, 35], [80, 65]], 'rail')], piece).map(({ line, cut }) => [line[0][0], ...cut]), [[30, false, false]]);
    const [left] = bridgesOf([river, slant], piece), [right] = bridgesOf([river, slant], next);
    assert.deepEqual([left.cut, right.cut], [[false, true], [true, false]]);
    close(left.line.at(-1)[0], 100); close(right.line[0][0], 100); close(left.line.at(-1)[1], right.line[0][1]);
    const raised = (bridge) => { const builder = createBuilder({ colors: true, surfaces: true, marks: true }), stands = []; addBridge(builder, bridge, (x, y) => stands.push(x, y)); return { ...builder.mesh(), stands }; };
    const deck = (mesh, x) => Math.max(...[...mesh.surfaces].flatMap((surface, i) => (surface === SURFACE.paving && Math.abs(mesh.stands[i * 2] - x) < 0.5 ? [mesh.positions[i * 3 + 2]] : [])));
    const [a, b, whole] = [raised(left), raised(right), raised({ line: over.parts[0], width: 7, kind: 'minor' })];
    close(deck(a, 100), deck(b, 100), 0.01);
    // who walks over it stands on the deck, and beside it on the land
    const shape = shapeOf({ line: over.parts[0], width: 7 }), high = (x, y) => deckAt([shape], x, y);
    assert.ok(high(30, 50) > 3 && high(30, 36) < 1 && high(33, 50) === high(30, 50));
    assert.deepEqual([high(34, 50), high(30, 34), high(30, 66), deckAt([], 30, 50)], [0, 0, 0, 0]);
    for (let y = 36; y < 65; y++) assert.ok(Math.abs(high(30, y) - high(30, y - 1)) < 0.8, 'no step');
    assert.ok(deck(a, 85) < 0.2 && deck(b, 130) < 0.2 && deck(a, 100) > 3);
    for (const mesh of [a, b, whole]) assert.ok(mesh.positions.every(Number.isFinite) && mesh.stands.length === mesh.surfaces.length * 2 && mesh.indices.length / 3 < 500);
});

test('borders: strips face up, their own ground lies on the side that is asked for; no shore where two waters touch or a stream flows in', () => {
    const strip = (line, look) => { const builder = createBuilder({ colors: true, surfaces: true }), along = addBorder(builder, line, { wide: 2, strip: STRIPS.bank, color: [1, 1, 1], ...look }); return { ...builder.mesh(), along }; };
    for (const own of [1, -1]) {
        const { positions, indices, along } = strip([[0, 0], [10, 0], [10, 10]], { off: 3, own });
        for (let t = 0; t < indices.length; t += 3) {
            const [p, q, s] = [0, 1, 2].map((k) => [positions[indices[t + k] * 3], positions[indices[t + k] * 3 + 1]]);
            assert.ok((q[0] - p[0]) * (s[1] - p[1]) - (s[0] - p[0]) * (q[1] - p[1]) > 0);
        }
        // to the right of a way to the east is the south
        close(positions[1], -3 - own); close(positions[4], -3 + own);
        assert.ok(along[1] < along[3] && Math.floor(along[1] / PER_STRIP) === STRIPS.bank && Math.floor(along[3] / PER_STRIP) === STRIPS.bank);
    }
    const ring = strip([...square(0, 0, 20), [0, 0]], { off: 0, own: 1 });
    assert.equal(ring.indices.length / 3, 8, 'it closes');
    const lake = area('water', 'river', [square(0, 0, 40)]), beside = area('water', 'river', [square(40, 0, 40)]), stream = { layer: 'waterway', class: 'stream', kind: 'line', parts: [[[20, 80], [20, 20]]], props: {}, box: [20, 20, 20, 80] };
    const shores = shoresOf([lake, beside], [stream]), points = shores.flatMap(({ line }) => line);
    assert.ok(shores.every(({ river }) => river));
    assert.ok(!points.some(([x, y]) => Math.abs(x - 40) < 0.1 && y > 1 && y < 39), 'not between the two');
    assert.ok(!shores.some(({ line }) => line.some(([x, y], i) => i && Math.abs(y - 40) < 0.1 && Math.min(x, line[i - 1][0]) < 20 && Math.max(x, line[i - 1][0]) > 20)), 'the mouth of the stream is open');
    assert.equal(shoresOf([area('water', 'lake', [square(0, 0, 40)])], []).length, 1);
    for (const turned of [square(0, 0, 40), square(0, 0, 40).reverse()]) { const [{ line: [a, b] }] = shoresOf([area('water', 'lake', [turned])], []); assert.ok(inside(...[(a[0] + b[0]) / 2 - (b[1] - a[1]) / 8, (a[1] + b[1]) / 2 + (b[0] - a[0]) / 8], square(0, 0, 40)), 'the water is to the left'); }
});

test('edging: tiles hang over the eaves and the gables of a house with gutters, boards and pipes, one row lies on its ridge, and grass stands at its foot', () => {
    const builder = createBuilder({ colors: true, surfaces: true, marks: true }), look = { wall: [1, 1, 1], roof: [1, 0.5, 0.3] }, house = square(0, 0, 8).map(([x, y]) => [x * 1.75, y]);
    const lines = (kind) => roofLines(addHouse(builder, house, [], 6, 0, look, kind).triangles), [gabled, hipped] = [lines('gabled'), lines('hipped')];
    assert.deepEqual([gabled.eaves.length, gabled.verges.length, gabled.ridges.length], [2, 4, 1]);
    assert.deepEqual([hipped.eaves.length, hipped.verges.length, hipped.ridges.length], [4, 0, 5], 'the hips are ridges, too');
    for (const { a, out } of gabled.verges) assert.ok(a[0] < 7 ? out[0] < -0.99 : out[0] > 0.99, 'out of the house');
    // a corner that goes in has a valley, no ridge
    const bent = [[0, 0], [20, 0], [20, 8], [8, 8], [8, 20], [0, 20]], { ridges, valleys } = roofLines(addHouse(builder, bent, [], 6, 0, look, 'hipped').triangles);
    assert.ok(!ridges.some(({ a, b }) => [a, b].some(([x, y, z]) => Math.hypot(x - 8, y - 8) < 0.1 && z < 0.1)));
    assert.ok(valleys.length > 0 && valleys.some(({ a, b }) => [a, b].some(([x, y, z]) => Math.hypot(x - 8, y - 8) < 0.1 && z < 0.1)) && !gabled.valleys.length && !hipped.valleys.length);
    for (const { down } of valleys) for (const way of down) assert.ok(way[2] > 0, 'from a valley the way goes up');
    assert.equal(addHouse(builder, house, [], 6, 0, look, 'flat'), null);

    const raise = (pick, wall = 6, kind = 'gabled', tight = undefined) => { const edging = createBuilder({ colors: true }), stands = []; addEdging(edging, { outline: house, roof: addHouse(builder, house, [], 6, 0, look, kind), tone: look.roof, wall, floor: [0, 0], pick, tight }, (x, y) => stands.push(x, y)); return { ...edging.mesh(), stands }; };
    for (let pick = 0; pick < 60; pick++) {
        const { positions, uvs, stands, indices } = raise(pick, 6, pick % 2 ? 'gabled' : 'hipped');
        assert.ok(positions.every(Number.isFinite) && stands.length === (positions.length / 3) * 2 && indices.length / 3 < 150);
        for (let i = 0; i < positions.length; i += 3) assert.ok(positions[i] > -1.2 && positions[i] < 15.2 && positions[i + 1] > -1.2 && positions[i + 1] < 9.2 && positions[i + 2] >= 0);
        for (let i = 1; i < uvs.length; i += 2) assert.ok(uvs[i] >= 0 && uvs[i] <= 1);
    }
    // every house has a pipe down to the ground; what stands on another part has none
    const metalAt = ({ positions, uvs }, deep) => { let there = false; for (let i = 0; i < uvs.length; i += 2) { const row = Math.floor((1 - uvs[i + 1]) * 8); if (row === 5 && positions[(i / 2) * 3 + 2] < deep) there = true; } return there; };
    for (let pick = 1; pick < 40; pick++) assert.ok(metalAt(raise(pick), 0.2) && !metalAt(raise(pick, 0), 5));
    for (let pick = 1; pick < 40; pick++) assert.ok(!metalAt(raise(pick, 6, 'gabled', () => true), Infinity), 'no gutter where another part of the house stands close');
    const lowest = (mesh) => Math.min(...mesh.positions.filter((_, i) => i % 3 === 2));
    assert.ok(lowest(raise(1)) === 0 && lowest(raise(1, 0)) > 5, 'no grass on a part that stands on another');
});

test('chimneys: they stand on the roof and look over its ridge; a small roof has none', () => {
    const look = { wall: [1, 1, 1], roof: [1, 0.5, 0.3] }, built = (size, pick) => { const builder = createBuilder({ colors: true, surfaces: true, marks: true }), roof = addHouse(createBuilder({ colors: true, surfaces: true, marks: true }), size, [], 6, 0, look, 'gabled'); addChimneys(builder, roof, pick); return { ...builder.mesh(), top: roof.lid + Math.max(...roof.triangles.flatMap(({ points }) => points.map((p) => p[2]))) }; };
    const house = square(0, 0, 8).map(([x, y]) => [x * 2, y]), seen = new Set();
    for (let pick = 0; pick < 4000; pick += 7) {
        const { positions, indices, top } = built(house, pick);
        seen.add(indices.length / 3);
        for (let i = 0; i < positions.length; i += 3) assert.ok(positions[i] > 0 && positions[i] < 16 && positions[i + 1] > 0 && positions[i + 1] < 8 && positions[i + 2] > 6 && positions[i + 2] < top + 1.5);
        if (positions.length) assert.ok(Math.max(...positions.filter((_, i) => i % 3 === 2)) > top + 1);
    }
    assert.deepEqual([...seen].sort((a, b) => a - b), [0, 18, 36]);
    assert.equal(built(square(0, 0, 6), 3).indices.length, 0);
});

test('large houses: sloped where they are slim, along their walls only where they are wide, flat where they are low or modern', () => {
    const piece = [0, 0, 1000, 1000], frame = createFrame({ lat: 48.1517, lon: 11.5923 });
    const rect = (x, y, wide, deep) => [[x, y], [x + wide, y], [x + wide, y + deep], [x, y + deep]];
    const house = (ring, height) => area('building', undefined, [ring], { render_height: height }), land = (type) => area('landuse', type, [rect(0, 0, 900, 900)]);
    // -> how much of the roof is what, in square metres
    const roof = (...things) => {
        // roof tiles come in two kinds, a flat roof is a terrace where the house is a castle
        const { positions, surfaces: made, indices } = raiseBlock(blocksOf(things, piece)[0], frame), seen = { [SURFACE.tiles]: 0, [SURFACE.lid]: 0 };
        const surfaces = made.map((surface) => (surface === SURFACE.terrace ? SURFACE.lid : surface === SURFACE.shingles ? SURFACE.tiles : surface));
        const level = surfaces.reduce((low, surface, i) => (surface === SURFACE.lid ? Math.min(low, positions[i * 3 + 2]) : low), Infinity);
        for (let i = 0; i < indices.length; i += 3) {
            const [a, b, c] = [0, 1, 2].map((k) => positions.subarray(indices[i + k] * 3, indices[i + k] * 3 + 3));
            if (surfaces[indices[i]] === SURFACE.lid && a[2] > level + 0.01) continue; // the shadow of what stands on it
            if (surfaces[indices[i]] in seen) seen[surfaces[indices[i]]] += Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) / 2;
        }
        return [seen[SURFACE.tiles], seen[SURFACE.lid]].map(Math.round);
    };
    const [sloped, slabs] = roof(house(rect(50, 50, 80, 16), 12));
    assert.ok(sloped === 1280 && slabs < 4, `${sloped} ${slabs}, slabs only on the chimneys`);
    // without the pointed roofs of its turrets
    const flat = (area, [tiles, lid]) => assert.ok(lid === area && tiles < area * 0.25, `${tiles} ${lid}`);
    flat(1280, roof(house(rect(50, 50, 80, 16), 12), land('school')));
    assert.deepEqual(roof(house(rect(50, 50, 80, 16), 12), land('school'), land('residential')), [1280, 0], 'people live there, too');
    assert.deepEqual(roof(house(rect(50, 50, 60, 40), 20)), [60 * 40 - 48 * 28, 48 * 28]);
    flat(2400, roof(house(rect(50, 50, 60, 40), 6)));
    const street = Array.from({ length: 8 }, (_, i) => house(rect(40 + i * 12, 100, 10, 12), 16)), untold = area('building', undefined, [rect(50, 60, 60, 30)], {});
    const highest = (...things) => Math.max(...blocksOf(things, piece).flatMap((block) => block.houses).filter(({ rings: [ring] }) => ring[2][1] === 90).map((one) => one.height));
    assert.equal(highest(untold), 5);
    assert.equal(highest(untold, ...street), raised(16), 'as high as its neighbours');
    assert.equal(highest(untold, land('retail'), ...street), 5);
});

test('dragons are smaller on a large screen, and painted so large that they stay sharp there', () => {
    assert.ok(sizesOn(1440, 900).dragon < sizesOn(360, 780).dragon);
    assert.equal(sizesOn(780, 360), sizesOn(360, 780), 'a phone turned round is still a phone');
    for (const [width, height, ratio] of [[768, 1024, 2], [1024, 768, 1], [1440, 900, 1], [1920, 1080, 1], [2560, 1300, 1]]) {
        const onScreen = sizesOn(width, height).dragon * pixelsPerMetre(VIEW.nearest, VIEW.angle, height) * ratio, painted = dragonPoints(width, height, ratio);
        assert.ok(painted >= Math.min(320, onScreen), `${width}x${height}: ${painted} for ${onScreen}`);
    }
    assert.equal(dragonPoints(360, 780, 2), 256);
});

/** The lines of the shader, read as JavaScript: they are sums with simple numbers only. */
const uprightAt = new Function('foot', 'cameraPosition', `const { max, sqrt } = Math; ${UPRIGHT.replace(/^vec3 uprightAt\(vec3 foot\) /, '').replace(/float /g, 'let ').replace(/vec3\((.*)\);/g, '[$1];')}`);

test('seen from above: an upright picture is never squashed, and it leans back only when the eye is high above', () => {
    for (let bearing = 0; bearing < 360; bearing += 45) for (let pitch = 20; pitch <= 87; pitch++) {
        const { at: [x, y, z], up } = eyeOf({ x: 0, y: 0, distance: 100, pitch, bearing }), upright = uprightAt({ x: 0, y: 0, z: 0 }, { x, y, z });
        // how tall a metre of it looks to the eye
        const seen = upright.reduce((sum, n, i) => sum + n * up[i], 0);
        assert.ok(Math.abs(seen - 1) < 1e-4, `${pitch}: ${seen}`);
        if (pitch > 42) assert.ok(Math.hypot(upright[0], upright[1]) < 1e-9, `${pitch} stands`);
        assert.ok(upright[2] > 1 - 1e-4);
    }
});

test('seen from above: dragons do not flicker between lying and standing while a finger rests', () => {
    let above = false, changes = 0;
    for (let i = 0; i < 200; i++) { const next = isFromAbove(35 + 2 * Math.sin(i), above); if (next !== above) changes++; above = next; }
    assert.equal(changes, 1);
    assert.equal(isFromAbove(65, true), false);
    assert.equal(isFromAbove(20), true);
});

test('from close up dragons are smaller beside the houses, but never smaller on the screen', () => {
    const phone = sizesOn(390, 780).less, large = sizesOn(1100, 800).less;
    for (const less of [phone, large]) assert.equal(lessNear(VIEW.distance, less), 1, 'at the usual distance as large as ever');
    assert.ok(lessNear(VIEW.nearest, phone) > 0.5 && lessNear(VIEW.nearest, phone) < 0.6);
    for (const less of [phone, large]) for (let away = VIEW.nearest; away < VIEW.farthest; away += 5) assert.ok(lessNear(away, less) / away > lessNear(away + 5, less) / (away + 5), `${away}: nearer is larger`);
});
