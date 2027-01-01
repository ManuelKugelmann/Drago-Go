// The overview of the home as numbers: how large the main cavern hangs in a window, and where every opening lies in it. Pure. The picture and its places:
// data/hollow.js; the camera that is moved over it: kit/pan.js.
import { HOLLOW } from '../../data/hollow.js';
import { within } from '../../kit/pan.js';
import { WALKED_TO } from '../../scene3d/maths.js';
import { boardBox } from './signs.js';

const LOW = 480; // px: a window lower than this has little room for the things in front
const FRONT = { low: 66, high: 92 }; // px: how high they are
export const LEAST = 48; // px: what can be tapped
const SIDES = 28, ABOVE = 9, BELOW = 4; // units at either side, at the upper and at the lower edge that are never seen: the eye moves a little, and what lies far back moves with it
const DRAGON = 140; // units: before a large opening a dragon is no higher than this
const START = [0.47, 1]; // shares of the picture: where one comes in
const FIRST = 1.55; // and how much nearer than the whole of it: so large that one sees through every opening what is in there
const END = [Math.min(0, ...HOLLOW.wings.map(({ across }) => across[0])), Math.max(1, ...HOLLOW.wings.map(({ across }) => across[1]))]; // shares of the picture: where its wings end, as far to the left as to the right
const LETTERS = { px: 14, units: 21.6 }; // on its signs: px at least as they are seen first, and how high they are painted

/** How high a dragon stands before an opening, units. */
export const dragonHigh = ({ half, high }) => Math.min(high, half * 2, DRAGON);

const PLACES = [[0, 6, 0.82], [-0.62, 2, 0.7], [0.62, -1, 0.64], [1.05, 8, 0.66]]; // before an opening: how far aside (shares of half its width, or of a dragon's height), units nearer to the child, how high; the last one is a visitor's
// where the board of a cavern stands on its ledge, not below it: who would hide it stands behind it, and beside it. [units aside, up, nearer] from the place of its opening, by place
const BY_THE_BOARD = { 'cave-fire': { 1: [-134, 11, -84] }, 'cave-desert': { 0: [9, 0, 6], 1: [-72, 6, -56] } };
// where the ledge reaches higher than the opening ends, or rock stands beside it: on the upper edge of that ledge, before the rock. The same numbers.
const ON_THE_LEDGE = {
    'cave-ice': { 0: [30, -17, 121], 1: [-42, -26, 141], 2: [108, -11, 109], 3: [157, -8, 75] },
    nest: { 2: [50, 5, 17] },
    play: { 2: [33, 6, 68] },
    sea: { 0: [33, -11, 119], 1: [-24, -8, 120], 2: [84, -8, 83] },
    gate: { 0: [-15, -14, 74], 1: [-75, -8, 72], 2: [50, -9, 52] },
    nest5: { 0: [-8, 3, 42], 1: [-85, 2, 22], 2: [38, 6, 35] },
    station: { 2: [49, 6, 11] },
    sky: { 0: [88, -16, 90], 1: [26, -28, 103], 2: [148, -7, 61] },
};
/** Where the first, second, third dragon stands before an opening. -> { at, tall } */
export function placeBefore(id, place) {
    const { at: [x, y, z], half } = HOLLOW.doors[id], high = dragonHigh(HOLLOW.doors[id]), [aside, nearer, small] = PLACES[Math.min(place, PLACES.length - 1)];
    const by = (BY_THE_BOARD[id] ?? ON_THE_LEDGE[id])?.[place] ?? [aside * Math.min(half, high), 0, nearer];
    return { at: [x + by[0], y + by[1], z + by[2]], tall: high * small };
}
const WIDE = 150; // units, half an opening: beside three dragons a fourth is seen there, at a narrower one it would stand in the rock
/** Whether a visitor finds a place before an opening where so many dragons live. */
export const hasRoom = (id, crowd) => crowd < PLACES.length - 1 || HOLLOW.doors[id].half > WIDE;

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
        const [x0, y0] = px(left, top), [x1, y1] = px(right, bottom), broad = Math.max(LEAST, x1 - x0), deep = Math.max(LEAST, y1 - y0), [fx, fy] = flat(placeBefore(id, 0).at);
        return [id, { x: (x0 + x1 - broad) / 2, y: (y0 + y1 - deep) / 2, width: broad, height: deep, foot: { x: middle[0] + fx * unit, y: middle[1] - fy * unit }, tall: dragonHigh(door) * unit * (HOLLOW.away / (HOLLOW.away - at[2])) }];
    }));
    return { unit, middle, size: [wide * (END[1] - END[0]), whole], away: HOLLOW.away, sides: SIDES, above: ABOVE, below: BELOW, front, first: Math.max(FIRST, LETTERS.px / LETTERS.units / unit), top: middle[1] - (whole / 2 - ABOVE) * unit, doors };
}

