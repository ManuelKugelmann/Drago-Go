// Where the beds lie on the hill, for every shape of window. Pure: numbers of the hill's own world (data/schoolway.js) in and out.
import { EYE } from '../data/schoolway.js';

const GAP = { near: 0.32, wide: 0.6 }, EDGE = 0.14; // between two beds in a narrow and in a wide window, and beside the outer ones
const MOST_WIDE = { near: 2.1, wide: 2.7 }, DEEP = 0.8; // units; how deep a bed is against its width
/** Two rows of two in an upright window; as many of them as fit beside each other in a wide one. z: of the rows, the nearest last. */
const UPRIGHT = [-1.1, 1.7], WIDE = [-2.1, 1], LOW = [1.1], FROM_WIDE = 9;
const BASKET_Z = { corner: 3.1, beside: 1.6 };

const enlarge = (z) => EYE[2] / (EYE[2] - z);
const lane = (x, z, deep, behind) => (behind ? [x * 0.4, z + deep * 0.5 + 0.3] : [x, z - deep * 0.5 - 0.42]);

/** seen: the window in the plane z = 0 { left, right }; low: a phone held sideways; many: beds.
 *  -> [{ x, z, wide, deep, stand: [x, z] }], stand: where the dragon works at this bed. On the lane between the rows in an upright window, at its outer side in a wide
 *  one, before all beds in a low one: the question hangs over what lies behind it. */
export function bedsIn(seen, low, many) {
    const across = seen.right - seen.left, wider = across > FROM_WIDE, gap = wider ? GAP.wide : GAP.near, rows = !wider ? UPRIGHT : low ? LOW : WIDE, columns = Math.ceil(many / rows.length);
    const near = rows.at(-1), room = across / enlarge(near) - 2 * EDGE, wide = Math.min(wider ? MOST_WIDE.wide : MOST_WIDE.near, (room - (columns - 1) * gap) / columns), deep = wide * DEEP;
    const before = near + deep * 0.5 + 0.8, most = seen.right / enlarge(before) - 0.95;
    return Array.from({ length: many }, (_, i) => {
        const row = rows[Math.floor(i / columns)], place = (i % columns) - (columns - 1) / 2;
        const x = place * (wide + gap) + Math.sin(i * 2.3) * 0.05, z = row + Math.sin(i * 1.7 + 1) * 0.08;
        return { x, z, wide, deep, stand: low ? [Math.max(-most, Math.min(most, x - wide * 0.2)), before] : !wider ? lane(x, z, deep, i < columns) : [x + Math.sign(place) * (wide * 0.5 + 0.85), z] };
    });
}

/** Where the basket stands: beside the last bed, where there is room, else in the corner before the beds. -> [x, z] */
export function basketAt(seen, beds) {
    const last = beds.at(-1), beside = last.x + last.wide / 2 + 0.75;
    return beside < seen.right / enlarge(BASKET_Z.beside) - 0.5 ? [beside, BASKET_Z.beside] : [seen.right / enlarge(BASKET_Z.corner) - 0.45, BASKET_Z.corner];
}

/** The plants of a bed, in rows that run across it. count: [behind, in front]; seed: gives every bed its own. -> [{ x, z, size, turned }] from the middle of the bed */
export function plantsIn({ wide, deep }, count, seed) {
    const shake = (i, by) => Math.sin(seed * 7.1 + i * 4.7) * by;
    return count.flatMap((many, row) => Array.from({ length: many }, (_, i) => {
        const n = row * 10 + i, inside = wide * (row ? 0.8 : 0.72);
        return { x: ((i + 0.5) / many - 0.5) * inside + shake(n, 0.05), z: (row ? 0.28 : -0.18) * deep + shake(n + 3, 0.05), size: 1 + shake(n + 5, 0.1), turned: (n + seed) % 2 === 1 };
    }));
}
