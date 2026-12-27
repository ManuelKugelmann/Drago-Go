// The grass right around the child: tufts of single blades, flowers among them, taller ones at the feet of the trees, and the trees that let a leaf fall now and then. Pure.
import { hash } from '../spawn.js';
import { treeSpots } from '../trees.js';
import { CELLS } from './sheet-cells.js';

/** Whole up to the first distance from the child, gone at the second (nearer where only a part of them is drawn); planted anew when the child has walked this far. */
export const BLADES_M = [66, 92], BLADES_AGAIN_M = 18;
const SPACING_M = 2.9;
/** How much of the ground has tufts: on a meadow, in a wood, on a field, and anywhere else that is not built on – gardens, squares with grass. They stand together, hardly one alone. */
const SHARE = { meadow: 0.5, wood: 0.4, field: 0.22, other: 0.4 }, ALONE = 0.05;
/** Where hardly anything grows: a tuft here and there, without flowers. */
const BARE = new Set(['sand', 'ice', 'ember', 'rock']), ON_BARE = 0.018;
const BUILT = new Set(['building', 'transportation', 'water', 'waterway']);
/** So wide are the patches in which the grass stands thick. */
const CLUSTER_M = 9;
/** Flowers of one colour grow together, in patches so wide; every so many patches have some, and there every third tuft. */
const PATCH_M = 17, IN_FLOWER = 3, COLOURS = 4;
/** Around the foot of a tree: so many tufts, so far from the middle of the trunk. */
const AT_FOOT = 4, FOOT_M = [0.7, 1.7];
/** Leaves fall from so many trees at most, the nearest, and none from a conifer. */
export const LEAFY = 22;
const EVERGREEN = new Set([CELLS.fir, CELLS.spruce]);

const patchOf = ({ lat, lon }) => hash(Math.floor((lat * 111320) / PATCH_M), Math.floor((lon * 74500) / PATCH_M), 83);
const placeNumber = ({ lat, lon }) => hash(Math.round(lat * 1e6), Math.round(lon * 1e6), 89);

/** Where the grass stands thick, 0 to 1: soft patches a few metres wide, between them it is short. */
function thickness({ lat, lon }) {
    const at = [(lon * 74500) / CLUSTER_M, (lat * 111320) / CLUSTER_M], cell = at.map(Math.floor), [u, v] = at.map((value, i) => { const t = value - cell[i]; return t * t * (3 - 2 * t); });
    const corner = (i, k) => (hash(cell[1] + k, cell[0] + i, 103) % 1024) / 1023;
    return (corner(0, 0) * (1 - u) + corner(1, 0) * u) * (1 - v) + (corner(0, 1) * (1 - u) + corner(1, 1) * u) * v;
}

/** What grows at a spot: 0 nothing but blades, 1 to COLOURS flowers. */
const flowerAt = (spot, meadow) => { const patch = patchOf(spot); return patch % (meadow ? 2 : IN_FLOWER) === 0 && placeNumber(spot) % 3 === 0 ? 1 + ((patch >>> 4) % COLOURS) : 0; };

/**
 * under(lat, lon) -> what lies there, the topmost first, or null. trees: [x, y, height, cell] of the trees that are planted.
 * -> { tufts: x, y, size, flowers + a number of its own below 1, the nearest first; leaves: x, y, height of the tree, a number of its own }
 */
export function bladesAround(center, frame, under, trees) {
    const here = frame.toXY(center.lat, center.lon), tufts = [], reach = BLADES_M[1] + BLADES_AGAIN_M;
    for (const spot of treeSpots(center, reach, SPACING_M)) {
        const things = under(spot.lat, spot.lon);
        if (!things || (things[0] && BUILT.has(things[0].layer))) continue;
        const is = (name) => things.some((one) => one.class === name), meadow = is('grass') || things.some((one) => one.layer === 'park');
        const own = (placeNumber(spot) >>> 7) % 1000;
        if (BARE.has(things.find((one) => one.layer === 'landcover')?.class)) { if (spot.roll < ON_BARE) tufts.push([...frame.toXY(spot.lat, spot.lon), 0.7 + own / 2200, own / 1001]); continue; }
        const thick = thickness(spot) - (1 - SHARE[is('wood') ? 'wood' : meadow ? 'meadow' : is('farmland') ? 'field' : 'other']);
        if (spot.roll >= (thick > 0 ? 0.55 + 2 * thick : ALONE)) continue;
        tufts.push([...frame.toXY(spot.lat, spot.lon), 0.7 + own / 2200 + Math.min(0.5, Math.max(0, thick) * 1.6), flowerAt(spot, meadow) + own / 1001]);
    }
    const near = trees.map((tree) => [Math.hypot(tree[0] - here[0], tree[1] - here[1]), tree]).filter(([away]) => away < reach).sort((a, b) => a[0] - b[0]);
    for (const [, [x, y]] of near) {
        const pick = hash(Math.round(x * 10), Math.round(y * 10), 97);
        for (let i = 0; i < AT_FOOT; i++) {
            const own = ((pick >>> (i * 5)) & 31) / 32, turn = ((i + own) / AT_FOOT) * 2 * Math.PI, off = FOOT_M[0] + (FOOT_M[1] - FOOT_M[0]) * own;
            tufts.push([x + Math.cos(turn) * off, y + Math.sin(turn) * off, 0.95 + own * 0.35, own * 0.99]);
        }
    }
    const leaves = near.filter(([, tree]) => !EVERGREEN.has(tree[3])).slice(0, LEAFY).flatMap(([, [x, y, tall]]) => [x, y, tall, (hash(Math.round(x * 10), Math.round(y * 10), 101) % 1000) / 1000]);
    const away = ([x, y]) => Math.hypot(x - here[0], y - here[1]);
    return { tufts: Float32Array.from(tufts.sort((a, b) => away(a) - away(b)).flat()), leaves: Float32Array.from(leaves) };
}