/** A part of the picture on the page, at least so large that a finger finds it. now: of hollowOn(); part: [left, top, right, bottom] in shares of the picture. -> { x, y, width, height }, px */
export function partOn({ unit, middle }, [left, top, right, bottom], least = 0) {
    const [wide, high] = HOLLOW.unit.map((side) => side * unit), width = Math.max(least, (right - left) * wide), height = Math.max(least, (bottom - top) * high);
    return { x: middle[0] + ((left + right) / 2 - 0.5) * wide - width / 2, y: middle[1] + ((top + bottom) / 2 - 0.5) * high - height / 2, width, height };
}

export const WALKED = [130, 60]; // units: so far aside, and up or down, the eye is of what is seen at the edge of the window. It walks along the wall with whoever moves the picture: near rock passes what lies behind it
/** camera: kit/pan.js. -> [across, up, distance] for view.walk of the stage (scene3d/stage.js): the nearer the picture, the more, since less of it is seen */
export const walkIn = ({ unit }, { zoom }, width, height) => [...[width, height].map((side, i) => Math.min(1, (2 * WALKED[i] * unit * zoom) / side)), HOLLOW.away];
/** How far from its place in the painting something is seen then, px as in hollowOn(). x, y: that place, z: as in HOLLOW.doors */
export const walkedPast = ([across, up, away], { x: cx, y: cy }, x, y, z) => { const back = 1 - away / Math.min(away - z, WALKED_TO * away); return [(cx - x) * across * back, (cy - y) * up * back]; };

