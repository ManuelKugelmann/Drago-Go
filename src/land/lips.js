// Where a hole is open to the lawn its turf hangs over the edge: the corner has given way, blades bend down into the hole, a few roots show under it. Pure.
import { DIG } from '../data/land.js';
import { chance } from './ground.js';

const { fine: FINE } = DIG, ROW = 1; // the row of points under the lawn that is asked: the uppermost one lies half in the grass
const LEAST = 0.35, WHOLE = 1.1; // cells: a narrower hole has no turf hanging into it; from this width on it hangs as far as it likes
const BLADES = { many: 19, long: [7, 22], wide: [0.6, 1.3], spread: 0.5 }, ROOTS = { many: 5, long: [8, 32], curl: 9 }; // px; spread: how far one leans out of the row, radians
const between = ([least, most], share) => least + (most - least) * share;

/**
 * from, to: columns of the land that are looked at; lawnAt(x): the row of the first ground there; farAt(x, y): the points of a cell (field.js at()).
 * -> [{ x: where the ground ends, in cells, side: 1 when the hole lies to the right of it, -1 to the left, size: 0..1, how much room there is }]
 */
export function lipsIn({ from, to, lawnAt, farAt }) {
    const found = [], fars = [];
    for (let x = from; x <= to; x++) fars.push(...farAt(x, lawnAt(x)).subarray(ROW * FINE, (ROW + 1) * FINE));
    const edge = (n) => from + (n + 0.5 + fars[n] / (fars[n] - fars[n + 1])) / FINE; // between the point n and the next one
    for (let n = 0, start = null; n + 1 < fars.length; n++) {
        if (fars[n] >= 0 && fars[n + 1] < 0) start = edge(n);
        if (fars[n] >= 0 || fars[n + 1] < 0 || start === null) continue; // a hole that begins or ends out of sight shows no edge there
        const end = edge(n), size = Math.min(1, (end - start) / WHOLE);
        if (end - start >= LEAST) found.push({ x: start, side: 1, size }, { x: end, side: -1, size });
        start = null;
    }
    return found;
}

/**
 * The turf at such an edge, px from the point where the lawn ends: the first number towards the hole, the second down. seed: of the land.
 * -> { sod: [[x, y] ...], a closed outline to be drawn round, blades: [{ tone: 0..1, darker further down, root, bend, tip }] as in fringe.js, roots: [{ tone, from, bend, to }] }
 */
export function turfAt({ x, side, size }, seed) {
    const place = Math.round(x * 2) * 2 + (side > 0 ? 1 : 0), any = (salt, n = 0) => chance(seed, salt, place, n), wide = between([0.8, 1.2], any(301)) * size, deep = between([0.8, 1.25], any(302));
    const sod = [[-22, -4], [-8, -7], [4 * wide, -5], [10 * wide, 3], [8 * wide, 11 * deep], [1, 10 * deep], [-7, 5], [-20, 2]];
    const blades = Array.from({ length: BLADES.many }, (_, n) => {
        const along = (n + any(303, n)) / BLADES.many, turn = -1.35 + along * 2.45 + (any(311, n) - 0.5) * BLADES.spread, reach = between(BLADES.long, any(304, n) ** 1.5) * (0.5 + 0.5 * size), half = between(BLADES.wide, any(305, n)); // from upright to hanging
        const root = [-9 + along * (9 + 8 * wide), -4 + along * along * 10 * deep], knee = [root[0] + Math.cos(turn) * reach * 0.6, root[1] + Math.sin(turn) * reach * 0.6], across = [-Math.sin(turn), Math.cos(turn)];
        const both = (point, part) => [-1, 1].map((s) => point.map((one, i) => one + across[i] * s * part));
        return { tone: any(306, n) * (1 - 0.6 * along), root: both(root, half), bend: both(knee, half * 0.8), tip: [root[0] + Math.cos(turn) * reach, root[1] + Math.sin(turn) * reach + reach * 0.3 * along + 1] };
    });
    const roots = Array.from({ length: ROOTS.many }, (_, n) => {
        const from = [-2 + any(307, n) * 7 * wide, 7 * deep], reach = between(ROOTS.long, any(308, n)), aside = (any(309, n) - 0.4) * ROOTS.curl;
        return { tone: any(310, n), from, bend: [from[0] + aside, from[1] + reach * 0.5], to: [from[0] - aside * 0.4, from[1] + reach] };
    });
    return { sod, blades, roots };
}
