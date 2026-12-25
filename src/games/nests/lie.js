// How a board of "Zahlennester" lies on the floor of the forest: its rows go up and down, its columns to and fro, as nests lie between
// roots. The rules count rows and columns as before. Within one cell the board is only slanted, so that the painted pieces of a nest,
// slanted as their cells are, still meet. Lengths are cells. Pure.

const LOWER = [0.19, 0.06, 0, 0.09, 0.24]; // so much lower lies the board where each column begins, and where the last one ends
const ASIDE = [0, 0.13, 0.19, 0.08, 0.02]; // so far to the right it lies where each row begins, and where the last one ends

/** How much room a board takes: { wide, high }. */
export const roomOf = (size) => ({ wide: size + Math.max(...ASIDE.slice(0, size + 1)), high: size + Math.max(...LOWER.slice(0, size + 1)) });

const within = (at, size) => Math.min(size - 1, Math.max(0, Math.floor(at)));
const along = (offsets, at, size) => { const cell = within(at, size); return offsets[cell] + (offsets[cell + 1] - offsets[cell]) * (at - cell); };

/** Where a point of the straight board lies: [x, y]. */
export const placeOf = (x, y, size) => [x + along(ASIDE, y, size), y + along(LOWER, x, size)];

/** How a cell is slanted: { down: so much a step to the right goes down, aside: so much a step down goes to the right }. */
export function slantOf(cell, size) {
    const column = cell % size, row = Math.floor(cell / size);
    return { down: LOWER[column + 1] - LOWER[column], aside: ASIDE[row + 1] - ASIDE[row] };
}
