// Tells what a finger does to a dragon out of where it goes: a poke, a stroke, something waved about before its nose. Pure.
// Places are seen from its feet, to the right and down, shares of its height.
import { LURE, REACH } from '../data/dragonTouches.js';

const STILL = 0.035, SHORT = 0.45; // a finger that goes no farther, and stays no longer (seconds), pokes
const BESIDE = 1.5; // times the reach of a part a finger that strokes may go away from it
const LEAST = 0.004; // smaller ways say nothing about where to

const away = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

/** spots: { part: [x, y] } -> the part under this point, or null. most: so many times its reach it may be away */
export function partAt(point, spots, most = 1) {
    let found = null, least = most;
    for (const [part, at] of Object.entries(spots)) {
        const far = away(point, at) / REACH[part];
        if (far < least) { least = far; found = part; }
    }
    return found;
}

export const createTouch = () => ({ down: null, way: [], rested: 0 });

/** A finger comes down on it at this point. seconds: the time now */
export function press(touch, point, seconds, spots) {
    touch.way = [];
    touch.down = { part: partAt(point, spots, Infinity), at: point, since: seconds, far: 0, strokes: false };
}

/** It moves, on the dragon or (after it came down beside it, or a mouse) before it. -> { stroke: part }, { lure: true } or null */
export function move(touch, point, seconds, spots) {
    const { down } = touch;
    if (!down) return waved(touch, point, seconds, spots) ? { lure: true } : null;
    down.far += away(point, down.at);
    down.at = point;
    down.strokes ||= down.far > STILL;
    if (!down.strokes) return null;
    const part = partAt(point, spots, BESIDE);
    return part && { stroke: part };
}

/** It is lifted. -> { poke: part } or null */
export function lift(touch, seconds) {
    const { down } = touch;
    touch.down = null;
    return down && !down.strokes && seconds - down.since < SHORT ? { poke: down.part } : null;
}

/** Whether something was waved to and fro before it now. */
function waved(touch, point, seconds, { head }) {
    if (!head || away(point, head) > LURE.near) { touch.way = []; return false; }
    touch.way = [...touch.way.filter((one) => seconds - one.seconds < LURE.seconds), { point, seconds }];
    let far = 0, turns = 0, before = null;
    for (let i = 1; i < touch.way.length; i++) {
        const [a, b] = [touch.way[i - 1].point, touch.way[i].point], by = away(a, b);
        if (by < LEAST) continue;
        const go = [(b[0] - a[0]) / by, (b[1] - a[1]) / by];
        if (before && go[0] * before[0] + go[1] * before[1] < 0) turns += 1;
        before = go;
        far += by;
    }
    if (far < LURE.far || turns < LURE.turns || seconds < touch.rested) return false;
    touch.rested = seconds + LURE.rests;
    touch.way = [];
    return true;
}
