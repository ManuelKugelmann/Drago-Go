// Firs and spruces with a body: four tiers of boughs, each a cone of five leaning cards with the painted boughs on them, so one can walk
// around the tree and look down on it. Pure numbers; the shader that sets them up is crownMaterial (view/solid/plant-materials.js).
import { AIR, CELLS, CELL_PX } from './sheet-cells.js';

/** So many cards are around one tier. */
export const CARDS = 5;
/**
 * From the lowest tier up, in parts of the height of the tree: from this height to that, so far from the trunk is a card at its foot and
 * at its head, so wide it is; cell and cut: where its picture is, left, foot, width and height as parts of what is painted in the cell.
 */
export const TIERS = [
    { low: 0.19, high: 0.52, foot: 0.30, head: 0.11, wide: 0.56, cell: CELLS.boughs, cut: [0, 0, 1, 0.414] },
    { low: 0.40, high: 0.69, foot: 0.255, head: 0.08, wide: 0.49, cell: CELLS.boughs, cut: [0, 0.5, 1, 0.371] },
    { low: 0.56, high: 0.88, foot: 0.20, head: 0.03, wide: 0.39, cell: CELLS.tip, cut: [0.13, 0, 0.742, 0.457] },
    { low: 0.77, high: 1.0, foot: 0.105, head: 0, wide: 0.20, cell: CELLS.tip, cut: [0.1875, 0.48, 0.625, 0.504] }
];

/** The cut as the shader needs it: parts of the whole cell, with the air around the picture. */
export function cutOf({ cut: [x, y, wide, high] }) {
    const share = (CELL_PX - AIR.side * 2) / CELL_PX;
    return [AIR.side / CELL_PX + x * share, AIR.foot / CELL_PX + y * share, wide * share, high * share];
}
