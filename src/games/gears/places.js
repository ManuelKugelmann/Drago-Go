// "Räderwerk": where everything has its place on the wall, in hundredths of its width; the picture of the wall is drawn to the same numbers (scripts/draw-gears.py). Pure.

export const WALL = { wide: 100, high: 92 };
/** The little gate hangs before its opening, its rope runs over the pulley above it. */
export const GATE = { x: 77, y: 57, wide: 17, high: 29 };
export const PULLEY = [85.5, 12];
/** Where a row of wheels may stand; one that needs words under its wheels leaves room there. */
export const ROOM = { x: 6.5, y: 7.5, wide: 67, high: 76 };
export const ROOM_TAGS = { x: 6.5, y: 7.5, wide: 67, high: 62 };
/** The row with a gap: its middle, and how large a unit is when it has so many teeth from end to end. */
export const GAP_AT = [40, 42];
export const gapUnit = (teeth) => Math.min(1.6, 64 / teeth);
/** The beam: its axle, and from hook to hook. */
export const AXLE = [50, 22], HOOK = 10.5;
/** So far under the axle a sack hangs, and a second one under the first. */
export const HANGS = 6.2, UNDER = 15;
/** How far the end of the beam turns down, degrees. */
export const DEEP = 8;

/** Which hook a finger is at that lets a sack go at this place of the wall; null: too far away. free: the hooks without a sack. */
export function hookAt(x, y, free) {
    if (y < AXLE[1] - 14 || y > AXLE[1] + 46 || x < AXLE[0] + HOOK / 2 || x > WALL.wide + 4) return null;
    return [...free].sort((a, b) => Math.abs(AXLE[0] + a * HOOK - x) - Math.abs(AXLE[0] + b * HOOK - x))[0] ?? null;
}

/** How wide a sack is that weighs so much, beside the heaviest one there: twice as heavy is not twice as wide. */
export const sackWide = (weight, most) => 8.6 + 5 * Math.cbrt(weight / most);
