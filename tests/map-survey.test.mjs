// Houses with the roofs the land survey has measured: from its planes to the rows in the file, and back to what the map draws.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { gunzipSync } from 'node:zlib';
import { houseRows } from '../scripts/area/house-rows.mjs';
import { partsOf } from '../scripts/area/survey-parts.mjs';
import { fromUtm } from '../scripts/area/utm.mjs';
import { distanceMeters } from '../src/map/geo.js';
import { blocksOf, dressOf, raiseBlock } from '../src/map/three/houses.js';
import { simpleHouse } from '../src/map/three/simple-house.js';
import { slope } from '../src/map/three/roof.js';
import { ridgeOf, risen, surveyRoof, underRoof } from '../src/map/three/survey.js';
import { openArea } from '../src/map/tiles/area.js';
import { decodeTile } from '../src/map/tiles/decode.js';
import { createFrame } from '../src/map/tiles/frame.js';
import { HOUSE_STEPS, STEP_M, withSurvey, withoutRoof } from '../src/map/tiles/house-rows.js';
import { edgesOf } from '../src/map/tiles/known.js';
import { WANTED } from '../src/map/tiles/wanted.js';

// a house of 50 x 40 steps, its walls 30 high, the ridge 20 above them, and a flat shed at its side; the second plane has a corner in the middle of the ridge
const GABLED = [[[0, 0, 30], [50, 0, 30], [50, 20, 50], [0, 20, 50]], [[0, 20, 50], [25, 20, 50], [50, 20, 50], [50, 40, 30], [0, 40, 30]]].map((ring) => [ring]);
const SHED = [[[50, 0, 12], [70, 0, 12], [70, 20, 12], [50, 20, 12]]];
const tile = { x: 8192, y: 5000, z: 14 }, frame = createFrame({ lat: 57, lon: 0.01 }), { left, top, size } = frame.ofTile(tile.x, tile.y, tile.z), step = size / HOUSE_STEPS;
const moved = (planes, x, y) => planes.map((rings) => rings.map((ring) => ring.map((p) => [p[0] + x, p[1] - y, p[2]])));
const onMap = (x, y) => ({ layer: 'building', kind: 'area', parts: [[[[left + x, top - y], [left + x + 9, top - y], [left + x + 9, top - y - 9], [left + x, top - y - 9]]]], box: [left + x, top - y - 9, left + x + 9, top - y], props: { render_height: 5 } });

test('the metres of the survey become places on the map', () => {
    const middle = fromUtm(500_000, 5_000_000);
    assert.equal(middle.lon, 9);
    assert.ok(Math.abs(middle.lat - 45.1535) < 0.001);
    for (const [east, north] of [[600_000, 5_500_000], [700_000, 5_300_000]]) {
        const here = fromUtm(east, north), metres = [distanceMeters(here, fromUtm(east + 1000, north)), distanceMeters(here, fromUtm(east, north + 1000))];
        for (const one of metres) assert.ok(Math.abs(one - 1000) < 6, `${one} m`);
    }
});

test('a building is parted where its roof steps down, each part with its own walls', () => {
    const { parts, lost } = partsOf([...GABLED, SHED], 0.2);
    assert.equal(lost, 0);
    assert.deepEqual(parts.map(({ wall, area, points }) => [wall, Math.round(area), Boolean(points)]), [[30, 80, true], [12, 16, false]]);
    assert.equal(Math.max(...parts[0].points.map((p) => p[2])), 20);
});

test('corners a step apart and spikes do no harm', () => {
    const spiked = GABLED.map((rings) => rings.map((ring) => [...ring, [0, 39, 30], [-9, 39, 30], [0, 39, 30]].slice(0, ring.length === 5 ? 8 : 4)));
    const { parts, lost } = partsOf(spiked, 0.2);
    assert.deepEqual([parts.length, lost, Math.round(parts[0].area)], [1, 0, 80]);
});

test('a measured roof is drawn with its gables, and pressed down where it is very high', () => {
    const [{ points, planes }] = partsOf(GABLED, 0.2).parts, roof = { points: points.map(([x, y, z]) => [x * 0.2, y * 0.2, z * 0.2]), planes }, { rings, rise } = underRoof(roof), made = surveyRoof(roof);
    assert.deepEqual([rings.length, rise, made.rise], [1, 4, 4]);
    const gables = made.triangles.filter(({ kind }) => kind === 'gable');
    assert.equal(new Set(gables.map(({ points: three }) => three[0][0])).size, 2, 'one at each end');
    for (const { tip } of gables) assert.ok(Math.abs(tip[1] - 4) < 0.01 && tip[2] === 4);
    assert.equal(made.triangles.some(({ kind }) => kind === 'deck'), false);
    assert.ok(risen(20) < 11 && risen(5) === 5);
    const { along, long } = ridgeOf(roof);
    assert.ok(Math.abs(Math.abs(along[0]) - 1) < 1e-9 && long >= 5);
});

test('a level strip between two hips is not as dark as eaves', () => {
    const marks = []; let count = 0;
    const builder = { get count() { return count; }, paint() {}, mark: (...four) => marks.push(four[3]), vertex: () => { count++; }, triangle() {} };
    slope(builder, [[0, 0, 0], [9, 0, 0], [9, 3, 0]], 6, [1, 1, 1], 0, 2);
    slope(builder, [[0, 0, 0], [9, 0, 0], [9, 3, 2]], 6, [1, 1, 1], 0, 2);
    assert.deepEqual(marks, [128, 128, 128, 0, 0, 255]);
});

