// The hollow world: an invented land on the same map (src/map/lands.js, scripts/area/invent.mjs).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { inflateSync } from 'node:zlib';
import { HOLLOW_HOUSES, HOLLOW_START, HOLLOW_WAYS, hollowHeight, hollowThings } from '../scripts/area/invent/hollow.mjs';
import { heightsPicture } from '../scripts/area/invent/png.mjs';
import { awayFromLine, rimOf } from '../src/map/rims.js';
import { drawTile } from '../scripts/area/invent/tile.mjs';
import { ROOMS } from '../src/data/base.js';
import { HOLLOW as PLACE } from '../src/data/hollowWorld.js';
import { distanceMeters, offset, tileAt } from '../src/map/geo.js';
import { CATEGORIES } from '../src/data/dragons.js';
import { HOLLOW, LANDS, OUTSIDE, homeOf, landOf, reachable } from '../src/map/lands.js';
import { TEST_START } from '../src/map/location.js';
import { fromBlob } from '../src/map/offline/blob.js';
import { lightOf } from '../src/map/three/daylight.js';
import { PIECE_ZOOM } from '../src/map/three/land.js';
import { HEIGHT_ZOOM } from '../src/map/three/relief.js';
import { foundText, outsideOfLand } from '../src/map/valleys.js';
import { openArea } from '../src/map/tiles/area.js';
import { decodeTile } from '../src/map/tiles/decode.js';
import { createFrame } from '../src/map/tiles/frame.js';
import { WANTED } from '../src/map/tiles/wanted.js';

const FILE = new URL(`../public/${PLACE.file}`, import.meta.url), TURNS = Array.from({ length: 16 }, (_, i) => i * 22.5);
const around = (place, metres) => TURNS.map((turn) => offset(place, metres, turn));
const inside = (x, y, rings) => rings.reduce((odd, ring) => ring.reduce((now, [ax, ay], i) => { const [bx, by] = ring[(i + 1) % ring.length]; return (ay > y) !== (by > y) && x < ax + ((y - ay) / (by - ay)) * (bx - ax) ? !now : now; }, odd), false);

const placeAt = (x, y) => offset(offset(PLACE.middle, y, 0), x, 90), MIDDLES = PLACE.valleys.map((one) => ({ one, place: placeAt(one.x, one.y) }));

test('a place belongs to the hollow world or lies outside, and one walks up to the walls', () => {
    assert.equal(landOf(PLACE.start), HOLLOW);
    assert.equal(landOf(TEST_START), OUTSIDE);
    assert.equal(reachable(PLACE.start, TEST_START), TEST_START);
    assert.equal(reachable(placeAt(0, -900), PLACE.start), PLACE.start);
    for (const { one, place } of MIDDLES) for (const turn of TURNS) {
        const far = offset(place, 1200 + one.r, turn), last = reachable(place, far), gone = distanceMeters(place, last);
        assert.equal(landOf(last), HOLLOW);
        assert.ok(gone > one.r * 0.6 && gone < 1210 + one.r, `${one.id} ${turn}: ${gone.toFixed()}`);
        const { x, y } = { x: ((last.lon - PLACE.middle.lon) * distanceMeters(PLACE.middle, placeAt(1000, 0))) / (placeAt(1000, 0).lon - PLACE.middle.lon), y: ((last.lat - PLACE.middle.lat) * 1000) / (placeAt(0, 1000).lat - PLACE.middle.lat) };
        for (let share = 0; share <= 1; share += 0.02) assert.ok(outsideOfLand(one.x + (x - one.x) * share, one.y + (y - one.y) * share) < 2, `${one.id} ${turn}: no way through the rock`);
    }
});

