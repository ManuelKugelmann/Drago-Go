// What the wall of a house is made of, and its colours: drawn from a number of its own (a hash of its place on earth). Pure.
import { rgbOf } from '../drawn.js';
import { SURFACE } from './surfaces.js';

const colors = (...list) => list.map(rgbOf);
/** The kinds of walls, each with the colours it comes in. stones: how many in ten have large stones at their corners. */
const KINDS = {
    wall: { walls: colors('#fbeccb', '#f7ecd6', '#f3d79c', '#eec39c', '#eab9ae', '#c9d9e2', '#efe2cf', '#cfdcc6'), stones: 4, green: 1 }, // green: so many at the end are like a meadow, and a large block would sink into it
    timber: { walls: colors('#fbf0d8', '#f5e6c8', '#f0d9b4', '#f3e3da'), stones: 0 },
    lodge: { walls: colors('#fff4e0', '#f6e8d2', '#f3dfc0'), stones: 0 },
    brick: { walls: colors('#fff2e6', '#f4dfd0', '#ffe6d2', '#eadbd4'), stones: 6 },
    masonry: { walls: colors('#d3c6b0', '#c6c0b4', '#d9c39e', '#bfc2c0'), stones: 5 }
};
/** How often each kind comes, out of a hundred: in the south there are more houses of wood, in the north more timber frames. */
const SHARES = { south: { wall: 48, timber: 6, lodge: 28, brick: 6, masonry: 12 }, middle: { wall: 52, timber: 14, lodge: 12, brick: 12, masonry: 10 }, north: { wall: 42, timber: 30, lodge: 4, brick: 13, masonry: 11 } };
const SOUTH_OF = 47.95, NORTH_OF = 48.85;
/** Large blocks are never of wood, and with more floors than LOW not of brick either: row upon row of windows in a dark wall looks like a barrack. */
const LARGE_M2 = 900, LOW = 2;

/** Shutters and doors: one colour per house. The material holds them as a list (view/solid/materials.js). */
export const TRIMS = colors('#4f8a5b', '#2f6b57', '#4a7fa6', '#b5483a', '#8a5a36', '#c98b2e', '#6d7f8c', '#7a4a6b');

/**
 * pick: the number of the house. place: { lat, area: in square metres, floors: how many it has, colour: the wall the map tells, or null }.
 * -> { facade: a surface, wall: its colour, trim: a number of TRIMS, stones: whether its corners are of stone, shift: so many windows its painting is moved along }
 */
export function facadeOf(pick, { lat, area, floors = 1, colour = null }) {
    const shares = SHARES[lat < SOUTH_OF ? 'south' : lat > NORTH_OF ? 'north' : 'middle'];
    let left = (pick >>> 3) % 100, kind = 'wall';
    for (const [name, share] of Object.entries(shares)) {
        if (left < share) { kind = name; break; }
        left -= share;
    }
    // where somebody has told the colour, it is that of plaster
    const high = floors > LOW, large = area > LARGE_M2;
    if (colour || (kind === 'timber' && large) || (kind === 'lodge' && (large || high)) || (kind === 'brick' && large && high)) kind = 'wall';
    const { walls, stones, green = 0 } = KINDS[kind];
    return { facade: SURFACE[kind], wall: walls[(pick >>> 16) % (walls.length - (large ? green : 0))], trim: (pick >>> 11) % TRIMS.length, stones: (pick >>> 21) % 10 < stones, shift: (pick >>> 25) % 4 };
}
