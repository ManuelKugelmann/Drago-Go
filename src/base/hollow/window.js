// The overview of the home as numbers: how large the main cavern hangs in a window, and where every opening lies in it. Pure. The picture and its places:
// data/hollow.js; the camera that is moved over it: kit/pan.js.
import { HOLLOW } from '../../data/hollow.js';
import { within } from '../../kit/pan.js';

const LOW = 480; // px: a window lower than this has little room for the things in front
const FRONT = { low: 66, high: 92 }; // px: how high they are
const LEAST = 48; // px: what can be tapped
const SIDES = 28, ABOVE = 9, BELOW = 4; // units at either side, at the upper and at the lower edge that are never seen: the eye moves a little, and what lies far back moves with it
const DRAGON = 140; // units: before a large opening a dragon is no higher than this
const START = [0.47, 1]; // shares of the picture: where one comes in
const FIRST = 1.55; // and how much nearer than the whole of it: so large that one sees through every opening what is in there
const END = [Math.min(0, ...HOLLOW.wings.map(({ across }) => across[0])), Math.max(1, ...HOLLOW.wings.map(({ across }) => across[1]))]; // shares of the picture: where its wings end, as far to the left as to the right
const LETTERS = { px: 11, units: 17 }; // on its signs: px at least as they are seen first, and how high they are painted

/** How high a dragon stands before an opening, units. */
export const dragonHigh = ({ half, high }) => Math.min(high, half * 2, DRAGON);

const PLACES = [[0, 6, 0.82], [-0.62, 2, 0.7], [0.62, -1, 0.64], [1.05, 8, 0.66]]; // before an opening: how far aside (shares of half its width, or of a dragon's height), units nearer to the child, how high; the last one is a visitor's
// where the board of a cavern stands on its ledge, not below it: who would hide it stands behind it, and beside it. [units aside, up, nearer] from the place of its opening, by place
const BY_THE_BOARD = { 'cave-fire': { 1: [-134, 11, -84] }, 'cave-desert': { 0: [9, 0, 6], 1: [-72, 6, -56] } };
/** Where the first, second, third dragon stands before an opening. -> { at, tall } */
export function placeBefore(id, place) {
    const { at: [x, y, z], half } = HOLLOW.doors[id], high = dragonHigh(HOLLOW.doors[id]), [aside, nearer, small] = PLACES[Math.min(place, PLACES.length - 1)];
    const by = BY_THE_BOARD[id]?.[place] ?? [aside * Math.min(half, high), 0, nearer];
    return { at: [x + by[0], y + by[1], z + by[2]], tall: high * small };
}

const EGG = [0.5, 16, 0.6], UP = 5; // the same of the egg: beside the first one, before the third, so far out that the stones of its bed lie on the ledge
/** Where the egg lies in the opening of its cavern. -> { at, tall } */
export function eggIn(id) {
    const { at: [x, y, z], half } = HOLLOW.doors[id], high = dragonHigh(HOLLOW.doors[id]), [aside, nearer, small] = EGG;
    return { at: [x + aside * half, y + UP, z + nearer], tall: high * small };
}

/** Where a place [x, y, z] of the cavern is seen in the plane z = 0 by the eye at rest. */
const flat = ([x, y, z]) => { const share = HOLLOW.away / (HOLLOW.away - z); return [x * share, y * share]; };

/**
 * width, height: of the window, px. The cavern is larger than the window: brought no nearer its middle part is as high as an upright one, as wide as a wide one.
 * -> { unit: px per unit in the plane z = 0, middle: [x, y] px where the middle of the picture lies when nothing is moved, front: height of the things in front, first: how much nearer it is seen when one comes in (in a small window nearer, so that the names can be read), top: y of the highest that is ever seen,
 *      doors: { [room id]: { x, y, width, height, foot: { x, y }, tall } } }: the opening of every cavern in the same px, at least so large that a finger
 *      finds it; foot: where one stands before it; tall: how high a dragon is seen there
 */
export function hollowOn(width, height) {
    const front = height < LOW ? FRONT.low : FRONT.high, [wide, whole] = HOLLOW.unit;
    const unit = Math.max(width / (wide - 2 * SIDES), height / (whole - ABOVE - BELOW)), middle = [width / 2, height / 2];
    const doors = Object.fromEntries(Object.entries(HOLLOW.doors).map(([id, door]) => {
        const { box: [left, top, right, bottom], at } = door;
        const px = (u, v) => [middle[0] + (u - 0.5) * wide * unit, middle[1] + (v - 0.5) * whole * unit];
        const [x0, y0] = px(left, top), [x1, y1] = px(right, bottom), broad = Math.max(LEAST, x1 - x0), deep = Math.max(LEAST, y1 - y0), [fx, fy] = flat(at);
        return [id, { x: (x0 + x1 - broad) / 2, y: (y0 + y1 - deep) / 2, width: broad, height: deep, foot: { x: middle[0] + fx * unit, y: middle[1] - fy * unit }, tall: dragonHigh(door) * unit * (HOLLOW.away / (HOLLOW.away - at[2])) }];
    }));
    return { unit, middle, size: [wide * (END[1] - END[0]), whole], away: HOLLOW.away, sides: SIDES, above: ABOVE, below: BELOW, front, first: Math.max(FIRST, LETTERS.px / LETTERS.units / unit), top: middle[1] - (whole / 2 - ABOVE) * unit, doors };
}

/** The cavern whose opening is at a point, or next to it (within `reach` px); null: only rock there. x, y: px as in hollowOn(). */
export function doorAt(doors, x, y, reach = 0) {
    let best = null, least = Infinity;
    for (const [id, box] of Object.entries(doors)) {
        const apart = Math.hypot(Math.max(box.x - x, 0, x - box.x - box.width), Math.max(box.y - y, 0, y - box.y - box.height));
        const middle = Math.hypot(x - box.x - box.width / 2, y - box.y - box.height / 2);
        if (apart <= reach && apart * 1000 + middle < least) { best = id; least = apart * 1000 + middle; }
    }
    return best;
}

/** Where one comes in: at its foot. */
export const firstLook = (seen, width, height) => within(seen, { x: seen.middle[0] + (START[0] - 0.5) * HOLLOW.unit[0] * seen.unit, y: seen.middle[1] + (START[1] - 0.5) * HOLLOW.unit[1] * seen.unit, zoom: seen.first }, width, height);
