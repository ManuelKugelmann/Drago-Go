// How the glitter crystals stand in the kitchen: loosely in a row along the step of the hearth, no two alike. Pure.
const WIDE = [21, 17, 24, 18, 22, 16, 20], FOOT = [1, -2, 2, -1, 1, -2, 0];
export const ROW = 190; // how long the row is, in the units of its picture

/** The places of so many crystals: [{ x: from the middle of the row, foot: below its line, wide }] */
export const crystalRow = (count) => Array.from({ length: count }, (_, i) => ({
    x: (ROW / count) * (i + 0.5) - ROW / 2 + FOOT[(i + 3) % FOOT.length], foot: FOOT[i % FOOT.length], wide: Math.min(WIDE[i % WIDE.length], (ROW / count) * 0.95),
}));
