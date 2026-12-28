// Where the beds lie on the hill, for every shape of window. Pure: numbers of the hill's own world (data/schoolway.js) in and out.
import { BUILDS } from '../data/farmBuilds.js';
import { FIELDS } from '../data/farmFields.js';
import { EYE } from '../data/schoolway.js';
import { spotIn } from './bed.js';
import { stepOf } from './ground.js';

const FROM_WIDE = 9, LEAST_WIDE = 1.2, ASIDE = 1.5, BEFORE = 2.9; // units: from here on a window is wide; the narrowest bed a finger hits in a low one; so much room the dragon takes beside the outer beds; z where it stands in a low window
const BASKET_Z = { corner: 3.1, beside: 1.6 };

const FRONT = { z: 3.3, apart: 2.3, size: 0.56, stand: 2.5 }, HALF_DRAGON = 0.6; // where things are built in a low window, smaller, for they are nearer than anything else

const enlarge = (z) => EYE[2] / (EYE[2] - z);

/** seen: the window in the plane z = 0 { left, right }; low: a phone held sideways. -> { beds, path, tufts: as in data/farmFields.js, steps: as stepOf of ground.js } for just this window */
export function fieldIn(seen, low) {
    const across = seen.right - seen.left, share = (field) => Math.min(field.most, across / field.across), narrowest = Math.min(...FIELDS.low.beds.map(({ wide }) => wide)) * share(FIELDS.low);
    const field = across <= FROM_WIDE ? FIELDS.upright : low && narrowest >= LEAST_WIDE ? FIELDS.low : FIELDS.wide, more = share(field), edge = (z) => seen.right / enlarge(z) - 0.95;
    return {
        beds: field.beds.map(({ stand, rear = false, ...bed }) => {
            const [x, z] = low ? [bed.x - bed.wide * 0.2, BEFORE] : stand;
            return { ...bed, rear: rear && !low, x: bed.x * more, wide: bed.wide * more, stand: [Math.max(-edge(z), Math.min(edge(z), x * more)), z] };
        }),
        steps: field.steps.map(({ from = -Infinity, to = Infinity, ...step }) => stepOf({ ...step, from: from * more, to: to * more })),
        path: field.path.map(([x, z]) => [x * more, z]),
        tufts: field.tufts.map((tuft) => ({ ...tuft, x: tuft.x * more })),
    };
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
export function plantsIn(bed, count, seed) {
    const shake = (i, by) => Math.sin(seed * 7.1 + i * 4.7) * by;
    return count.flatMap((many, row) => Array.from({ length: many }, (_, i) => {
        const n = row * 10 + i, { x, z } = spotIn(bed, ((i + 0.5) / many - 0.5) * (row ? 0.8 : 0.72), row ? 0.28 : -0.18);
        return { x: x + shake(n, 0.05), z: z + shake(n + 3, 0.05), size: 1 + shake(n + 5, 0.1), turned: (n + seed) % 2 === 1 };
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
