// The houses around the middle of the town with the roofs the land survey has measured, for the map that comes with the game:
//   node scripts/area/houses.mjs <folder with the tiles>        -> public/map/houses.bin
// The tiles are "3D-Gebäudemodelle (LoD2)" of the Bavarian land survey (geodaten.bayern.de, CC BY 4.0), 2 km wide, named <east>_<north>.gml after their lower left corner in kilometres. Only what can be
// seen of a house is taken from them, no number, name or date. Run it again after pack.mjs: which houses of the map they take the place of is told by their order in town.bin.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { gunzipSync } from 'node:zlib';
import { tileAt } from '../../src/map/geo.js';
import { TEST_START as TOWN } from '../../src/map/location.js';
import { blocksOf } from '../../src/map/three/houses.js';
import { PIECE_ZOOM } from '../../src/map/three/land.js';
import { inside, middle, signedArea } from '../../src/map/three/rings.js';
import { boxOf, shareIn } from '../../src/map/three/within.js';
import { openArea } from '../../src/map/tiles/area.js';
import { decodeTile } from '../../src/map/tiles/decode.js';
import { createFrame } from '../../src/map/tiles/frame.js';
import { HOUSE_STEPS, STEP_M, withSurvey } from '../../src/map/tiles/house-rows.js';
import { edgesOf } from '../../src/map/tiles/known.js';
import { WANTED } from '../../src/map/tiles/wanted.js';
import { houseRows } from './house-rows.mjs';
import { partsOf } from './survey-parts.mjs';
import { fromUtm } from './utm.mjs';
import { areaFile } from './write.mjs';

const [folder] = process.argv.slice(2), TILE_KM = 2, MAPS = new URL('../../public/map/', import.meta.url);
/** What is smaller is left out. A house of the map goes when so much of it is surveyed; what is surveyed goes where so much of it is a church or a tower of the map, or a house that is drawn with the piece beside it. */
const LEAST_M2 = 8, SURVEYED = 0.35, TAKEN = 0.3;

const frame = createFrame(TOWN), read = (name) => readFileSync(new URL(name, MAPS));
const town = read('town.bin'), area = await openArea({ slice: async (from, to) => new Uint8Array(town.subarray(from, to)), unpack: async (bytes) => new Uint8Array(gunzipSync(bytes)) });
const names = readdirSync(folder).map((name) => name.match(/^(\d+)_(\d+)\.gml$/)).filter(Boolean), has = new Set(names.map(([, east, north]) => `${east}:${north}`));
const keyOf = ({ x, y }) => `${x}/${y}`, isHouse = ({ layer, kind }) => layer === 'building' && kind === 'area';

/** The roof planes of every building of a tile: [{ ground: metres, planes: [[ring, …holes]] }], a ring is a list of [east, north, height]. */
function buildingsIn(text) {
    const ringOf = (numbers) => { const all = numbers.trim().split(/\s+/).map(Number), ring = []; for (let i = 0; i < all.length - 3; i += 3) ring.push(all.slice(i, i + 3)); return ring; };
    return text.split('<cityObjectMember>').slice(1).map((one) => ({
        ground: Number(one.match(/name="HoeheGrund">\s*<gen:value>([^<]+)/)?.[1]),
        planes: [...one.matchAll(/<bldg:RoofSurface [\s\S]*?<\/bldg:RoofSurface>/g)].flatMap(([roof]) => [...roof.matchAll(/<gml:Polygon[\s\S]*?<\/gml:Polygon>/g)].map(([plane]) => [...plane.matchAll(/<gml:posList[^>]*>([^<]+)/g)].map(([, numbers]) => ringOf(numbers))))
    })).filter(({ ground, planes }) => Number.isFinite(ground) && planes.length);
}

// the surveyed houses, each in the piece of the map its middle lies in
const surveyed = [];
let lost = 0;
for (const [name] of names) for (const { ground, planes } of buildingsIn(readFileSync(join(folder, name), 'utf8'))) {
    const onMap = new Map(), mapAt = ([east, north]) => { const key = `${east} ${north}`; if (!onMap.has(key)) { const { lat, lon } = fromUtm(east, north); onMap.set(key, tileAt(lat, lon, PIECE_ZOOM)); } return onMap.get(key); };
    const [x, y] = middle(planes.flat(2).map((p) => { const at = mapAt(p); return [at.x, at.y]; })).map(Math.floor), step = frame.ofTile(x, y, PIECE_ZOOM).size / HOUSE_STEPS;
    const inSteps = (p) => { const at = mapAt(p); return [Math.round((at.x - x) * HOUSE_STEPS), -Math.round((at.y - y) * HOUSE_STEPS), Math.max(0, Math.round((p[2] - ground) / STEP_M))]; };
    const found = partsOf(planes.map((rings) => rings.map((ring) => ring.map(inSteps))), step), parts = found.parts.filter((part) => part.area >= LEAST_M2 && part.wall > 0);
    lost += found.lost;
    if (!parts.length) continue;
    const { left, top } = frame.ofTile(x, y, PIECE_ZOOM), shapes = parts.map((part) => part.rings.map((ring) => ring.map(([a, b]) => [left + a * step, top + b * step]))).map((rings) => ({ rings, box: boxOf(rings[0]), area: Math.abs(signedArea(rings[0])) }));
    surveyed.push({ piece: { x, y }, parts, shapes, area: shapes.reduce((sum, one) => sum + one.area, 0) });
}

