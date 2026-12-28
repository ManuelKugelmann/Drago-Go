// The way along the row of stalls: an arrow is tapped, or a finger draws the row past. Pure.
// A walk is { share: 0 at the stall one comes from .. 1 at the neighbour, from, goal: where it goes by itself, gone: 0..1 of that way, hand: whether a finger leads it }.
import { ROW } from './layout.js';

const WALK = 1.3, LEAST = 0.3; // seconds from stall to stall; the shortest way takes this share of them
const FAR_ENOUGH = 0.3, FAST = 1.5; // let go so far on the way one goes on by oneself, before that one turns back; metres a second that decide it wherever one is

const names = Object.keys(ROW).sort((a, b) => ROW[a].at - ROW[b].at);
/** The stall beside this one, or null. side: 1 to the right, -1 to the left */
export const besideOf = (name, side) => names[names.indexOf(name) + side] ?? null;
export const wayTo = (name, to) => ROW[to].at - ROW[name].at;

export const setOut = () => ({ share: 0, from: 0, goal: 1, gone: 0, hand: false });
/** A finger has moved the row by so many metres to the right. way: metres to the neighbour, below 0 to the left. */
export const drawn = (walk, moved, way) => ({ ...walk, share: Math.min(1, walk.share - moved / way), hand: true });
/** The finger let go. speed: metres a second, to the right */
export function letGo({ share }, speed, way) {
    const on = -speed * Math.sign(way);
    return { share, from: share, goal: (Math.abs(on) > FAST ? on > 0 : share > FAR_ENOUGH) ? 1 : 0, gone: 0, hand: false };
}
/** So many seconds later. -> the walk; gone is 1 when it is over */
export function walked(walk, seconds) {
    if (walk.hand) return walk;
    const gone = Math.min(1, walk.gone + seconds / (WALK * Math.max(LEAST, Math.abs(walk.goal - walk.from)))), soft = gone * gone * (3 - 2 * gone);
    return { ...walk, gone, share: walk.from + (walk.goal - walk.from) * soft };
}
