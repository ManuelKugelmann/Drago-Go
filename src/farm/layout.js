// Where the beds lie on the hill, for every shape of window. Pure: numbers of the hill's own world (data/schoolway.js) in and out.
import { BUILDS } from '../data/farmBuilds.js';
import { EYE } from '../data/schoolway.js';

const GAP = { near: 0.32, wide: 0.6 }, EDGE = 0.14; // between two beds in a narrow and in a wide window, and beside the outer ones
const MOST_WIDE = { near: 2.1, wide: 2.7 }, LEAST_WIDE = 1.2, DEEP = 0.8; // units; how deep a bed is against its width
const FROM_WIDE = 9, ASIDE = 1.5; // units; so much room the dragon takes beside the outer beds of a wide window
/** z of the rows, the nearest last. An upright window has three rows of two, a wide one two of three; seen from a phone held sideways all lie beside each other, if there is room. */
const UPRIGHT = [-1.1, 1.7], WIDE = [-2.1, 1], LOW = [1.1], LANE = 1.05;
/** Row and column of every bed of data/crops.js, by the number of columns: the two that are not cleared yet lie behind or aside. */
const PLACES = { 2: [[1, 0], [1, 1], [2, 0], [2, 1], [0, 0], [0, 1]], 3: [[0, 0], [0, 1], [1, 0], [1, 1], [0, 2], [1, 2]], 6: [0, 1, 2, 3, 4, 5].map((column) => [0, column]) };
const BASKET_Z = { corner: 3.1, beside: 1.6 };

const FRONT = { z: 3.3, apart: 2.3, size: 0.56, stand: 2.5 }, HALF_DRAGON = 0.6; // where things are built in a low window, smaller, for they are nearer than anything else

const enlarge = (z) => EYE[2] / (EYE[2] - z);

/** seen: the window in the plane z = 0 { left, right }; low: a phone held sideways.
 *  -> [{ x, z, wide, deep, stand: [x, z] }] in the order of the beds; stand: where the dragon works at this bed. On the lane before the nearest row in an upright window,
 *  beside the outer beds in a wide one, before all beds in a low one: the question hangs over what lies behind it. */
export function bedsIn(seen, low) {
    const across = seen.right - seen.left, wider = across > FROM_WIDE, gap = wider ? GAP.wide : GAP.near, most = wider ? MOST_WIDE.wide : MOST_WIDE.near;
    const wideIn = (columns, near, aside) => Math.min(most, (across / enlarge(near) - 2 * (EDGE + aside) - (columns - 1) * gap) / columns);
    const columns = !wider ? 2 : low && wideIn(6, LOW[0], 0) >= LEAST_WIDE ? 6 : 3, near = { 2: UPRIGHT, 3: WIDE, 6: LOW }[columns].at(-1);
    const wide = wideIn(columns, near, wider && !low ? ASIDE : 0), deep = wide * DEEP, rows = { 2: [UPRIGHT[0] - deep - LANE, ...UPRIGHT], 3: WIDE, 6: LOW }[columns];
    const before = near + deep * 0.5 + 0.8, edge = seen.right / enlarge(before) - 0.95;
    return PLACES[columns].map(([row, column], i) => {
        const place = column - (columns - 1) / 2, x = place * (wide + gap) + Math.sin(i * 2.3) * 0.05, z = rows[row] + Math.sin(i * 1.7 + 1) * 0.08;
        const inFront = z + deep * 0.5 + 0.3, behind = z - deep * 0.5 - 0.42;
        const stand = low ? [Math.max(-edge, Math.min(edge, x - wide * 0.2)), before] : !wider ? (row === 2 ? [x, behind] : [x * 0.4, UPRIGHT[0] + deep * 0.5 + 0.3])
            : place ? [x + Math.sign(place) * (wide * 0.5 + 0.85), z] : [x - (wide + gap) / 2, row ? behind : inFront];
        return { x, z, wide, deep, stand };
    });
}

