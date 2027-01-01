// How a dragon as a 3D form turns round on the spot: a foot stays where it stands while the body turns over it, until that is too far; then it goes up and steps to where the body will be.
// On four legs the forefoot across from it goes along. So never both are up, and at the end each of them stands under it again. Pure: seconds are handed in, angles in radians.
import { wayRound } from './neck.js';

const TICK = 1 / 60; // seconds: however seldom it is asked, its feet go the same way
const WAITS = 0.15, RESTS = 0.03; // so far its body turns over a foot that stands before it steps, and so far off one may stay when it turns no more
const SEES = 0.2; // it knows so far ahead where it will stand, so its first step begins together with the turn
const AHEAD = 0.5, MOST = 0.75; // so far ahead of the body it steps at the most; farther round no leg goes: there its foot is dragged along
const SWINGS = [0.12, 0.17], BY = 0.48; // seconds a step takes at the least and at the most, and the way the body turns meanwhile
const WHOLE = 0.3; // a step so far round goes as high as one ahead, a smaller one lower
const SEEN = 0.01, LETS_GO = 14; // per second: how fast they come under it again when it sets off or leaps

const within = (value, most) => Math.max(-most, Math.min(most, value)), smooth = (t) => t * t * (3 - 2 * t);

/** at: how each of its two hind feet stands, [left, right], as `heading` of its body counts; up: { foot: 0 or 1, from, t: 0..1 } the one that steps just now */
export const createPivot = () => ({ at: null, up: null });

/** from, to: where its body stood and where it stands now; goal: where it wants to go, or null: on and on; free: it stands on its feet and goes nowhere, else they are under it */
export function stepPivot(pivot, { from, to, goal = null, free }, dt) {
    if (!free || !pivot.at) { const keeps = Math.exp(-LETS_GO * dt); Object.assign(pivot, { at: (pivot.at ?? [to, to]).map((stands) => to + within(stands - to, MOST) * keeps), up: null }); return; }
    const ticks = Math.max(1, Math.round(dt / TICK)), rate = dt > 0 ? (to - from) / dt : 0;
    for (let i = 1; i <= ticks; i++) tick(pivot, from + ((to - from) * i) / ticks, rate, goal, dt / ticks);
}

function tick(pivot, heading, rate, goal, dt) {
    const left = goal === null ? rate : wayRound(heading, goal), lands = heading + within(left, AHEAD), { at, up } = pivot;
    if (up) {
        up.t = Math.min(1, up.t + dt / Math.max(SWINGS[0], Math.min(SWINGS[1], BY / Math.max(1e-6, Math.abs(rate)))));
        at[up.foot] = up.from + (lands - up.from) * smooth(up.t);
        if (up.t === 1) pivot.up = null;
    }
    if (!pivot.up) {
        const first = left < 0 || (!left && rate < 0) ? 0 : 1, soon = heading + within(left, SEES), off = at.map((stands) => Math.abs(stands - soon)), foot = off[first] >= off[1 - first] - 1e-9 ? first : 1 - first; // the one on the inside begins
        if (off[foot] > (rate ? WAITS : RESTS)) pivot.up = { foot, from: at[foot], t: 0 };
    }
    pivot.at = at.map((stands) => heading + within(stands - heading, MOST));
}

/** -> { L, R: { turned: how far that hind foot is turned against its body, up: 0..1 how high it goes } }, or null: both are under it */
export function pivotIn({ at, up }, heading) {
    if (!at || (!up && at.every((stands) => Math.abs(stands - heading) < SEEN))) return null;
    const [L, R] = at.map((stands, i) => ({ turned: stands - heading, up: up?.foot === i ? Math.sin(Math.PI * up.t) * Math.min(1, Math.abs(up.from - heading) / WHOLE) : 0 }));
    return { L, R };
}

/** What of that a foot does: part: 'hind' or 'fore', side: 'L' or 'R'. A forefoot goes with the hind foot across from it. */
export const pivotOf = (pivot, part, side) => (pivot ? pivot[part === 'hind' ? side : side === 'L' ? 'R' : 'L'] : null);
/** Its weight goes over the foot that stands: -1..1, as in a walk. */
export const leansFor = (pivot) => (pivot ? pivot.R.up - pivot.L.up : 0);