test('the houses of the survey take the place of those on the map, in a row under one roof', () => {
    const things = [onMap(200, 200), onMap(600, 600), { layer: 'water', kind: 'area', parts: [], box: [0, 0, 1, 1], props: {} }];
    const houses = [[1000, 1000], [1050, 1000], [3000, 2000]].map(([x, y], i) => ({ colour: i ? undefined : '#ffeedd', inRow: i === 1, parts: partsOf(moved(GABLED, x, y), step).parts }));
    const bytes = houseRows({ known: 2, stay: [1], houses }), all = withSurvey(things, bytes, tile, frame), found = all.filter((one) => one.props.survey);
    assert.deepEqual([all.length, found.length, all.includes(things[0]), all.includes(things[1]), all.includes(things[2])], [5, 3, false, true, true]);
    assert.deepEqual(found.map(({ props }) => props.colour), ['#ffeedd', undefined, undefined]);
    assert.ok(Math.abs(found[0].box[0] - (left + 1000 * step)) < 0.01 && Math.abs(found[0].box[1] - (top - 1000 * step)) < 0.01);
    assert.ok(Math.abs(found[0].props.render_height - 50 * STEP_M) < 1e-9);
    assert.equal(withoutRoof(found[0]).props.survey, undefined);
    const edges = edgesOf(tile, frame, tile.z), drawn = blocksOf(all, edges).flatMap((block) => block.houses).filter((one) => one.survey), looks = drawn.map((one) => dressOf(one, frame));
    assert.equal(drawn.length, 3);
    assert.deepEqual(looks[0].tone, looks[1].tone);
    assert.notEqual(looks[0].pick, looks[1].pick);
    const elsewhere = createFrame({ lat: 57.001, lon: 0.012 }), again = blocksOf(withSurvey(things, bytes, tile, elsewhere), edgesOf(tile, elsewhere, tile.z)).flatMap((block) => block.houses).filter((one) => one.survey);
    assert.deepEqual(again.map((one) => dressOf(one, elsewhere).tone), looks.map((one) => one.tone), 'from wherever the map is looked at');
    assert.equal(simpleHouse(drawn[0], frame)[0].roof, 4);
    assert.equal(withSurvey([things[0]], bytes, tile, frame).length, 1, 'rows made for another map are not used');
    assert.equal(withSurvey(things, undefined, tile, frame), things);
});

test('the walls of a house go by all its parts, its flat roof is tiled, and only a large part that is no low hall becomes a castle', () => {
    const flat = (x, y, wide, deep, high) => [[[x, -y, high], [x + wide, -y, high], [x + wide, -y + deep, high], [x, -y + deep, high]]];
    const partsIn = (...planes) => { const bytes = houseRows({ known: 1, stay: [], houses: [{ inRow: false, parts: partsOf(planes, step).parts }] }); return blocksOf(withSurvey([onMap(200, 200)], bytes, tile, frame), edgesOf(tile, frame, tile.z)).flatMap((block) => block.houses); };
    const side = Math.ceil(21 / step), two = partsIn(flat(1000, 1000, side, side, 60), flat(1000 + side, 1000, Math.ceil(side / 2), side, 15));
    assert.equal(two.length, 2);
    const [large, low] = two.toSorted((a, b) => b.survey.wall - a.survey.wall), looks = [large, low].map((one) => dressOf(one, frame));
    assert.ok(large.survey.area > 600 && large.survey.area === low.survey.area && large.survey.high === low.survey.high, 'both know how large the house is');
    assert.deepEqual(looks[0].face, looks[1].face);
    assert.deepEqual(looks.map(({ deck, tone }) => deck === tone), [true, true]);
    assert.deepEqual(looks.map(({ castle }) => Boolean(castle)), [true, false]);
    assert.ok(!dressOf(partsIn(flat(1000, 1000, side * 2, side, 15))[0], frame).castle, 'a low hall');
});

test('the file that comes with the game fits its map, and all its houses can be drawn', async () => {
    const open = (name) => { const file = readFileSync(new URL(`../public/map/${name}`, import.meta.url)); return openArea({ slice: async (from, to) => new Uint8Array(file.subarray(from, to)), unpack: async (bytes) => new Uint8Array(gunzipSync(bytes)) }); };
    const [town, houses] = await Promise.all([open('town.bin'), open('houses.bin')]), { TEST_START } = await import('../src/map/location.js'), { tileAt } = await import('../src/map/geo.js');
    const here = createFrame(TEST_START), middle = tileAt(TEST_START.lat, TEST_START.lon, 14);
    assert.match(houses.meta.credit, /Bayerische Vermessungsverwaltung.*CC BY 4\.0/);
    let pieces = 0, drawn = 0;
    for (let x = Math.floor(middle.x) - 3; x <= middle.x + 3; x++) for (let y = Math.floor(middle.y) - 3; y <= middle.y + 3; y++) {
        const rows = await houses.piece('houses', x, y), at = { x, y, z: 14 };
        if (!rows) continue;
        const things = decodeTile(await town.piece('map', x, y), at, here, WANTED), all = withSurvey(things, rows, at, here);
        assert.ok(all.some((one) => one.props.survey), `piece ${x - Math.floor(middle.x)}, ${y - Math.floor(middle.y)} of the middle: made for another town.bin, run scripts/area/houses.mjs again`);
        pieces++;
        if (pieces % 4) continue; // some of them are enough
        for (const block of blocksOf(all, edgesOf(at, here, 14))) {
            drawn += block.houses.length;
            const { positions, indices } = raiseBlock(block, here);
            assert.ok(indices.length && positions.every(Number.isFinite));
            for (const one of block.houses.flatMap((house) => simpleHouse(house, here))) assert.ok([one.x, one.y, one.turn, one.long, one.wide, one.wall, one.roof, one.ridge].every(Number.isFinite));
        }
    }
    assert.ok(pieces > 8 && drawn > 500);
});