/** Where the first, second, third dragon before an opening is seen. -> { x, y: of its feet, tall }, px as in hollowOn() */
export function standsAt({ unit, middle }, id, place) {
    const { at, tall } = placeBefore(id, place), [x, y] = flat(at);
    return { x: middle[0] + x * unit, y: middle[1] - y * unit, tall: (tall * unit * HOLLOW.away) / (HOLLOW.away - at[2]) };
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

export const SIGNS_END = 66, WAY_OUT = 84, NAME = 190, THOUGHT = 40; // px: what hangs at the upper edge reaches so far down, the way out so far to the right, the name so far to both sides; how high a thought is
const SHIFTS = [0, 1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 6].map((step) => step * 20); // px up or down, the nearest first
/** Whether a cavern's board can be seen in part only: it hangs behind the way out or the name. */
export function isCut(id, camera, seen, width, height) {
    const [left, top, right, bottom] = boardBox(id).map((share, i) => {
        const at = seen.middle[i % 2] + (share - 0.5) * HOLLOW.unit[i % 2] * seen.unit;
        return i % 2 ? (at - camera.y) * camera.zoom + height / 2 : (at - camera.x) * camera.zoom + width / 2;
    });
    return bottom > 0 && top < SIGNS_END && right > 0 && (left < WAY_OUT || (left < width / 2 + NAME && right > width / 2 - NAME));
}
const STANDS = [96, 104]; // px: how wide and high the basket and the notice board are, in the lower corners
/** Whether a thought whose upper edge has its middle at x, y (px of the window) would hang behind the way out or the name, or behind what stands in the lower corners. */
export const isBehind = (x, y, width, height) => (y > -THOUGHT && y < SIGNS_END - THOUGHT / 2 && (x < WAY_OUT + THOUGHT / 2 || Math.abs(x - width / 2) < NAME))
    || (y > height - STANDS[1] - THOUGHT / 2 && (x < STANDS[0] || x > width - STANDS[0]));
/** Whether a thought there would hang over these words: [left, top, right, bottom] px of the window. */
export const isOnWords = (x, y, [left, top, right, bottom]) => x > left - THOUGHT / 2 && x < right + THOUGHT / 2 && y > top - THOUGHT && y < bottom;
/** Whether something at this spot is in the window and not behind what stands or hangs at its edges. */
export const isSeen = (x, y, width, height) => x > 0 && x < width && y > SIGNS_END && y < height && !(y > height - STANDS[1] && (x < STANDS[0] || x > width - STANDS[0]));
const AIR = 16; // px: beside a dragon that shall be seen
/** Where the first dragon before an opening is seen: [left, top, right, bottom] px of the window. */
export function dragonSeen(id, camera, seen, width, height) {
    const { foot, tall } = seen.doors[id], x = (px) => (px - camera.x) * camera.zoom + width / 2, y = (px) => (px - camera.y) * camera.zoom + height / 2;
    return [x(foot.x - tall / 2), y(foot.y - tall), x(foot.x + tall / 2), y(foot.y)];
}
/** So far a stretch must be moved until it lies between two edges; is it longer than that, its end counts. */
const into = (from, to, first, last) => (to > last ? last - to : Math.min(last - to, Math.max(0, first - from)));
const awayFrom = (id, camera, seen, width, height) => { const [left, top, right, bottom] = dragonSeen(id, camera, seen, width, height); return [into(left, right, AIR, width - AIR), into(top, bottom, SIGNS_END + AIR, height - seen.front - AIR)]; };
/** The first of these views with as few boards as possible behind the signs. */
function clearest(looks, seen, width, height) {
    let best = null, least = Infinity;
    for (const look of looks) {
        const cut = Object.keys(HOLLOW.doors).filter((id) => isCut(id, look, seen, width, height)).length;
        if (cut < least) [best, least] = [look, cut];
        if (!least) break;
    }
    return best;
}
const NEAR = SHIFTS.flatMap((x) => SHIFTS.map((y) => [x, y])).sort((a, b) => Math.hypot(...a) - Math.hypot(...b)); // px, the nearest first
/** This view and those a little aside, higher or lower, the nearest first, in which the dragon there is seen as well. */
function around(look, id, seen, width, height) {
    const hidden = (one) => awayFrom(id, one, seen, width, height).reduce((all, way) => all + Math.abs(way), 0), most = hidden(look) + 0.5;
    return NEAR.map(([x, y]) => within(seen, { ...look, x: look.x + x / look.zoom, y: look.y + y / look.zoom }, width, height)).filter((one) => hidden(one) <= most);
}
/** Where one comes in when dragons stand before these openings, the one that needs the child most first: if none of them would be seen, the view goes as far aside and up as it takes to see that one, and a little on if a board would hang behind the signs there. */
export function lookFor(ids, seen, width, height) {
    const start = firstLook(seen, width, height), ways = ids.map((id) => awayFrom(id, start, seen, width, height));
    if (!ids.length || ways.some(([x, y]) => !x && !y)) return start;
    const look = within(seen, { ...start, x: start.x - ways[0][0] / start.zoom, y: start.y - ways[0][1] / start.zoom }, width, height);
    return clearest(around(look, ids[0], seen, width, height), seen, width, height);
}
const ROUND = 12; // px that stay free beside what is looked at
/** All of these at once, as near as the window allows, under the signs and, if there is room, beside what stands in the right lower corner. boxes: [{ x, y, width, height }], px as in hollowOn() */
export function lookOver(boxes, seen, width, height) {
    const left = Math.min(...boxes.map(({ x }) => x)), right = Math.max(...boxes.map((one) => one.x + one.width)), top = Math.min(...boxes.map(({ y }) => y)), foot = Math.max(...boxes.map((one) => one.y + one.height));
    const zoom = Math.max(1, Math.min(seen.first, (width - 2 * ROUND) / (right - left), (height - SIGNS_END - 2 * ROUND) / (foot - top)));
    const middle = Math.min(left + (width / 2 - ROUND) / zoom, Math.max((left + right) / 2, right - (width / 2 - STANDS[0]) / zoom));
    return within(seen, { x: middle, y: (top + foot) / 2 - SIGNS_END / 2 / zoom, zoom }, width, height);
}
/** Where one comes in: at its foot, a little higher or lower if a board would hang behind the signs there. */
export function firstLook(seen, width, height) {
    const foot = within(seen, { x: seen.middle[0] + (START[0] - 0.5) * HOLLOW.unit[0] * seen.unit, y: seen.middle[1] + (START[1] - 0.5) * HOLLOW.unit[1] * seen.unit, zoom: seen.first }, width, height);
    return clearest(SHIFTS.map((px) => within(seen, { ...foot, y: foot.y - px / seen.first }, width, height)), seen, width, height);
}
