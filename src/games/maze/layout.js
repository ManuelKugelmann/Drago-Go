// "Rechenhöhle": where things stand in the cave, pure. The cave is laid out on a sheet 360 wide and 480 high (maze.css makes
// it as large as the screen allows): the dragon starts at the bottom, the trail winds up past the signs to two to five openings
// in the rock. What stands farther up is farther away and smaller. The ground itself lies flat before the same eye: what is drawn
// on it is laid out in its own measure (onGround), and gets narrower into the distance by itself.
import { WAYS_IN } from '../../data/mazeWalls.js';

export const SHEET = { wide: 360, high: 480 };
export const ROCK = 184; // where the rock meets the ground; the openings are in it, only their thresholds lie on the ground
export const START = [88, 442]; // the dragon's feet
const DOOR = 112; // the most room an opening takes with its number
export const EYE = 74; // so far above the sheet things would be too far away to be seen
export const GROUND = { reach: 400, deep: 597, away: 520 }; // half its width; how far it goes; how far before its near edge the eye is
const FORK = [180, 226]; // here the trail parts
const SIGNS = { 1: [[238, 330]], 2: [[262, 368], [118, 288]], 3: [[272, 386], [116, 318], [240, 262]] };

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

/** Where the dragon stops at each sign, then the fork: beside the sign, on the side the trail comes along. */
export const stopsAt = (count) => [...signsAt(count).map(([x, y]) => [x + (x > 180 ? -74 : 74), y + 26]), FORK];

/** A point of the sheet on the flat ground: [to the side, down from its far edge]. */
export function onGround([x, y]) {
    const near = (y + EYE) / (SHEET.high + EYE);
    return [(x - SHEET.wide / 2) / near, GROUND.deep - GROUND.away * (1 / near - 1)];
}

const STEPS = 10; // points of the trail from one stop to the next
/** From one point of the sheet to another, upright at both ends, so that no corner is seen where two pieces meet. */
const bend = ([x, y], [toX, toY]) => Array.from({ length: STEPS + 1 }, (_, step) => { const t = step / STEPS; return [x + (toX - x) * t * t * (3 - 2 * t), y + (toY - y) * t]; });

/** The trail on the ground: from below the dragon through under all signs to the fork, and from there to every one of `many` openings. -> ways of points */
export function trail(count, many) {
    const stops = [[START[0], SHEET.high], START, ...stopsAt(count)];
    return [stops.slice(1).flatMap((stop, index) => bend(stops[index], stop)), ...doorsAt(many).map((door) => bend(FORK, door))].map((way) => way.map(onGround));
}
