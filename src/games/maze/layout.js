// "Rechenhöhle": where things stand in the cave, pure. The cave is laid out on a sheet 360 wide and 480 high (maze.css makes
// it as large as the screen allows): the dragon starts at the bottom, the trail winds up past the signs to two to five openings
// in the rock: it runs on to one of them, and a branch leaves it for each of the others, every one at its own height. What stands farther up is farther away and smaller. The ground itself lies flat before the same eye: what is drawn
// on it is laid out in its own measure (onGround), and gets narrower into the distance by itself.
import { WAYS_IN } from '../../data/mazeWalls.js';

export const SHEET = { wide: 360, high: 480 };
export const ROCK = 184; // where the rock meets the ground; the openings are in it, only their thresholds lie on the ground
export const START = [88, 442]; // the dragon's feet
const DOOR = 112; // the most room an opening takes with its number
export const EYE = 74; // so far above the sheet things would be too far away to be seen
export const GROUND = { reach: 400, deep: 597, away: 520 }; // half its width; how far it goes; how far before its near edge the eye is
const FORK = { x: 178, past: 14 }; // from here on the trail parts: so far up from where the dragon stops at the last sign
// Where the branch to each opening leaves the trail, as a share of its way from there to the rock; null: the opening the trail itself runs on to.
// Never two at one height, the outer ones first, and the trail does not run on up the very middle where it need not.
const PARTS = { 2: [null, 0.35], 3: [0.18, null, 0.48], 4: [0.12, 0.5, null, 0.32], 5: [0.1, 0.34, 0.6, null, 0.46] };
const SIGNS = { 1: [[238, 330]], 2: [[262, 368], [118, 288]], 3: [[272, 386], [116, 318], [240, 262]] };
// The lamp floats at the dragon's right. At a sign it would lie on that sign or on the next one: there it floats where no sign is, in every window from 360x640 to 1920x1080.
const LAMPS = { 1: [[true, 0]], 2: [[true, 45], [false, 0]], 3: [[true, 45], [true, -95], [true, -10]] };

/** The middles of the signs, in the order they are reckoned. */
export const signsAt = (count) => SIGNS[count];

/** The thresholds of so many openings. */
export const doorsAt = (many) => WAYS_IN[many].map(({ at }) => [at, ROCK + 4]);
/** How much room each of so many openings has to itself, from the middle between two to the next. */
export const doorRoom = (many) => Math.min(DOOR, ...WAYS_IN[many].slice(1).map(({ at }, index) => at - WAYS_IN[many][index].at));

/** The rock beside and between so many openings, from left to right: [its middle, half its width]. */
export function rocksAt(many) {
    const edges = [0, ...WAYS_IN[many].flatMap(({ at, half }) => [at - half, at + half]), SHEET.wide];
    return Array.from({ length: many + 1 }, (_, index) => [(edges[2 * index] + edges[2 * index + 1]) / 2, (edges[2 * index + 1] - edges[2 * index]) / 2]);
}

/** How large a thing looks that stands at this height of the sheet: 1 where the dragon starts, half of it at the rock. */
export const sizeAt = (y) => Math.round((0.5 + 0.5 * Math.max(0, y - ROCK) / (START[1] - ROCK)) * 100) / 100;

/** Where the dragon stops at each sign, then where the trail begins to part: beside the sign, on the side the trail comes along. */
export function stopsAt(count) {
    const stops = signsAt(count).map(([x, y]) => [x + (x > 180 ? -74 : 74), y + 26]);
    return [...stops, [FORK.x, stops.at(-1)[1] - FORK.past]];
}

/** Where the dragon's lamp floats at each sign: [at its left?, so far lower than else (higher: minus), in the measure of the dragon]. */
export const lampsAt = (count) => LAMPS[count];

/** A point of the sheet on the flat ground: [to the side, down from its far edge]. */
export function onGround([x, y]) {
    const near = (y + EYE) / (SHEET.high + EYE);
    return [(x - SHEET.wide / 2) / near, GROUND.deep - GROUND.away * (1 / near - 1)];
}

/** From how high the eye looks down on the ground at this height of the sheet, radians: what stands there is seen from there, too. */
export const seenFrom = (y) => Math.atan2(y + EYE, GROUND.away);

/** How far it is over the ground from one point of the sheet to another, as long as it looks where the dragon starts. */
export function farOver(from, to) {
    const [[x, y], [toX, toY]] = [from, to].map(onGround);
    return (Math.hypot(toX - x, toY - y) * (START[1] + EYE)) / (SHEET.high + EYE);
}

const STEPS = 10; // points of the trail from one stop to the next
const shares = Array.from({ length: STEPS + 1 }, (_, step) => step / STEPS);
/** From one point of the sheet to another, upright at both ends, so that no corner is seen where two pieces meet: the point at the share t of its height. */
const bendAt = ([x, y], [toX, toY], t) => [x + (toX - x) * t * t * (3 - 2 * t), y + (toY - y) * t];
const bend = (from, to) => shares.map((t) => bendAt(from, to, t));

/** The branch to an opening: it leaves the trail (from -> on) at the share t of its way, the way that runs there, and comes to the threshold upright. */
function branch(from, on, t, [toX, toY]) {
    const [x, y] = bendAt(from, on, t), half = (y - toY) / 2;
    const lean = (on[0] - from[0]) * 6 * t * (1 - t) / (from[1] - on[1]); // how far the trail goes to the side there for every unit up
    const [a, b, c, d] = [[x, y], [x + lean * half, y - half], [toX, toY + half], [toX, toY]];
    return shares.map((s) => [0, 1].map((n) => (1 - s) ** 3 * a[n] + 3 * s * (1 - s) ** 2 * b[n] + 3 * s * s * (1 - s) * c[n] + s ** 3 * d[n]));
}

/** After `count` signs: the trail from where it begins to part to the opening it runs on to, and the branch off it to each of the other `many` openings (null for that one). Points of the sheet. */
function parting(count, many) {
    const from = stopsAt(count).at(-1), doors = doorsAt(many), on = doors[PARTS[many].indexOf(null)];
    return { on: bend(from, on), branches: PARTS[many].map((t, index) => (t === null ? null : branch(from, on, t, doors[index]))) };
}

/** The way the dragon takes from there to each threshold: along the trail, and along its branch from where that leaves. */
export function waysIn(count, many) {
    const { on, branches } = parting(count, many);
    return branches.map((part) => (part ? [...on.filter(([, y]) => y > part[0][1]), ...part] : on));
}

/** The trail on the ground: from below the dragon through under all signs and on to one opening, then a branch for each of the other `many` openings. -> ways of points, the trail first */
export function trail(count, many) {
    const stops = [[START[0], SHEET.high], START, ...stopsAt(count)], { on, branches } = parting(count, many);
    return [[...stops.slice(1).flatMap((stop, index) => bend(stops[index], stop)), ...on], ...branches.filter(Boolean)].map((way) => way.map(onGround));
}