/** Where the basket stands: beside the last bed, where there is room, else in the corner before the beds. -> [x, z] */
export function basketAt(seen, beds) {
    const last = beds.toSorted((a, b) => a.x - b.x).at(-1), dragon = last.stand[0] > last.x ? ASIDE : 0, beside = last.x + last.wide / 2 + dragon + 0.75;
    return beside < seen.right / enlarge(BASKET_Z.beside) - 0.5 ? [beside, BASKET_Z.beside] : [seen.right / enlarge(BASKET_Z.corner) - 0.45, BASKET_Z.corner];
}

/** Where things are built: behind the beds, or before them in a low window, which shows little of what lies behind; basket: its [x, z]. -> { behind, places: [{ x, z, size, stand: [x, z] }] in the order of BUILDS } */
export function sitesAt(seen, low, basket) {
    const all = Object.values(BUILDS), half = ({ high }, size = 1) => high * size * 0.51;
    if (low) {
        const left = seen.left / enlarge(FRONT.z), room = (basket[0] - 0.45 - left) / all.length, apart = Math.min(FRONT.apart, room), middle = left + room * all.length / 2;
        return { behind: false, places: all.map((one, i) => {
            const x = middle + (i - (all.length - 1) / 2) * apart;
            return { x, z: FRONT.z, size: FRONT.size, stand: [x + (x > middle ? -1 : 1) * (half(one, FRONT.size) + HALF_DRAGON), FRONT.stand] };
        }) };
    }
    const from = Math.max(...all.map(({ at }) => at[0])), last = all.reduce((most, one) => (one.at[0] < most.at[0] ? one : most));
    const closer = Math.min(1, (seen.right / enlarge(last.at[1]) - half(last) + from) / (from - last.at[0])); // a narrow window pushes them together
    return { behind: true, places: all.map((one) => {
        const x = from + (one.at[0] - from) * closer, z = one.at[1];
        return { x, z, size: 1, stand: [x + (one.at[0] === from ? -1 : 1) * (half(one) + HALF_DRAGON), z + 0.55] };
    }) };
}

/** The plants of a bed, in rows that run across it. count: [behind, in front]; seed: gives every bed its own. -> [{ x, z, size, turned }] from the middle of the bed */
export function plantsIn({ wide, deep }, count, seed) {
    const shake = (i, by) => Math.sin(seed * 7.1 + i * 4.7) * by;
    return count.flatMap((many, row) => Array.from({ length: many }, (_, i) => {
        const n = row * 10 + i, inside = wide * (row ? 0.8 : 0.72);
        return { x: ((i + 0.5) / many - 0.5) * inside + shake(n, 0.05), z: (row ? 0.28 : -0.18) * deep + shake(n + 3, 0.05), size: 1 + shake(n + 5, 0.1), turned: (n + seed) % 2 === 1 };
    }));
}

const AIR = 6; // px between two signs and to the edge of the window
/**
 * So far aside (px) goes each sign, so that none is cut off by the window or lies on its neighbour.
 * signs: [{ x: its middle, y, wide, tall }], wide: of the window. -> [px], in the same order
 */
export function signsApart(signs, wide) {
    const at = signs.map(({ x }) => x), order = signs.map((_, i) => i).sort((a, b) => signs[a].x - signs[b].x);
    const level = (a, b) => Math.abs(signs[a].y - signs[b].y) < Math.max(signs[a].tall, signs[b].tall); // beside each other, not one below the other
    const apart = (a, b) => (signs[a].wide + signs[b].wide) / 2 + AIR;
    order.forEach((i, n) => { at[i] = Math.max(at[i], AIR + signs[i].wide / 2, ...order.slice(0, n).filter((j) => level(i, j)).map((j) => at[j] + apart(i, j))); });
    [...order].reverse().forEach((i, n, back) => { at[i] = Math.min(at[i], wide - AIR - signs[i].wide / 2, ...back.slice(0, n).filter((j) => level(i, j)).map((j) => at[j] - apart(i, j))); });
    return at.map((x, i) => Math.round(x - signs[i].x));
}
