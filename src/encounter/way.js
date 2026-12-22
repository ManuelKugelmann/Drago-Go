// How a dragon hops from one spot of the meeting place to another. Pure.
const PER_SECOND = 4.2; // world units
const LEAST_SECONDS = 0.45;
const HOP_LONG = 1.1, HOP_HIGH = 0.3; // world units

/** from, to: [x, y, z] of its feet. */
export const secondsOf = (from, to) => Math.max(LEAST_SECONDS, Math.hypot(to[0] - from[0], to[2] - from[2]) / PER_SECOND);

/** t: 0 .. 1 of the way. -> [x, y, z] */
export function hopAt(from, to, t) {
    const hops = Math.max(1, Math.round(Math.hypot(to[0] - from[0], to[2] - from[2]) / HOP_LONG));
    const spot = from.map((value, i) => value + (to[i] - value) * t);
    spot[1] += Math.abs(Math.sin(t * hops * Math.PI)) * HOP_HIGH;
    return spot;
}

/** Which way it looks while it goes; straight to the back or the front it keeps looking as before. */
export const facingOn = (from, to, before) => (Math.abs(to[0] - from[0]) < 0.2 ? before : to[0] > from[0] ? 'right' : 'left');