test('through the rock one gets on foot, not across it', () => {
    for (const line of PLACE.passes.lines) {
        let here = placeAt(...line[0]);
        for (const next of line.slice(1)) here = reachable(here, placeAt(...next));
        assert.ok(distanceMeters(here, placeAt(...line.at(-1))) < 60, `${line[0]} -> ${line.at(-1)}`);
        assert.ok(homeOf(placeAt(...line[0])) && homeOf(placeAt(...line.at(-1))) && homeOf(placeAt(...line[0])) !== homeOf(placeAt(...line.at(-1))));
    }
});

test('every kind of dragon has a valley of its own, and the child is told so', () => {
    assert.deepEqual(PLACE.valleys.map(({ lives }) => lives).filter(Boolean).sort(), Object.keys(CATEGORIES).sort());
    for (const { one, place } of MIDDLES) assert.equal(homeOf(place), one);
    assert.equal(homeOf(TEST_START), null);
    for (const [i, one] of PLACE.valleys.entries()) assert.ok(foundText(one, i + 1).length <= 95, foundText(one, i + 1));
    for (const [i, a] of PLACE.valleys.entries()) for (const b of PLACE.valleys.slice(i + 1)) { const turn = Math.atan2(b.y - a.y, b.x - a.x); assert.ok(Math.hypot(b.x - a.x, b.y - a.y) - rimOf(a, turn) - rimOf(b, turn + Math.PI) > 120, `rock between ${a.id} and ${b.id}`); }
});

test('from the main cavern a gate leads into every land, also back out', () => {
    assert.deepEqual(ROOMS.filter(({ leads }) => leads).map(({ leads }) => leads).sort(), Object.keys(LANDS).sort());
    for (const [id, land] of Object.entries(LANDS)) assert.equal(land.id, id);
    assert.ok(landOf(HOLLOW.start) === HOLLOW && OUTSIDE.start === null, 'outside the child is where it is');
});

test('nothing a child can see in there is missing from the file, and the file stays small', async () => {
    const area = await openArea(fromBlob(new Blob([readFileSync(FILE)])));
    for (const place of [PLACE.start, ...MIDDLES.flatMap(({ one, place: middle }) => around(middle, one.r))]) for (const [set, zoom] of [['map', PIECE_ZOOM], ['heights', HEIGHT_ZOOM]]) for (const near of [place, ...around(place, 900)]) {
        const { x, y } = tileAt(near.lat, near.lon, zoom);
        assert.ok((await area.piece(set, Math.floor(x), Math.floor(y)))?.length, `${set} ${zoom}/${x}/${y}`);
    }
    assert.ok(statSync(FILE).size < 1_800_000, 'it comes with the game: eight valleys, nine tenths of it are the heights');
    assert.ok(statSync(new URL(`../public/${PLACE.afar.file}`, import.meta.url)).size < 40_000);
});

test('the game reads from the file what was invented', async () => {
    const area = await openArea(fromBlob(new Blob([readFileSync(FILE)]))), frame = createFrame(PLACE.start), at = tileAt(PLACE.start.lat, PLACE.start.lon, PIECE_ZOOM), tile = { x: Math.floor(at.x), y: Math.floor(at.y), z: PIECE_ZOOM };
    const things = decodeTile(await area.piece('map', tile.x, tile.y), tile, frame, WANTED), of = (layer) => things.filter((one) => one.layer === layer);
    assert.ok(of('building').length > 5 && of('landcover').length && of('transportation').length);
    assert.ok(Math.min(...of('transportation').flatMap(({ parts }) => parts.map((line) => awayFromLine(0, 0, line)))) < 4, 'one comes in on a way');
    assert.deepEqual([...drawTile([], frame.ofTile(tile.x, tile.y, PIECE_ZOOM))], [], 'where nothing is there is nothing');
});

