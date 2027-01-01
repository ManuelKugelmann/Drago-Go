// The small things a dragon does while nothing is asked of it (data/dragonIdles.js), as turns of its bones. Pure.
import { IDLES } from '../../data/dragonIdles.js';
import { reachSelf } from './reached.js';

const TAU = Math.PI * 2, IN = 0.3, OUT = 0.36; // so far through it it is there, so far from its end it goes again
const SHUTS = 0.13; // so soon its eyes are shut, and so late open again: half shut it looks sly
const OPENS = 0.2, FOLDS = 0.24, BEATING = [0.14, 0.8]; // when its wings are open, begin to fold, and beat
const eased = (t) => { const k = Math.min(1, Math.max(0, t)); return k * k * (3 - 2 * k); };
const between = (from, to, at) => eased(Math.min((at - from) / IN, (to - at) / OUT));

/** much: a number that comes and goes, or a way of its own through [when, how much] */
function along(much, at) {
    if (!Array.isArray(much)) return much * between(0, 1, at);
    const next = Math.max(1, much.findIndex(([when]) => when >= at)), [a, from] = much[next - 1], [b, to] = much[next];
    return from + (to - from) * eased((at - a) / (b - a));
}

/** How far its lids are shut and its mouth is open for it. */
export const faceOf = ({ name, at, much: all = 1 }) => { const { lids = 0, mouth = 0 } = IDLES[name]; return { lids: lids * all * eased(Math.min(at, 1 - at) / SHUTS), mouth: mouth * all * between(0, 1, at) }; };

/** How its wings go for it -> { open: 0..1, beat: 1 up .. -1 down }, or nothing. */
export function wingsFor({ name, at, much = 1 }) {
    const { beats } = IDLES[name];
    if (!beats) return null;
    const [from, to] = BEATING, u = Math.min(1, Math.max(0, (at - from) / (to - from)));
    return { open: much * eased(Math.min(at / OPENS, (1 - at) / FOLDS)), beat: Math.cos(TAU * beats * u) };
}

/** Where a paw is just now that goes to and fro on its own body, -1..1. */
function strokeOf({ bouts }, at) {
    const bout = bouts.find(([from, to]) => at > from && at < to);
    if (!bout) return 0;
    const [from, to, times] = bout, u = (at - from) / (to - from);
    return Math.sin(TAU * times * u) * Math.min(1, 6 * u, 6 * (1 - u));
}

/** A paw goes to where it itches, once its neck lies as it will. */
export function scratching({ name, at, much = 1, to = 1 }, rest, turns) {
    const { reach } = IDLES[name];
    if (!reach) return;
    reachSelf(rest, turns, reach, to, much * between(0, 1, at), strokeOf(reach, at));
}

/** small: { name, at: 0..1 through it, much: 0..1, to: 1 its left side is seen, -1 its right one } (alive.js); add(bone, roll, turn, up) */
export function idling({ name, at, much: all = 1, to = 1 }, add) {
    const { turns = {}, shakes = {}, reach } = IDLES[name];
    const both = (bone, [roll, turn, up]) => { if (bone.startsWith('wing')) for (const [side, sign] of [['L', all], ['R', -all]]) add(bone + side, roll * sign, turn * sign, up * all); else add(bone, roll * to * all, turn * to * all, up * all); };
    for (const [bone, ways] of Object.entries(turns)) both(bone, ways.map((much) => along(much, at)));
    const stroke = reach ? strokeOf(reach, at) : 0;
    for (const [bone, way] of Object.entries(reach?.gives ?? {})) both(bone, way.map((much) => much * stroke));
    for (const [bone, { axis, much, times, from, to }] of Object.entries(shakes)) {
        if (at <= from || at >= to) continue;
        const u = (at - from) / (to - from), one = [0, 0, 0];
        one[axis] = much * Math.sin(TAU * times * u) * Math.sin(Math.PI * u);
        both(bone, one);
    }
}
