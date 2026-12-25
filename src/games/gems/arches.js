// How the slabs of "Drachensteine" lie: in arches, as old town squares are paved. The rules count rows and columns; here every row is
// bowed, and every slab is turned as its arch runs. The columns stay upright, so no two slabs come nearer to each other than on a
// chequerboard. scripts/paint-boards.py asks for the same places and paints the hollows there. Pure.

const SLOPE = 0.25; // how steep a row is at its ends; steeper, and the slabs there lie over those of the next row
const SWAY = 0.03; // slabs: so far a row is pushed to one side, the next to the other: no column is a ruled line

/** Where a slab lies, in slabs from where the first of a chequerboard would lie: { x, y, tilt in degrees }. */
export function placeOf(cell, size) {
    const across = cell % size, row = Math.floor(cell / size), half = (size - 1) / 2, bow = SLOPE / (2 * half), out = across - half;
    return {
        x: across + SWAY * (row % 2 ? 2 : 0),
        y: row + bow * out ** 2,
        tilt: (Math.atan(2 * bow * out) * 180) / Math.PI,
    };
}

/** How much room a board takes, in slabs: { wide, high }. */
export const roomOf = (size) => ({ wide: size + 2 * SWAY, high: size + (SLOPE * (size - 1)) / 4 });
