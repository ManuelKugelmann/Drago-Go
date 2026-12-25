// A level as a landscape: water, shore, raised floor and walls as solid ground with soft outlines (banks.js). Pure.
// The world counts in tiles: x to the right, y up, z towards the viewer; tile (x, y) of the level covers x..x+1, z = y..y+1.
import { bendOf, seedOf } from '../../space/bend.js';
import { PARTS } from './banks.js';

/** How high the ground lies, in tiles. */
export const HEIGHT = { wet: -0.34, low: -0.15, high: 0, wall: 0.5 };
/** So far the ground goes on beyond the rim of the level, in tiles. */
export const BEYOND = 40;
/** One ground picture covers so many tiles. */
const PICTURE = 4;

// -> (x, y) => 'wall' | 'wet' | 'low' | 'high'
function lieOf(island, closed) {
    return (x, y) => {
        const kind = island.tiles[y]?.[x] ?? 'sea';
        if (kind === 'sea') return closed ? 'wall' : 'wet';
        return kind === 'river' ? 'wet' : kind === 'sand' ? 'low' : 'high';
    };
}

// How high one stands on every tile, row by row: a bridge is as high as its banks, ice and stepping stones lie just above the water.
function tileHeights(island, lie) {
    const rows = island.tiles.map((row, y) => row.map((tile, x) => HEIGHT[lie(x, y)]));
    for (const { kind, needs, x, y } of island.things) {
        if (kind === 'bridge') rows[y][x] = Math.max(...[[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => lie(x + dx, y + dy)).map((how) => (how === 'wall' ? HEIGHT.wet : HEIGHT[how])));
        else if (kind === 'power' && (needs === 'ice' || needs === 'water')) rows[y][x] = HEIGHT.wet + 0.08;
    }
    return rows;
}

/**
 * The ground of a level. closed: rock or wood closes it in, not water. -> {
 *   lie(x, y)       how a tile lies: 'wall' | 'wet' | 'low' | 'high'
 *   heightOf(x, y)  how high one stands on it
 *   footOf(x, y)    where on it (z) an upright picture stands: further back where a wall in front would hide it
 *   bend            where a point of the level is drawn, and back (space/bend.js): its rules know squares, the eye sees none
 * }
 */
export function groundOf(island, closed) {
    const lie = lieOf(island, closed), rows = tileHeights(island, lie);
    return {
        lie,
        bend: bendOf(island, island.bend ?? seedOf(island.id)),
        heightOf: (x, y) => rows[y]?.[x] ?? HEIGHT[lie(x, y)],
        footOf: (x, y) => y + (lie(x, y + 1) === 'wall' && lie(x, y) !== 'wall' ? 0.62 : 0.95),
    };
}

/**
 * Trees on top of the wood that closes a level in, rocks on a cave's walls: -> [{ x, y }], tiles of wall in and around the level.
 * None where it would hide ground the dragon walks on. some(x, y): 0..1, steady for a tile; share: how many of the tiles get one.
 */
export function crownsOf(island, lie, some, share) {
    const crowns = [];
    for (let y = -4; y < island.height + 1; y++) {
        for (let x = -4; x < island.width + 4; x++) {
            const free = [-3, -2, -1, 0, 1].every((dy) => [-1, 0, 1].every((dx) => lie(x + dx, y + dy) === 'wall'));
            if (free && some(x, y) < share) crowns.push({ x, y });
        }
    }
    return crowns;
}

/** How high the ground is at a point between the middles of tiles: a bank is a soft step for who walks there. */
export function heightAt(heightOf, x, z) {
    const left = Math.floor(x - 0.5), top = Math.floor(z - 0.5), right = x - 0.5 - left, down = z - 0.5 - top;
    const at = (i, j) => heightOf(left + i, top + j);
    return (at(0, 0) * (1 - right) + at(1, 0) * right) * (1 - down) + (at(0, 1) * (1 - right) + at(1, 1) * right) * down;
}

const empty = () => ({ positions: [], uvs: [], colors: [] });
function corner(mesh, [x, y, z], [u, v], color) {
    mesh.positions.push(x, y, z);
    mesh.uvs.push(u, v);
    mesh.colors.push(...color);
}

// Light and dark patches, so a repeated picture does not look repeated: small ones, and broad ones several tiles wide
// that are in step with no picture (one covers PICTURE tiles) and go on beyond the level.
const BROAD = 0.13;
/** How light the ground is at a spot, around 1. */
export const broad = (x, z) => 1 + BROAD * (0.62 * Math.sin(x * 0.37 + 1.3 * Math.sin(z * 0.21)) * Math.cos(z * 0.29 - x * 0.13) + 0.38 * Math.sin((x + z) * 0.17 + 2));
const patch = (x, z) => (0.96 + 0.05 * Math.sin(x * 0.9 + Math.sin(z * 0.7) * 1.3) * Math.cos(z * 0.8 - x * 0.35)) * broad(x, z);

/** The top of a layer (layerOf in banks.js), level at `height`, with the ground picture on it. -> { positions, uvs, colors } (triangles) */
export function topOf(pieces, height) {
    const mesh = empty();
    for (const { points } of pieces) {
        const lights = points.map((point) => { const light = patch(...point); return [light, light, light, 1]; });
        for (let n = 1; n + 1 < points.length; n++) {
            for (const at of [0, n, n + 1]) { const [x, z] = points[at]; corner(mesh, [x, height, z], [x / PICTURE, z / PICTURE], lights[at]); }
        }
    }
    return mesh;
}

// Light falls from the left and from the viewer.
const lit = ([x, z]) => 0.86 + 0.16 * z - 0.12 * x;

/**
 * The sides of a layer, from `height` down to `foot`: a lit rim, then `tint`, darker towards the foot.
 * rim: [colour, how deep in tiles]
 */
export function sidesOf(pieces, height, foot, tint, rim) {
    const mesh = empty();
    for (const piece of pieces) {
        for (const [from, to, out, end] of piece.ways) {
            const along = Math.abs(out[1]) > Math.abs(out[0]) ? 0 : 1;
            const wall = (top, low, above, below) => {
                const at = (point, way, y, color) => corner(mesh, [point[0], y, point[1]], [point[along] / PICTURE, -y / PICTURE], [...color.map((part) => part * lit(way)), 1]);
                at(from, out, top, above); at(to, end, top, above); at(from, out, low, below);
                at(to, end, top, above); at(to, end, low, below); at(from, out, low, below);
            };
            const [bright, deep] = rim;
            wall(height, height - deep, bright, bright);
            wall(height - deep, foot, tint, tint.map((part) => part * 0.62));
        }
    }
    return mesh;
}

const FIELD = 3, FINE = 5; // tiles between two corners of a field: its light changes from corner to corner; so near to the level's sides every tile has its own, and beside the level they are as fine as its own: there the ground is bent

/** A wide flat piece of ground with the ground picture on it and the broad patches of light over it, from x0, z0 to x1, z1. width, height: of the level, tiles; to: of its bend */
export function fieldOf({ x0, y0, x1, y1 }, level, { width, height }, { to }) {
    const mesh = empty(), at = (flatX, flatZ) => { const [x, z] = to(flatX, flatZ), light = broad(x, z); corner(mesh, [x, level, z], [x / PICTURE, z / PICTURE], [light, light, light, 1]); };
    // the corners lie on the same lines for every field, so two fields side by side meet without a seam
    const cuts = (from, to, end) => { const all = [from]; for (let n = Math.floor(from * PARTS) + 1; n < to * PARTS; n++) { const at = n / PARTS; if ((at >= 0 && at <= end) || (Number.isInteger(at) && (at % FIELD === 0 || (at > -FINE && at < end + FINE)))) all.push(at); } return [...all, to]; };
    const xs = cuts(x0, x1, width), zs = cuts(y0, y1, height);
    for (let j = 0; j + 1 < zs.length; j++) {
        for (let i = 0; i + 1 < xs.length; i++) {
            at(xs[i], zs[j]); at(xs[i + 1], zs[j]); at(xs[i], zs[j + 1]);
            at(xs[i + 1], zs[j]); at(xs[i + 1], zs[j + 1]); at(xs[i], zs[j + 1]);
        }
    }
    return mesh;
}

/** One flat piece of water or floor from x0, z0 to x1, z1. whole: the picture lies on it once, instead of being repeated; fine: made of small pieces, so it can be bent. */
export function sheetOf({ x0, y0, x1, y1 }, height, { whole = false, fine = false } = {}) {
    const mesh = empty(), at = (x, z) => corner(mesh, [x, height, z], whole ? [(x - x0) / (x1 - x0), (z - y0) / (y1 - y0)] : [x / PICTURE, z / PICTURE], [1, 1, 1, 1]);
    const across = fine ? Math.ceil((x1 - x0) * PARTS) : 1, down = fine ? Math.ceil((y1 - y0) * PARTS) : 1, wide = (x1 - x0) / across, deep = (y1 - y0) / down;
    for (let j = 0; j < down; j++) {
        for (let i = 0; i < across; i++) {
            const [left, right, top, low] = [x0 + i * wide, x0 + (i + 1) * wide, y0 + j * deep, y0 + (j + 1) * deep];
            at(left, top); at(right, top); at(left, low);
            at(right, top); at(right, low); at(left, low);
        }
    }
    return mesh;
}
