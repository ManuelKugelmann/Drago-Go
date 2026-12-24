// Where the camera is on its way into a cavern's world, and where the dragon is that comes to meet it. Pure.
// The way has two pieces, `at`: 0 outside the opening .. 1 in the cavern, all of it in sight .. 2 close up with one dragon.
import { facingOn } from '../../scene3d/facing.js';

const clamp = (t) => Math.min(1, Math.max(0, t));
const smooth = (t) => { const x = clamp(t); return x * x * (3 - 2 * x); };
const between = (a, b, t) => a.map((value, i) => value * (1 - t) + b[i] * t);

export const INSIDE = 1, CLOSE = 2;
export const WAY_SECONDS = 1.3; // for each piece
const SETS_OFF = 0.1; // the dragon gets up when the camera has come this share of its way to it
const HOPS = 5, HOP = 0.22;
const SWAYS = 0.35; // world units: a small step of the camera to the side

const PAINTED = 768 / 1344, MOST = 1.4, MIDDLE = 0.62; // the shape of every painted world; at most so many of its widths are in sight, else its mirrored sides are; around this height of it live the dragons
const half = (fov) => Math.tan((fov * Math.PI) / 360);

/** The flight for a window of this shape (width / height): in a wide one the camera inside looks closer at where the dragons live. */
export function flightIn({ picture: { eye, fov, horizon }, flight }, aspect) {
    const across = (MOST * PAINTED * half(fov)) / aspect;
    if (across >= half(flight.inside.fov)) return flight;
    const middle = Math.min(MIDDLE, 1 - across / half(fov) / 2), far = eye[2] - flight.inside.target[2];
    return { ...flight, inside: { eye, target: [eye[0], eye[1] - (middle - horizon) * 2 * half(fov) * far, flight.inside.target[2]], fov: (Math.atan(across) * 360) / Math.PI } };
}

/** flight: { outside, inside, close }, each { eye, target, fov (degrees) }. sway: -1..1 -> { eye, target, fov } */
export function cameraOn({ outside, inside, close }, at, sway = 0) {
    const [from, to, t] = at <= INSIDE ? [outside, inside, smooth(at)] : [inside, close, smooth(at - INSIDE)];
    const eye = between(from.eye, to.eye, t), target = between(from.target, to.target, t);
    eye[0] += sway * SWAYS * clamp(at);
    return { eye, target, fov: from.fov + (to.fov - from.fov) * t };
}

/**
 * place: where the dragon lives in the cavern, front: where it stops before the child; bow: so far aside it goes round the others (bowOf in room.js).
 * -> { at: [x, y, z] of its feet, walking }: from one to the other, in little hops
 */
export function dragonOn(place, front, at, bow = 0) {
    const way = clamp((at - INSIDE - SETS_OFF) / (1 - SETS_OFF)), walking = way > 0 && way < 1;
    const spot = between(place, front, smooth(way));
    spot[0] += bow * Math.sin(smooth(way) * Math.PI);
    if (walking) spot[1] += Math.abs(Math.sin(way * HOPS * Math.PI)) * HOP;
    return { at: spot, walking };
}

/** Which way it looks. inward: the camera comes, and it comes to meet it; else it goes back to its place. */
export function facingAt(place, front, at, inward) {
    if (!dragonOn(place, front, at).walking) return 'right';
    return inward ? facingOn(place, front) : facingOn(front, place);
}
