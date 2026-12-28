// Where a live dragon is seen on the screen, and where a finger is on it. Pure. place: { floor, height } where it stands in its canvas and how tall it is there, shares of the height of that; aspect: of its canvas.
import { PAINTED_NOSE, PAINTED_SPOTS } from '../../data/dragonTouches.js';

/** at: { x, y, height }: the middle of its feet and how tall it is on the screen, px -> the box its whole canvas would have there */
export function boxAt({ x, y, height }, place, aspect) {
    const tall = height / place.height;
    return { left: x - (tall * aspect) / 2, top: y - place.floor * tall, width: tall * aspect, height: tall };
}

/** A point of the screen, seen from its feet: to the right and down, shares of its height. */
export const pointOn = (box, place, x, y) => [(x - box.left - box.width / 2) / (place.height * box.height), (y - box.top - place.floor * box.height) / (place.height * box.height)];

/** Its parts, seen like that. spots: { part: [x, y] } as shares of its canvas, or null for a painted one: there only the head ({ x, y }, such shares too) is known, and its size and which way it looks (flip) tell about the rest. */
export function partsAt({ spots, head, flip = 1, size = 1 }, place, aspect) {
    const from = ([x, y]) => [((x - 0.5) * aspect) / place.height, (y - place.floor) / place.height];
    if (spots) return Object.fromEntries(Object.entries(spots).map(([part, at]) => [part, from(at)]));
    const own = ([x, y]) => [x * size * (flip < 0 ? -1 : 1), y * size], known = Object.fromEntries(Object.entries(PAINTED_SPOTS).map(([part, at]) => [part, own(at)]));
    if (!head) return known;
    const face = from([head.x, head.y]), nose = own(PAINTED_NOSE);
    return { ...known, head: face, nose: [face[0] + nose[0], face[1] + nose[1]] };
}
