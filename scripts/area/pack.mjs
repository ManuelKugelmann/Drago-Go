// Packs the map around the town into one file that comes with the game, so it can be played there without a network from the first day on:
//   node scripts/area/pack.mjs        -> public/map/town.bin
// Run it again now and then: the map moves on. Sources (all named in CREDITS.md): OpenFreeMap (© OpenMapTiles © OpenStreetMap contributors, ODbL),
// Mapterhorn (heights), Bavarian land survey (trees, CC BY 4.0). They are asked for the same pieces the game itself would fetch.
import { mkdirSync, writeFileSync } from 'node:fs';
import { isDeepStrictEqual } from 'node:util';
import { PbfReader } from 'pbf';
import { VectorTile } from '@mapbox/vector-tile';
import { pointOfTile, tileAt } from '../../src/map/geo.js';
import { TEST_START as TOWN } from '../../src/map/location.js';
import { FAR_M, FAR_ZOOM } from '../../src/map/three/cover.js';
import { RIDGE_FETCH_M, RIDGE_ZOOM } from '../../src/map/three/horizon.js';
import { PIECE_ZOOM, TREE_ZOOM } from '../../src/map/three/land.js';
import { mayStand } from '../../src/map/three/plants.js';
import { HEIGHT_ZOOM } from '../../src/map/three/relief.js';
import { decodeTile } from '../../src/map/tiles/decode.js';
import { createFrame } from '../../src/map/tiles/frame.js';
import { TREE_STEPS } from '../../src/map/tiles/tree-rows.js';
import { HEIGHTS_URL, MAP_URL, TREES_URL } from '../../src/map/tiles/sources.js';
import { WANTED, WANTED_FAR, WANTED_NAMES } from '../../src/map/tiles/wanted.js';
import { slimTile } from './slim.mjs';
import { areaFile, treeRows } from './write.mjs';

/** From the middle of the town to each side, in metres: nearly the whole district lies in it. */
const REACH_M = 11_000;
const AT_ONCE = 6, TRIES = 4;
const OUT = new URL('../../public/map/town.bin', import.meta.url);

const frame = createFrame(TOWN);

/** The pieces of a level that touch the square around the town. */
function piecesAround(zoom, reach) {
    const { x, y } = tileAt(TOWN.lat, TOWN.lon, zoom), wide = reach / frame.ofTile(0, 0, zoom).size, pieces = [];
    for (let i = Math.floor(x - wide); i <= Math.floor(x + wide); i++) for (let j = Math.floor(y - wide); j <= Math.floor(y + wide); j++) pieces.push({ x: i, y: j, z: zoom });
    return pieces;
}

async function fetched(url, { x, y, z }) {
    const address = url.replace('{z}', z).replace('{x}', x).replace('{y}', y);
    for (let turn = 1; ; turn++) {
        try {
            const answer = await fetch(address);
            if (answer.status === 404 || answer.status === 204) return new Uint8Array();
            if (!answer.ok) throw new Error(`${answer.status}`);
            return new Uint8Array(await answer.arrayBuffer());
        } catch (error) {
            if (turn === TRIES) throw new Error(`${address}: ${error.message}`);
            await new Promise((resolve) => setTimeout(resolve, 1500 * turn));
        }
    }
}

async function collect(name, url, pieces, change = (bytes) => bytes) {
    const done = [];
    for (let i = 0; i < pieces.length; i += AT_ONCE) done.push(...await Promise.all(pieces.slice(i, i + AT_ONCE).map(async (piece) => ({ x: piece.x, y: piece.y, bytes: change(await fetched(url, piece), piece) }))));
    console.log(`${name}: ${done.length} pieces, ${(done.reduce((sum, { bytes }) => sum + bytes.length, 0) / 1e6).toFixed(2)} MB before packing`);
    return done;
}

/** Only what the game reads, and proof that it still reads the same. */
const slim = (wanted) => (bytes, tile) => {
    if (!bytes.length) return bytes;
    const less = slimTile(bytes, wanted);
    if (!isDeepStrictEqual(decodeTile(less, tile, frame, wanted), decodeTile(bytes, tile, frame, wanted))) throw new Error(`piece ${tile.z}/${tile.x}/${tile.y} reads differently`);
    return less;
};

function trees(bytes, { x, y, z }) {
    if (!bytes.length) return bytes;
    const layer = new VectorTile(new PbfReader(bytes)).layers.Baeume, rows = [];
    for (let i = 0; i < (layer?.length ?? 0); i++) {
        const feature = layer.feature(i), { hoehe, nicht_im_wald: open } = feature.properties;
        for (const point of feature.loadGeometry().flat()) {
            const at = [point.x, point.y].map((value) => Math.round((value * TREE_STEPS) / layer.extent));
            if (at.some((value) => value < 0 || value >= TREE_STEPS)) continue; // a neighbour's
            const place = pointOfTile(x + at[0] / TREE_STEPS, y + at[1] / TREE_STEPS, z);
            if (mayStand(feature.properties, place)) rows.push({ x: at[0], y: at[1], height: Math.max(1, Math.min(255, Math.round(hoehe) || 10)), open: open === 'ja' });
        }
    }
    return rows.length ? treeRows(rows) : new Uint8Array();
}

const { tiles: [mapUrl] } = await (await fetch(MAP_URL)).json();
const sets = {
    map: { packed: true, pieces: await collect('map', mapUrl, piecesAround(PIECE_ZOOM, REACH_M), slim({ ...WANTED, ...WANTED_NAMES })) },
    far: { packed: true, pieces: await collect('far land', mapUrl, piecesAround(FAR_ZOOM, REACH_M + FAR_M), slim(WANTED_FAR)) },
    heights: { packed: false, pieces: await collect('heights', HEIGHTS_URL, piecesAround(HEIGHT_ZOOM, REACH_M)) },
    ridges: { packed: false, pieces: await collect('ridges', HEIGHTS_URL, piecesAround(RIDGE_ZOOM, REACH_M + RIDGE_FETCH_M)) },
    trees: { packed: true, pieces: await collect('trees', TREES_URL, piecesAround(TREE_ZOOM, REACH_M), trees) }
};
const file = areaFile({ made: mapUrl.match(/planet\/(\d{8})/)?.[1], credit: '© OpenMapTiles © OpenStreetMap contributors (ODbL), © Mapterhorn, Bayerische Vermessungsverwaltung (CC BY 4.0)' }, sets);
mkdirSync(new URL('.', OUT), { recursive: true });
writeFileSync(OUT, file);
console.log(`${(file.length / 1e6).toFixed(2)} MB`);
