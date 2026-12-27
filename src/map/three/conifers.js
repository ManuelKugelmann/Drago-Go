// Firs and spruces with a body: five tiers of boughs, each a roof of leaning cards with painted boughs on them (scripts/cut-tree-cards.py). The first card of a tier
// leans towards the eye, wherever that is, the others stand at its sides and behind it and are seen from above. Pure numbers; the shader that sets them up is crownMaterial (view/solid/plant-materials.js).
import { AIR, CELLS, CELL_PX } from './sheet-cells.js';

/**
 * From the lowest tier up, in parts of the height of the tree: so many cards stand around the stem; from this height to that, so far from the stem is a card at its foot and
 * at its head, so wide it is; cell: where its picture is, cut: width and height of that as parts of what is painted in the cell, it stands in the middle and at the foot.
 */
export const TIERS = [
    { cards: 4, low: 0.10, high: 0.43, foot: 0.20, head: 0.09, wide: 0.47, cell: CELLS.boughs, cut: [1, 0.72] },
    { cards: 4, low: 0.235, high: 0.54, foot: 0.17, head: 0.07, wide: 0.40, cell: CELLS.skirt, cut: [1, 0.72] },
    { cards: 4, low: 0.375, high: 0.665, foot: 0.14, head: 0.05, wide: 0.33, cell: CELLS.boughs, cut: [1, 0.72] },
    { cards: 4, low: 0.505, high: 0.775, foot: 0.11, head: 0.03, wide: 0.265, cell: CELLS.skirt, cut: [1, 0.72] },
    { cards: 2, low: 0.62, high: 1.0, foot: 0.08, head: 0, wide: 0.22, cell: CELLS.tip, cut: [0.63, 1] }
];
/** The cards of all tiers. */
export const CARDS = TIERS.reduce((sum, { cards }) => sum + cards, 0);

/** The cut as the shader needs it: left, foot, width and height as parts of the whole cell, with the air around the picture. */
export function cutOf({ cut: [wide, high] }) {
    const share = (CELL_PX - AIR.side * 2) / CELL_PX;
    return [0.5 - wide * share / 2, AIR.foot / CELL_PX, wide * share, high * share];
}
