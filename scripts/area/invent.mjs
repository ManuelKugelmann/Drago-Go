// Makes the map of the hollow world, a land that is invented (invent/hollow.mjs):  node scripts/area/invent.mjs  -> public/map/hollow.bin
// It is a file like that of the town (pack.mjs), so the game reads both in the same way.
import { writeFileSync } from 'node:fs';
import { HOLLOW } from '../../src/data/hollowWorld.js';
import { tileAt } from '../../src/map/geo.js';
import { FAR_ZOOM } from '../../src/map/three/cover.js';
import { RIDGE_ZOOM } from '../../src/map/three/horizon.js';
import { PIECE_ZOOM } from '../../src/map/three/land.js';
import { HEIGHT_PX, HEIGHT_ZOOM } from '../../src/map/three/relief.js';
import { createFrame } from '../../src/map/tiles/frame.js';
import { farHeight, hollowHeight, hollowThings } from './invent/hollow.mjs';
import { heightsPicture } from './invent/png.mjs';
import { drawTile } from './invent/tile.mjs';
import { areaFile } from './write.mjs';

const REACH_M = 2600; // the ground is drawn so far from the middle; farther out it is only seen from far away
const frame = createFrame(HOLLOW.middle);
function piecesAround(zoom, reach) {
    const { x, y } = tileAt(HOLLOW.middle.lat, HOLLOW.middle.lon, zoom), wide = reach / frame.ofTile(0, 0, zoom).size, pieces = [];
    for (let i = Math.floor(x - wide); i <= Math.floor(x + wide); i++) for (let j = Math.floor(y - wide); j <= Math.floor(y + wide); j++) pieces.push({ x: i, y: j, place: frame.ofTile(i, j, zoom) });
    return pieces;
}
const drawn = (things, zoom) => piecesAround(zoom, REACH_M).map(({ x, y, place }) => ({ x, y, bytes: drawTile(things, place) }));
const heights = (zoom, height, reach, fine) => piecesAround(zoom, reach).map(({ x, y, place: { left, top, size } }) => {
    const step = size / HEIGHT_PX;
    return { x, y, bytes: heightsPicture((i, j) => height(left + (i + 0.5) * step, top - (j + 0.5) * step), HEIGHT_PX, fine) };
});

const things = hollowThings();
const sets = {
    map: { packed: true, pieces: drawn(things, PIECE_ZOOM) },
    far: { packed: true, pieces: drawn(things.filter(({ layer, props }) => layer === 'landcover' && props.class === 'wood'), FAR_ZOOM) },
    heights: { packed: false, pieces: heights(HEIGHT_ZOOM, hollowHeight, REACH_M, 0.0625) },
    ridges: { packed: false, pieces: heights(RIDGE_ZOOM, farHeight, 1, 32) },
};
const file = areaFile({ made: 'invented', credit: 'Drago-Go' }, sets);
writeFileSync(new URL(`../../public/${HOLLOW.file}`, import.meta.url), file);
for (const [name, { pieces }] of Object.entries(sets)) console.log(`${name}: ${pieces.length} pieces, ${(pieces.reduce((sum, { bytes }) => sum + bytes.length, 0) / 1e3).toFixed(0)} KB before packing`);
console.log(`${things.length} things, ${(file.length / 1e3).toFixed(0)} KB`);
