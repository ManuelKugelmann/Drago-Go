// Woods and villages far behind the built land of the 3D map, there where they really are: rows of treetops and small houses
// that look out of the mist (view/solid/far.js draws them). They come from a coarse piece of the map. Pure.
import { EYE_M, STEP, riseTo, taller } from './horizon.js';

/** The level of the coarse map: a piece is some 26 km wide. */
export const FAR_ZOOM = 10;
/** So far away they are looked for, and pieces are fetched. */
export const FAR_M = 9000;
/** From, to, and how far apart they stand: the farther, the larger and the fewer. In metres. */
const BANDS = [[1250, 2200, 120], [2200, 4400, 240], [4400, FAR_M, 480]];
/** What stands there: `spots` below. */
export const LEAVES = 0, NEEDLES = 1, VILLAGE = 2, CHURCH = 3;
/** Numbers per thing in `spots`. */
export const FAR_PARTS = 6;
/** The land that may hide something is looked at from here on, and so high a wood looks over it. */
const HIDES_FROM_M = 1000, TREES_M = 24;

/** A number between 0 and 1 that is always the same for the same place. */
const chance = (i, j, n) => { const x = Math.sin(i * 127.1 + j * 311.7 + n * 74.7) * 43758.5453; return x - Math.floor(x); };

/** The areas of a piece of the map as lists of edges: { low, high (from south to north), edges: [[x0, y0, x1, y1]] }. */
const edgesOf = (areas) => areas.flatMap((one) => one.parts).map((rings) => {
    const edges = rings.flatMap((ring) => ring.map(([x, y], i) => [x, y, ...ring[(i + 1) % ring.length]])), ys = edges.map((edge) => edge[1]);
    return { low: ys.reduce((a, b) => Math.min(a, b), Infinity), high: ys.reduce((a, b) => Math.max(a, b), -Infinity), edges };
});

/** Where a line from west to east at y runs inside the shapes: [[from, to]]. */
function insides(shapes, y) {
    const runs = [];
    for (const { low, high, edges } of shapes) {
        if (y < low || y > high) continue;
        const at = [];
        for (const [x0, y0, x1, y1] of edges) if ((y0 > y) !== (y1 > y)) at.push(x0 + ((y - y0) / (y1 - y0)) * (x1 - x0));
        at.sort((a, b) => a - b);
        for (let i = 0; i + 1 < at.length; i += 2) runs.push([at[i], at[i + 1]]);
    }
    return runs;
}

/** things: of one coarse piece (tiles/decode.js). -> what farAround needs of it */
export function farPiece(things) {
    const of = (layer, name) => things.filter((one) => one.layer === layer && one.class === name && one.kind === 'area');
    return {
        woods: edgesOf(of('landcover', 'wood')),
        homes: edgesOf(of('landuse', 'residential')),
        places: things.filter((one) => one.layer === 'place' && ['town', 'village'].includes(one.class)).flatMap((one) => one.parts)
    };
}

/** Whether the land before it hides what stands there. */
function isHidden(height, eye, x, y, dx, dy, away, top) {
    for (let near = HIDES_FROM_M; near < away * 0.9; near *= STEP ** 2) if (riseTo(height(x + dx * near, y + dy * near), eye, near) > top) return true;
    return false;
}

/**
 * pieces: farPiece()s. height(x, y): metres over the sea, coarse and far. x, y: the child.
 * -> FAR_PARTS numbers for each, the farthest first: its place, how high it stands over the child's ground as it is painted
 *    (horizon.js), how wide it is, what it is, and a number of its own
 */
export function farAround(pieces, height, x, y) {
    const eye = height(x, y) + EYE_M, found = [];
    for (const [from, to, side] of BANDS) {
        // a village has its church in the middle, and houses on both sides of it even where the coarse map has no area for it
        const churches = new Set(), homes = new Set();
        for (const [px, py] of pieces.flatMap((one) => one.places)) {
            const i = Math.floor(px / side), j = Math.floor(py / side);
            churches.add(`${i} ${j}`);
            for (const n of [-1, 1]) homes.add(`${i + n} ${j}`).add(`${i} ${j + n}`);
        }
        for (let j = Math.floor((y - to) / side); j <= (y + to) / side; j++) {
            const py = (j + 0.5) * side, wide = Math.sqrt(Math.max(0, to ** 2 - (py - y) ** 2));
            const woods = pieces.flatMap((one) => insides(one.woods, py)), towns = pieces.flatMap((one) => insides(one.homes, py));
            for (let i = Math.floor((x - wide) / side); i <= (x + wide) / side; i++) {
                const px = (i + 0.5) * side, key = `${i} ${j}`, inside = (runs) => runs.some(([a, b]) => px > a && px < b);
                const kind = churches.has(key) ? CHURCH : homes.has(key) || inside(towns) ? VILLAGE : !inside(woods) ? null : chance(Math.floor(i / 4), Math.floor(j / 4), 1) < 0.45 ? NEEDLES : LEAVES;
                if (kind === null) continue;
                const sx = px + (chance(i, j, 2) - 0.5) * side * 0.6, sy = py + (chance(i, j, 3) - 0.5) * side * 0.6, away = Math.hypot(sx - x, sy - y);
                if (away < from || away >= to) continue;
                const there = height(sx, sy), dx = (sx - x) / away, dy = (sy - y) / away;
                if (isHidden(height, eye, x, y, dx, dy, away, riseTo(there + TREES_M, eye, away))) continue;
                found.push([away, sx, sy, EYE_M + Math.tan(taller(riseTo(there, eye, away))) * away, side * 1.35, kind, chance(i, j, 4)]);
            }
        }
    }
    return Float32Array.from(found.sort((a, b) => b[0] - a[0]).flatMap((one) => one.slice(1)));
}
