// The overview of the home as numbers: how large the main cavern hangs in a window, and where every opening lies in it. Pure. The picture and its places:
// data/hollow.js; the camera that is moved over it: kit/pan.js.
import { HOLLOW } from '../../data/hollow.js';
import { within } from '../../kit/pan.js';

const LOW = 480; // px: a window lower than this has little room for the ledge
const LEDGE = { low: 66, high: 104 }, UNDER = 22; // px that the ledge in front takes, and how far the picture goes on behind it
const LEAST = 48; // px: what can be tapped
const SIDES = 28, ABOVE = 9; // units at either side and at the upper edge that are never seen: the eye moves a little, and what lies far back moves with it
const DRAGON = 140, PLANT = 85; // units: before a large opening a dragon is no higher than this; what grows there is measured by half an opening, but no wider one
const START = [0.47, 1]; // shares of the picture: where one comes in

/** How high a dragon stands before an opening, and by what its plants are measured, units. */
export const dragonHigh = ({ half, high }) => Math.min(high, half * 2, DRAGON), plantWide = ({ half }) => Math.min(half, PLANT);

/** Where a place [x, y, z] of the cavern is seen in the plane z = 0 by the eye at rest. */
const flat = ([x, y, z]) => { const share = HOLLOW.away / (HOLLOW.away - z); return [x * share, y * share]; };

/**
 * width, height: of the window, px. The cavern is larger than most windows: it is as high as an upright one, as wide as a wide one, and is panned the other way.
 * -> { unit: px per unit in the plane z = 0, middle: [x, y] px where the middle of the picture lies when nothing is moved, front: height of the ledge, top: y of the highest that is ever seen,
 *      doors: { [room id]: { x, y, width, height, foot: { x, y }, tall } } }: the opening of every cavern in the same px, at least so large that a finger
 *      finds it; foot: where one stands before it; tall: how high a dragon is seen there
 */
export function hollowOn(width, height) {
    const front = height < LOW ? LEDGE.low : LEDGE.high, high = height - front + UNDER, [wide, whole] = HOLLOW.unit;
    const unit = Math.max(width / (wide - 2 * SIDES), high / (whole - ABOVE)), middle = [width / 2, high / 2];
    const doors = Object.fromEntries(Object.entries(HOLLOW.doors).map(([id, door]) => {
        const { box: [left, top, right, bottom], at } = door;
        const px = (u, v) => [middle[0] + (u - 0.5) * wide * unit, middle[1] + (v - 0.5) * whole * unit];
        const [x0, y0] = px(left, top), [x1, y1] = px(right, bottom), broad = Math.max(LEAST, x1 - x0), deep = Math.max(LEAST, y1 - y0), [fx, fy] = flat(at);
        return [id, { x: (x0 + x1 - broad) / 2, y: (y0 + y1 - deep) / 2, width: broad, height: deep, foot: { x: middle[0] + fx * unit, y: middle[1] - fy * unit }, tall: dragonHigh(door) * unit * (HOLLOW.away / (HOLLOW.away - at[2])) }];
    }));
    return { unit, middle, size: HOLLOW.unit, away: HOLLOW.away, sides: SIDES, above: ABOVE, front, under: UNDER, top: middle[1] - (whole / 2 - ABOVE) * unit, doors };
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

/** Where one comes in: the whole height or width of the cavern, seen from its foot. */
export const firstLook = (seen, width, height) => within(seen, { x: seen.middle[0] + (START[0] - 0.5) * HOLLOW.unit[0] * seen.unit, y: seen.middle[1] + (START[1] - 0.5) * HOLLOW.unit[1] * seen.unit, zoom: 1 }, width, height);
