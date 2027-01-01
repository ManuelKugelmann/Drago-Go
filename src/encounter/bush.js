// Whether a touch in a meeting means a berry bush of the place: on its picture, and not on the dragon where that stands in front of it. Pure.

const BODY = 0.3; // of its height: so far to each side of its feet a dragon covers what stands behind it

/**
 * bushes: [{ x, y, width, height, z }] the middle of each foot and the size as seen, px, and how far back it stands (larger: nearer);
 * dragon: { x, y, height, z } the same; without z (while it walks) it counts as in front of everything. x, y: the touch, px.
 */
export function onBush(bushes, dragon, x, y) {
    const on = (thing, half) => Math.abs(x - thing.x) <= half && y <= thing.y && y >= thing.y - thing.height;
    return bushes.some((bush) => on(bush, bush.width / 2) && !((dragon.z ?? Infinity) >= bush.z && on(dragon, dragon.height * BODY)));
}
