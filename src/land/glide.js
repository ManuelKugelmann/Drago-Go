// The flight between the land seen from near and from far. Pure.

const eased = (share) => { const cut = Math.max(0, Math.min(1, share)); return cut * cut * (3 - 2 * cut); };

/**
 * from, to: { x, y: the point of the land in the middle of the window, cells; near: how large the land is seen, 1 or less }; share: 0..1 of the
 * flight. -> where it is now. The place it flies to comes straight to the middle of the window while the land grows or shrinks around it.
 */
export function glideAt(from, to, share) {
    const part = eased(share), near = from.near + (to.near - from.near) * part, left = ((1 - part) * from.near) / near;
    return { x: to.x - (to.x - from.x) * left, y: to.y - (to.y - from.y) * left, near };
}
