// The small things a dragon does while nothing is asked of it (data/dragonIdles.js), as turns of its bones. Pure.
import { IDLES } from '../../data/dragonIdles.js';

const TAU = Math.PI * 2, IN = 0.3, OUT = 0.36; // so far through it it is there, so far from its end it goes again
const eased = (t) => { const k = Math.min(1, Math.max(0, t)); return k * k * (3 - 2 * k); };
const between = (from, to, at) => eased(Math.min((at - from) / IN, (to - at) / OUT));

/** much: a number that comes and goes, or a way of its own through [when, how much] */
function along(much, at) {
    if (!Array.isArray(much)) return much * between(0, 1, at);
    const next = Math.max(1, much.findIndex(([when]) => when >= at)), [a, from] = much[next - 1], [b, to] = much[next];
    return from + (to - from) * eased((at - a) / (b - a));
}

/** How far its lids are shut and its mouth is open for it. */
export const faceOf = ({ name, at, much: all = 1 }) => { const { lids = 0, mouth = 0 } = IDLES[name], much = all * between(0, 1, at); return { lids: lids * much, mouth: mouth * much }; };

/** small: { name, at: 0..1 through it, much: 0..1, to: 1 its left side is seen, -1 its right one } (alive.js); add(bone, roll, turn, up) */
export function idling({ name, at, much: all = 1, to = 1 }, add) {
    const { turns = {}, shakes = {} } = IDLES[name];
    const both = (bone, [roll, turn, up]) => { if (bone.startsWith('wing')) for (const [side, sign] of [['L', all], ['R', -all]]) add(bone + side, roll * sign, turn * sign, up * all); else add(bone, roll * to * all, turn * to * all, up * all); };
    for (const [bone, ways] of Object.entries(turns)) both(bone, ways.map((much) => along(much, at)));
    for (const [bone, { axis, much, times, from, to }] of Object.entries(shakes)) {
        if (at <= from || at >= to) continue;
        const u = (at - from) / (to - from), one = [0, 0, 0];
        one[axis] = much * Math.sin(TAU * times * u) * Math.sin(Math.PI * u);
        both(bone, one);
    }
}
