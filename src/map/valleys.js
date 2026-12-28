// The valleys of the hollow world (data/hollowWorld.js) as the map needs them: where the ground ends and the walls begin, how far one can walk, and whose valley it is. Pure.
import { CATEGORIES } from '../data/dragons.js';
import { HOLLOW } from '../data/hollowWorld.js';
import { distanceMeters } from './geo.js';
import { atLeastFrom, outside } from './rims.js';

const { valleys, passes, before, middle } = HOLLOW, GAPS = passes.lines.map((line) => ({ line, half: passes.half }));
/** From here on nothing of a valley or a way through the rock is near any more. */
const NOTHING_NEAR = 900;

/** So many metres outside of all valleys and of the ways between them; below 0: inside. x, y: metres east and north of the middle of the land */
export const outsideOfLand = (x, y) => Math.min(...valleys.map((one) => outside(one, x, y)), ...GAPS.map((gap) => { const least = atLeastFrom(x, y, gap.line); return least > NOTHING_NEAR ? least : outside(gap, x, y); }));

const north = distanceMeters(middle, { ...middle, lat: middle.lat + 1 }), east = distanceMeters(middle, { ...middle, lon: middle.lon + 1 }); // metres a degree
const toXY = ({ lat, lon }) => [(lon - middle.lon) * east, (lat - middle.lat) * north];
/** The place so many metres east and north of the middle of the land. */
export const placeAt = ([x, y]) => ({ lat: middle.lat + y / north, lon: middle.lon + x / east });

/** One can walk there: in a valley up to a little before its walls, between them wherever there is a way through. */
const open = ([x, y]) => valleys.some((one) => outside(one, x, y) < -before) || GAPS.some((gap) => atLeastFrom(x, y, gap.line) < gap.half && outside(gap, x, y) < 0);
/** The valley a place lies in, or null: in the rock, or on a way through it. */
export function valleyAt(place) {
    const [x, y] = toXY(place);
    return valleys.find((one) => outside(one, x, y) < 0) ?? null;
}

/** What is said of a valley that is found, the how many-th of them. */
export const foundText = ({ name, lives }, nth) => `Du hast ${name} entdeckt!${lives ? ` Hier wohnen ${CATEGORIES[lives].name}.` : ''} Das ist Tal ${nth} von ${valleys.length}.`;

const STEP_M = 8, TURN = Math.PI / 36;
/** So far one gets on the straight way: up to the walls. from, to: { lat, lon } -> to, or the last place before them. Who points at a wall comes to the foot of it. */
export function reached(from, to) {
    const a = toXY(from), b = toXY(to), long = Math.hypot(b[0] - a[0], b[1] - a[1]), at = (metres, turn = 0) => { const by = Math.atan2(b[1] - a[1], b[0] - a[0]) + turn; return [a[0] + Math.cos(by) * metres, a[1] + Math.sin(by) * metres]; };
    if (!(long > 0) || !open(a)) return open(b) || !(long > 0) ? to : placeAt(nearestOpen(b));
    const along = (turn) => { let far = 0; while (far < long && open(at(Math.min(long, far + STEP_M), turn))) far = Math.min(long, far + STEP_M); return far; };
    let best = [along(0), 0];
    if (best[0] >= long) return to;
    // it slides along the wall when that brings it nearer
    const left = (far, turn) => { const [x, y] = at(far, turn); return Math.hypot(x - b[0], y - b[1]); };
    for (let n = 1; n <= 12; n++) for (const turn of [n * TURN, -n * TURN]) { const far = along(turn); if (left(far, turn) < left(...best) - STEP_M) best = [far, turn]; }
    return placeAt(at(...best));
}
/** For who stands in the rock, which happens only when the land has changed: the nearest place to walk. */
function nearestOpen([x, y]) {
    for (let far = 20; far < 4000; far += 20) for (let turn = 0; turn < 2 * Math.PI; turn += Math.max(0.05, 20 / far)) { const spot = [x + Math.cos(turn) * far, y + Math.sin(turn) * far]; if (open(spot)) return spot; }
    return [0, 0];
}
