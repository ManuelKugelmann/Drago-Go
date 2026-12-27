// The picture sheet of the plants: six by six cells. Pure data.
export const SHEET_SIDE = 6;
/** So many different pads of leaves there are; bare, with fruit and with petals each is there, one cell after the other. */
export const PADS = 3;
export const padsOf = (kind) => Array.from({ length: PADS }, (_, i) => (i ? `${kind}-${i + 1}` : kind));
const cellsOf = (kind, first) => Object.fromEntries(padsOf(kind).map((name, i) => [name, first + i])), filesOf = (kind) => Object.fromEntries(padsOf(kind).map((name, i) => [name, `leaf-pad-${i + 1}`]));
/** Trees first, then what comes up as the child walks (grass … reeds), then what always stands, then parts of trees. */
export const CELLS = {
    oak: 0, linden: 1, fir: 2, blossom: 3, spruce: 4, poplar: 5, apple: 6,
    grass: 7, flowers: 8, tall: 9, clover: 10, poppies: 11, bells: 12, fern: 13, reeds: 14,
    bush: 15, shrub: 16, roses: 17, berries: 18, signpost: 19,
    boughs: 20, tip: 21, ...cellsOf('leaves', 22), ...cellsOf('fruit', 22 + PADS), ...cellsOf('petals', 22 + 2 * PADS)
};
/** The file in public/art/sprites for each cell, or two; the pads of leaves are cut out of our painted trees (scripts/cut-leaf-pads.py), the boughs made from their pictures (tiers.js). */
export const FILES = {
    oak: 'tree-oak', linden: 'tree-linden', fir: 'tree-fir', blossom: 'tree-blossom', spruce: 'tree-spruce', poplar: 'tree-poplar', apple: 'tree-apple',
    grass: 'grass', flowers: 'flowers', tall: 'grass-tall', clover: 'clover', poppies: 'flowers-poppy', bells: 'flowers-blue', fern: 'fern', reeds: 'reeds',
    bush: 'bush', shrub: 'bush-low', roses: 'bush-flower', berries: 'berry-bush', signpost: 'signpost',
    boughs: ['fir-tier-1', 'fir-tier-2'], tip: ['fir-tier-3', 'fir-tier-4'], ...filesOf('leaves'), ...filesOf('fruit'), ...filesOf('petals')
};
/** Points of one cell, and the air around the picture in it: at either side and at the foot. */
export const CELL_PX = 256, AIR = { side: 6, foot: 4 };
