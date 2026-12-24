// How the painting of the start screen hangs in the world, so that with the eye at rest it is exactly where the page's own background has it. Pure.

/** The eye at rest, and how high the painting is in the plane z = 0, world units. */
export const EYE = [0, 1.75, 8];
const HIGH = 6.4;

/** The painting covers the screen, and what lies at the share `top` of its height lies at the same share of the screen (.start in style.css). */
const tallOn = (aspect, width, height) => Math.max(height, width / aspect);

/** relief: { horizon, aspect } of the painting; top: 0 .. 1; width, height: of the screen, px. -> { hung: as hangRelief() has it, window: for windowCamera(), unit: world units a px } */
export function windowOn({ horizon, aspect }, top, width, height) {
    const tall = tallOn(aspect, width, height), unit = HIGH / tall, above = EYE[1] + horizon * HIGH - (tall - height) * top * unit;
    return { hung: { high: HIGH, wide: HIGH * aspect, low: 1 }, unit, window: { left: (-width / 2) * unit, right: (width / 2) * unit, top: above, bottom: above - height * unit } };
}

/** How far from the eye the painting is in its middle, y px down the screen. relief: { slope, columns, rows, aspect }; near: the numbers of its near layer. */
export function distanceAt({ slope, columns, rows, aspect }, near, top, width, height, y) {
    const tall = tallOn(aspect, width, height), v = (y + (tall - height) * top) / tall, row = Math.max(0, Math.min(rows, Math.round(v * rows)));
    return (slope * EYE[1] * EYE[2]) / (HIGH * Math.max(0.02, near[row * (columns + 1) + Math.round(columns / 2)] / 255));
}

/** The eye has moved so far to the side: how far a thing so far away moves on the screen, in the units of `aside`. */
export const shiftOf = (aside, distance) => aside * (1 - EYE[2] / distance);