/** What lies near a place, in a net of cells. */
function netOf(list, boxesOf) {
    const CELL_M = 60, cells = new Map(), cellsOf = ([x0, y0, x1, y1]) => { const keys = []; for (let i = Math.floor(x0 / CELL_M); i <= Math.floor(x1 / CELL_M); i++) for (let k = Math.floor(y0 / CELL_M); k <= Math.floor(y1 / CELL_M); k++) keys.push(`${i}:${k}`); return keys; };
    for (const one of list) for (const key of new Set(boxesOf(one).flatMap(cellsOf))) cells.set(key, [...(cells.get(key) ?? []), one]);
    return (box) => [...new Set(cellsOf(box).flatMap((key) => cells.get(key) ?? []))];
}
const meet = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
/** The share of a shape that lies in any of the others. */
const shareInAll = (shape, others) => others.reduce((sum, other) => sum + (meet(shape.box, other.box) ? shareIn(shape, other) : 0), 0);

// the pieces of the map that lie in the tiles as a whole, and their neighbours
const { x: midX, y: midY } = tileAt(TOWN.lat, TOWN.lon, PIECE_ZOOM), wide = Math.ceil(Math.sqrt(names.length)) * 1000 * TILE_KM / frame.ofTile(0, 0, PIECE_ZOOM).size, pieces = new Map();
const corners = names.flatMap(([, east, north]) => [[0, 0], [1, 0], [0, 1], [1, 1]].map(([i, k]) => { const place = fromUtm((Number(east) + i * TILE_KM) * 1000, (Number(north) + k * TILE_KM) * 1000); return tileAt(place.lat, place.lon, PIECE_ZOOM); }));
/** Is a place of the map, in pieces, in one of the tiles? They are nearly upright there: the four corners of a tile tell. */
const inTiles = names.map((_, n) => { const [a, b, c, d] = corners.slice(n * 4, n * 4 + 4).map(({ x, y }) => [x, y]); return [a, b, d, c]; });
const isSurveyed = (x, y) => inTiles.some((ring) => inside(x, y, ring));
for (let x = Math.floor(midX - wide); x <= midX + wide; x++) for (let y = Math.floor(midY - wide); y <= midY + wide; y++) {
    const bytes = await area.piece('map', x, y);
    if (!bytes) continue;
    const tile = { x, y, z: PIECE_ZOOM }, whole = Array.from({ length: 81 }, (_, i) => [x + (i % 9) / 8, y + Math.floor(i / 9) / 8]).every(([a, b]) => isSurveyed(a, b));
    pieces.set(keyOf(tile), { tile, whole, things: bytes.length ? decodeTile(bytes, tile, frame, WANTED) : [], edges: edgesOf(tile, frame, PIECE_ZOOM) });
}

// what the map knows better: churches and towers. And the houses drawn with a piece whose houses are not surveyed
const better = [], beside = [], shapeOf = (rings) => ({ rings, box: boxOf(rings[0]), area: Math.abs(signedArea(rings[0])) });
for (const { whole, things, edges } of pieces.values()) {
    const houses = blocksOf(things, edges).flatMap((block) => block.houses);
    better.push(...houses.filter((one) => one.church || one.top).map((one) => shapeOf(one.rings)));
    if (!whole) beside.push(...houses.map((one) => shapeOf(one.rings)));
}
const isOwn = (one) => pieces.get(keyOf(one.piece))?.whole, betterAt = netOf(better, (one) => [one.box]), besideAt = netOf(beside, (one) => [one.box]), takenBy = (one, at) => one.shapes.reduce((sum, shape) => sum + shape.area * shareInAll(shape, at(shape.box)), 0) / one.area;
const own = surveyed.filter((one) => isOwn(one) && takenBy(one, betterAt) < TAKEN && takenBy(one, besideAt) < TAKEN), ownAt = netOf(own.flatMap((one) => one.shapes.map((shape) => ({ ...shape, one }))), (shape) => [shape.box]);

