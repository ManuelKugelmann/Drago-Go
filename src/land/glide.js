// The land seen from far: the flight there and back, and how far it may be moved up and down. Pure.
import { FAR, LAND } from '../data/land.js';

const eased = (share) => { const cut = Math.max(0, Math.min(1, share)); return cut * cut * (3 - 2 * cut); };

/**
 * from, to: { x, y: the point of the land in the middle of the window, cells; near: how large the land is seen, 1 or less }; share: 0..1 of the
 * flight. -> where it is now. The place it flies to comes straight to the middle of the window while the land grows or shrinks around it.
 */
export function glideAt(from, to, share) {
    const part = eased(share), near = from.near + (to.near - from.near) * part, left = ((1 - part) * from.near) / near;
    return { x: to.x - (to.x - from.x) * left, y: to.y - (to.y - from.y) * left, near };
}

/**
 * How far the land may be moved while it is seen from far: up until the lawn's level lies FAR.lawn of the free height down, down until the rock
 * nobody digs fills FAR.rock of it. high: of the window, px; things: px from its top to the row of things; cell: px of a cell seen from far.
 * -> { least, most } of the view's y, in cells
 */
export function farReach({ high, things, cell }) {
    const least = (high / 2 - things * FAR.lawn) / cell, most = LAND.down + (high / 2 - things * (1 - FAR.rock)) / cell;
    return { least: Math.min(least, most), most: Math.max(least, most) };
}
