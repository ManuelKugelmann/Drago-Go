// The picture with the three ways to the market as numbers: where a spot of the painting lies in a window, and how the dragon walks along a way. Pure. The paintings and their spots: data/ways.js.
import { tallOn } from '../start/window.js';

const EDGE = 6, REACH = 1.15; // px that a place's name keeps from the edge; what can be tapped is so much larger than the thing it belongs to
const TOUCH = 64; // px: no place is smaller

/** painting: of data/ways.js; aspect: its width / height. -> { box: the painting on the screen, px, at([u, v]): a spot of it there, tall(v): how high a dragon is that stands at that height of the painting, px } */
export function paintingIn({ top, horizon, stand, tall }, aspect, width, height) {
    const high = tallOn(aspect, width, height), wide = high * aspect, box = { left: (width - wide) / 2, top: (height - high) * top, width: wide, height: high };
    return { box, at: ([u, v]) => ({ x: box.left + u * wide, y: box.top + v * high }), tall: (v) => (tall * high * (v - horizon)) / (stand[1] - horizon) };
}

/** Where a place is tapped: { left, top, width, height }, px, all of it in the window. */
export function placeIn(view, { at, wide, high }, width, height) {
    const { x, y } = view.at(at), across = Math.max(TOUCH, wide * view.box.width * REACH), tall = Math.max(TOUCH, high * view.box.height * REACH);
    const within = (from, size, most) => Math.max(EDGE, Math.min(most - EDGE - size, from));
    return { left: within(x - across / 2, across, width), top: within(y - tall / 2, tall, height), width: across, height: tall };
}

/** Along the spots of a way, evenly in what is seen: what is far away is walked slower. share: 0 .. 1 -> [u, v] */
export function alongWay(spots, share) {
    const pieces = spots.slice(1).map((to, i) => Math.hypot(to[0] - spots[i][0], to[1] - spots[i][1])), all = pieces.reduce((sum, one) => sum + one, 0);
    let left = Math.max(0, Math.min(1, share)) * all;
    for (const [i, long] of pieces.entries()) {
        if (left <= long || i === pieces.length - 1) { const part = long ? left / long : 0; return spots[i].map((from, axis) => from + (spots[i + 1][axis] - from) * Math.min(1, part)); }
        left -= long;
    }
    return spots[0];
}
