// The houses of a map piece, sorted into square blocks so they can be raised one block after the other, the nearest
// first. Pure.
import { WORLD_COLORS } from '../../data/palette.js';
import { rgbOf } from '../drawn.js';
import { hash } from '../spawn.js';
import { createBuilder } from './builder.js';
import { addHouse, roofChoice } from './house.js';
import { signedArea } from './rings.js';

const BLOCK_M = 160;
const WALLS = [WORLD_COLORS.wall, '#f7ecd6', '#eed3ae', '#e9d9c6'].map(rgbOf);
const ROOFS = [WORLD_COLORS.roof, '#c4623f', '#a8553a', '#8c6a55', '#7d8590'].map(rgbOf); // tiles, and a little slate
const TILES = 4;
/** The roofs of large halls are light, and never green: they would be taken for a lawn. A large dark lid would weigh on the town. */
const LIDS = ['#ece0c6', '#e2d3bd', '#e8cdb0', '#dcd6cf'].map(rgbOf);

const LID_FROM_M2 = 2500;

/**
 * How high a house is built. Low ones as they are; what is taller is pressed down, or the streets of a city, the
 * dragons and the child would vanish behind it. A church tower is still the tallest thing around.
 */
export const raised = (metres) => (metres <= 8 ? metres : Math.min(32, 8 + (metres - 8) * 0.3));

/** things: of one piece; piece: its edges [x0, y0, x1, y1]. -> [{ x, y (its middle), houses: [{ rings, height, base }] }] */
export function blocksOf(things, piece) {
    const blocks = new Map();
    for (const thing of things) {
        if (thing.layer !== 'building' || thing.kind !== 'area' || thing.props.hide_3d) continue;
        const height = Number(thing.props.render_height) || 5, base = Number(thing.props.render_min_height) || 0;
        // the pieces pack the houses of a street into a few shapes: every single house counts
        for (const rings of thing.parts) {
            if (!(rings[0]?.length >= 3)) continue;
            const [x, y] = rings[0][0];
            // the overlap with the neighbour belongs to the neighbour
            if (x < piece[0] || y < piece[1] || x >= piece[2] || y >= piece[3]) continue;
            const col = Math.floor((x - piece[0]) / BLOCK_M), row = Math.floor((y - piece[1]) / BLOCK_M), key = `${col}:${row}`;
            if (!blocks.has(key)) blocks.set(key, { x: piece[0] + (col + 0.5) * BLOCK_M, y: piece[1] + (row + 0.5) * BLOCK_M, houses: [] });
            blocks.get(key).houses.push({ rings, height: raised(height), base: raised(base) });
        }
    }
    return [...blocks.values()];
}

/** One block as a mesh. The same house looks the same every time: a number made of its place on earth decides. */
export function raiseBlock(block, frame) {
    const builder = createBuilder({ colors: true, surfaces: true });
    for (const { rings: [ring, ...holes], height, base } of block.houses) {
        const { lat, lon } = frame.toPlace(...ring[0]);
        const pick = hash(Math.round(lon * 1e5), Math.round(lat * 1e5), 31);
        const { kind, tone } = roofChoice(pick, ROOFS);
        const wall = WALLS[(pick >>> 16) % WALLS.length];
        // a flat roof is tiled like the sloped ones, only a hall gets a light lid
        const hall = Math.abs(signedArea(ring)) > LID_FROM_M2;
        addHouse(builder, ring, holes, height, base, { wall, roof: tone, top: hall ? LIDS[(pick >>> 20) % LIDS.length] : ROOFS[(pick >>> 20) % TILES] }, kind);
    }
    return builder.mesh();
}