test('every way leads to another one, and all of them to the gate', () => {
    const lines = HOLLOW_WAYS.map(({ line }) => line), joined = new Set([lines.findIndex((line) => awayFromLine(...HOLLOW_START, line) < 1)]);
    const meets = (a, b) => [a[0], a.at(-1)].some((end) => awayFromLine(...end, b) < 6) || [b[0], b.at(-1)].some((end) => awayFromLine(...end, a) < 6);
    for (let grew = true; grew;) {
        grew = false;
        for (const [i, line] of lines.entries()) if (!joined.has(i) && [...joined].some((other) => meets(line, lines[other]))) { joined.add(i); grew = true; }
    }
    assert.deepEqual(lines.map((_, i) => i).filter((i) => !joined.has(i)), []);
    for (const { name, kind, line } of HOLLOW_WAYS) for (const [x, y] of line) assert.ok(outsideOfLand(x, y) < -20, `${name ?? kind}: ${x.toFixed()}, ${y.toFixed()}`);
});

test('ways cross water on bridges only, and no house stands on a way or in the water', () => {
    const things = hollowThings(), lakes = things.filter(({ layer }) => layer === 'water').map(({ parts }) => parts), ways = things.filter(({ layer }) => layer === 'transportation');
    for (const { props, parts } of ways) if (props.brunnel !== 'bridge') for (const line of parts) for (const [x, y] of line.slice(1, -1)) assert.ok(!lakes.some((rings) => inside(x, y, rings)), `${x.toFixed()}, ${y.toFixed()}`);
    assert.ok(ways.some(({ props }) => props.brunnel === 'bridge'));
    assert.ok(HOLLOW_HOUSES.length > 40);
    for (const { ring } of HOLLOW_HOUSES) for (const [x, y] of ring) {
        assert.ok(!lakes.some((rings) => inside(x, y, rings)));
        assert.ok(HOLLOW_WAYS.every(({ line }) => awayFromLine(x, y, line) > 2.5), `${x.toFixed()}, ${y.toFixed()}`);
    }
});

test('the land is gentle where one walks, and beyond it walls rise', () => {
    for (const { line } of HOLLOW_WAYS) for (const [i, [x, y]] of line.entries()) if (i) {
        const [px, py] = line[i - 1], long = Math.hypot(x - px, y - py);
        if (long > 1) assert.ok(Math.abs(hollowHeight(x, y) - hollowHeight(px, py)) / long < 0.45, `${x.toFixed()}, ${y.toFixed()}`);
    }
    for (const turn of TURNS) {
        const [x, y] = [Math.cos(turn), Math.sin(turn)].map((share) => share * 5200);
        assert.ok(hollowHeight(x, y) > 250, `${turn}`);
    }
});

test('a picture of heights gives them back', () => {
    const side = 8, height = (i, j) => 12.5 * i - 40 * j + 0.25, png = heightsPicture(height, side, 0.25), wide = side * 3;
    const from = png.indexOf('IDAT') + 4, raw = inflateSync(png.subarray(from, from + png.readUInt32BE(from - 8))), rows = [];
    for (let j = 0; j < side; j++) {
        const row = [];
        for (let i = 0; i < wide; i++) {
            const a = row[i - 3] ?? 0, b = rows[j - 1]?.[i] ?? 0, c = rows[j - 1]?.[i - 3] ?? 0, p = a + b - c, [pa, pb, pc] = [a, b, c].map((one) => Math.abs(p - one));
            row.push((raw[j * (wide + 1) + 1 + i] + (pa <= pb && pa <= pc ? a : pb <= pc ? b : c)) & 255);
        }
        rows.push(row);
        for (let i = 0; i < side; i++) assert.equal(row[i * 3] * 256 + row[i * 3 + 1] + row[i * 3 + 2] / 256 - 32768, height(i, j));
    }
});

test('under the vault it has a light of its own, by day, in the evening and at night', () => {
    const fair = { clouds: 0.2, fog: 0, white: 0 };
    for (const time of ['day', 'dusk', 'night']) assert.notDeepEqual(lightOf(time, fair, true).sky, lightOf(time, fair).sky);
    assert.ok(lightOf('night', fair, true).light[0] < lightOf('day', fair, true).light[0]);
});
