// Makes the map of the hollow world, a land that is invented (invent/hollow.mjs):  node scripts/area/invent.mjs  -> public/map/hollow.bin, and hollow-ground.png, its ground from far away
// It is a file like that of the town (pack.mjs), so the game reads both in the same way.
import { writeFileSync } from 'node:fs';
import { HOLLOW } from '../../src/data/hollowWorld.js';
import { outsideOfLand } from '../../src/map/valleys.js';
import { tileAt } from '../../src/map/geo.js';
import { FAR_ZOOM } from '../../src/map/three/cover.js';
import { RIDGE_ZOOM } from '../../src/map/three/horizon.js';
import { PIECE_ZOOM } from '../../src/map/three/land.js';
import { HEIGHT_PX, HEIGHT_ZOOM } from '../../src/map/three/relief.js';
import { createFrame } from '../../src/map/tiles/frame.js';
import { farHeight, groundAt, hollowHeight, hollowThings } from './invent/hollow.mjs';
import { heightsPicture, picture } from './invent/png.mjs';
import { drawTile } from './invent/tile.mjs';
import { areaFile } from './write.mjs';

const REACH_M = 4800; // the ground is drawn so far from the middle; farther out it is only seen from far away
/** The heights go in such steps where one walks, on the walls, and far behind them, where the land is only a line against the vault: most of the ground there is, and it would be four fifths of the file. */
const FINE_M = 0.0625, WALL = { from: 60, step: 0.25 }, BEHIND = { from: 460, step: 2 };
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

function storedHeight(x, y) {
    const past = outsideOfLand(x, y), high = hollowHeight(x, y), step = past < WALL.from ? FINE_M : past < BEHIND.from ? WALL.step : BEHIND.step;
    return Math.round(high / step) * step;
}

const things = hollowThings();
const sets = {
    map: { packed: true, pieces: drawn(things, PIECE_ZOOM) },
    far: { packed: true, pieces: drawn(things.filter(({ layer, props }) => layer === 'landcover' && props.class === 'wood'), FAR_ZOOM) },
    heights: { packed: false, pieces: heights(HEIGHT_ZOOM, storedHeight, REACH_M, FINE_M) },
    ridges: { packed: false, pieces: heights(RIDGE_ZOOM, farHeight, 1, 32) },
};
const file = areaFile({ made: 'invented', credit: 'Drago-Go' }, sets);
writeFileSync(new URL(`../../public/${HOLLOW.file}`, import.meta.url), file);
for (const [name, { pieces }] of Object.entries(sets)) console.log(`${name}: ${pieces.length} pieces, ${(pieces.reduce((sum, { bytes }) => sum + bytes.length, 0) / 1e3).toFixed(0)} KB before packing`);
console.log(`${things.length} things, ${(file.length / 1e3).toFixed(0)} KB`);

/** The colours of the ground from far away, near those of the built land under the light of the vault (src/map/view/solid/materials.js). */
const GROUND = { grass: [122, 148, 82], wood: [70, 102, 62], water: [84, 134, 146], ice: [196, 212, 218], sand: [198, 176, 126], ember: [86, 76, 78], rock: [124, 126, 122], wetland: [104, 134, 88], farmland: [142, 122, 80] };
const { afar: { file: to, reach, side, least, step } } = HOLLOW, points = 2 * reach / side;
const seen = picture((i, j) => {
    const x = -reach + (i + 0.5) * points, y = reach - ((j % side) + 0.5) * points;
    if (j < side) return GROUND[groundAt(x, y) ?? 'rock'];
    return Array(3).fill(Math.min(255, Math.max(0, Math.round((outsideOfLand(x, y) - least) / step))));
}, side, 2 * side);
writeFileSync(new URL(`../../public/${to}`, import.meta.url), seen);
console.log(`the ground from far away: ${(seen.length / 1e3).toFixed(0)} KB`);