// houses wall to wall under roofs equally high are a row: they stand one behind the other in the file, and have one roof
const ROW = { shared: 3, gap: 0.5, high: 1.2 }, wallsOf = ({ rings: [ring] }) => ring.map((a, i) => [a, ring[(i + 1) % ring.length]]).filter(([a, b]) => Math.hypot(b[0] - a[0], b[1] - a[1]) >= ROW.shared);
/** How many metres two walls stand side by side. */
function sharedBy([a, b], [c, d]) {
    const long = Math.hypot(b[0] - a[0], b[1] - a[1]), [ux, uy] = [(b[0] - a[0]) / long, (b[1] - a[1]) / long], [one, two] = [c, d].map((p) => ({ along: (p[0] - a[0]) * ux + (p[1] - a[1]) * uy, off: Math.abs((p[1] - a[1]) * ux - (p[0] - a[0]) * uy) }));
    return Math.max(one.off, two.off) > ROW.gap ? 0 : Math.min(long, Math.max(one.along, two.along)) - Math.max(0, Math.min(one.along, two.along));
}
const ridgeOver = ({ parts: [part] }) => (part.wall + Math.max(0, ...(part.points ?? []).map((p) => p[2]))) * STEP_M, rows = new Map(own.map((one) => [one, one])), firstOf = (one) => { while (rows.get(one) !== one) one = rows.get(one); return one; };
for (const one of own) for (const shape of ownAt(one.shapes[0].box)) {
    const other = shape.one;
    if (other === one || !one.parts[0].points || !other.parts[0].points || shape.rings !== other.shapes[0].rings || keyOf(other.piece) !== keyOf(one.piece) || firstOf(one) === firstOf(other) || Math.abs(ridgeOver(one) - ridgeOver(other)) > ROW.high) continue;
    if (wallsOf(one.shapes[0]).some((wall) => wallsOf(shape).some((next) => sharedBy(wall, next) >= ROW.shared))) rows.set(firstOf(one), firstOf(other));
}
const inRows = new Map();
for (const one of own) { const first = firstOf(one); inRows.set(first, [...(inRows.get(first) ?? []), one]); }
const ordered = [...inRows.values()].flatMap((row) => row.map((one, i) => Object.assign(one, { inRow: i > 0 })));

const made = [];
let gone = 0, left = 0;
for (const { tile, whole, things } of pieces.values()) {
    if (!whole) continue;
    const houses = things.filter(isHouse), stay = [];
    houses.forEach((thing, i) => {
        const shape = shapeOf(thing.parts[0]), over = ownAt(shape.box), share = shareInAll(shape, over), known = shareInAll(shape, betterAt(shape.box)) >= TAKEN;
        if (known || share < SURVEYED) { stay.push(i); return; }
        for (const { one } of over) if (thing.props.colour && shareIn(over.find((other) => other.one === one), shape) > 0.3) one.colour ??= thing.props.colour;
    });
    gone += houses.length - stay.length;
    left += stay.length;
    made.push({ tile, things, known: houses.length, stay });
}
const sets = { houses: { packed: true, pieces: made.map(({ tile, known, stay }) => ({ x: tile.x, y: tile.y, bytes: houseRows({ known, stay, houses: ordered.filter(({ piece }) => keyOf(piece) === keyOf(tile)) }) })) } };
// what the game reads is what was meant
for (const [n, { tile, things, stay }] of made.entries()) {
    const back = withSurvey(things, sets.houses.pieces[n].bytes, tile, frame), here = ordered.filter(({ piece }) => keyOf(piece) === keyOf(tile)).flatMap((one) => one.shapes), found = back.filter((thing) => thing.props.survey);
    if (found.length !== here.length || back.filter(isHouse).length !== stay.length + here.length) throw new Error(`piece ${keyOf(tile)} reads differently`);
    found.forEach((thing, i) => thing.box.forEach((value, k) => { if (Math.abs(value - here[i].box[k]) > 0.01) throw new Error(`piece ${keyOf(tile)}: a house has moved`); }));
}
const file = areaFile({ credit: 'Geobasisdaten: Bayerische Vermessungsverwaltung – www.geodaten.bayern.de (Daten verändert), CC BY 4.0' }, sets);
writeFileSync(new URL('houses.bin', MAPS), file);
console.log(`${made.length} pieces: ${own.length} surveyed houses, ${[...inRows.values()].filter((row) => row.length > 1).length} rows of them, in ${own.reduce((sum, one) => sum + one.parts.length, 0)} parts instead of ${gone} of the map, ${left} of the map stay; ${lost} parts cannot be drawn; ${(file.length / 1024).toFixed(0)} KB`);
