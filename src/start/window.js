// How the painting of the start screen hangs in the world, so that with the eye at rest it is exactly where the page's own background has it. Pure.

/** The eye at rest, and how high the painting is in the plane z = 0, world units. */
export const EYE = [0, 1.75, 8];
const HIGH = 6.4;
const SPARE = { across: 1.16, high: 1.06 }; // the painting is so much larger than the screen (start.css): the eye moves, and never sees past its edge
const FOLLOWS = 0.94; // so much of the eye's way the edges of the painting move on the screen, at most: the far ones with it, the ground in front against it

/** The painting covers the screen and a little more, px. */
export const tallOn = (aspect, width, height) => Math.max(height * SPARE.high, (width * SPARE.across) / aspect);

/** So much of it is over the upper edge of the screen: what lies at the share `top` of its height lies at the share `stand` of the screen (start.css), px. */
const overOn = (tall, top, stand, height) => Math.max(0, Math.min(tall - height, top * tall - stand * height));

/** relief: { horizon, aspect } of the painting; top, stand: 0 .. 1, see overOn(); width, height: of the screen, px. -> { hung: as hangRelief() has it, window: for windowCamera(), unit: world units a px,
 *  room: { aside, up, down }: how far the eye may move without seeing past the painting, world units } */
export function windowOn({ horizon, aspect }, top, width, height, stand = top) {
    const tall = tallOn(aspect, width, height), unit = HIGH / tall, over = overOn(tall, top, stand, height) * unit, above = EYE[1] + horizon * HIGH - over;
    const under = (tall - height) * unit - over;
    return { hung: { high: HIGH, wide: HIGH * aspect, low: 1 }, unit, room: { aside: (HIGH * aspect - width * unit) / 2 / FOLLOWS, up: under / FOLLOWS, down: Math.min(over, under) / FOLLOWS }, window: { left: (-width / 2) * unit, right: (width / 2) * unit, top: above, bottom: above - height * unit } };
}

/** How far from the eye the painting is at a spot of it (shares of its width and height). relief: { slope, columns, rows, aspect }; near: the numbers of its near layer. */
export function depthAt({ slope, columns, rows }, near, u, v) {
    const at = (share, count) => Math.max(0, Math.min(count, Math.round(share * count)));
    return (slope * EYE[1] * EYE[2]) / (HIGH * Math.max(0.02, near[at(v, rows) * (columns + 1) + at(u, columns)] / 255));
}
/** The same at a spot of the screen, px. */
export function distanceAt(relief, near, top, width, height, { x, y }, stand = top) {
    const tall = tallOn(relief.aspect, width, height);
    return depthAt(relief, near, 0.5 + (x - width / 2) / (tall * relief.aspect), (y + overOn(tall, top, stand, height)) / tall);
}
/** So many units wide is the painting, one unit away from the eye. */
export const acrossOf = ({ aspect }) => (HIGH * aspect) / EYE[2];
/** The point of the world that is seen at a spot of the painting, so far away from the eye at rest. */
export const pointOn = ({ horizon, aspect }, u, v, away) => [(u - 0.5) * acrossOf({ aspect }) * away, EYE[1] + ((horizon - v) * HIGH * away) / EYE[2], EYE[2] - away];

/** The eye has moved so far to the side: how far a thing so far away moves on the screen, in the units of `aside`. */
export const shiftOf = (aside, distance) => aside * (1 - EYE[2] / distance);
