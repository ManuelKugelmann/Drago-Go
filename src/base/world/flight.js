// Where the camera is on its way into a cavern's world, and where the dragon is that comes to meet it. Pure.

import { facingOn } from '../../scene3d/facing.js';

const clamp = (t) => Math.min(1, Math.max(0, t));
const smooth = (t) => { const x = clamp(t); return x * x * (3 - 2 * x); };
const between = (a, b, t) => a.map((value, i) => value * (1 - t) + b[i] * t);

export const FLIGHT_SECONDS = 2.2; // all the way in
const SETS_OFF = 0.25; // the dragon gets up when the camera has come this share of its way
const HOPS = 5, HOP = 0.22;

/** at: 0 outside .. 1 close up. sway: -1..1, a small step of the camera to the side. -> { eye, target } */
export function cameraOn({ outside, close }, at, sway = 0) {
    const t = smooth(at);
    const eye = between(outside.eye, close.eye, t), target = between(outside.target, close.target, t);
    eye[0] += sway * 0.35 * t;
    return { eye, target };
}

/** -> { at: [x, y, z] of its feet, walking }: from its nest to the front, in little hops. */
export function dragonOn({ nest, front }, at) {
    const way = clamp((at - SETS_OFF) / (1 - SETS_OFF)), walking = way > 0 && way < 1;
    const spot = between(nest, front, smooth(way));
    if (walking) spot[1] += Math.abs(Math.sin(way * HOPS * Math.PI)) * HOP;
    return { at: spot, walking };
}

/** Which way it looks. inward: the camera comes, and it comes to meet it; else it goes back to its nest. */
export function facingAt({ nest, front }, at, inward) {
    if (!dragonOn({ nest, front }, at).walking) return 'right';
    return inward ? facingOn(nest, front) : facingOn(front, nest);
}
