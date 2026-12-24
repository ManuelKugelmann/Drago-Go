// The picture sheet of the plants: five by five cells. Pure data.
export const SHEET_SIDE = 5;
/** Trees first, then what comes up as the child walks (grass … reeds), then what always stands, then parts of trees. */
export const CELLS = {
    oak: 0, linden: 1, fir: 2, blossom: 3, spruce: 4, poplar: 5, apple: 6,
    grass: 7, flowers: 8, tall: 9, clover: 10, poppies: 11, bells: 12, fern: 13, reeds: 14,
    bush: 15, shrub: 16, roses: 17, berries: 18, signpost: 20,
    petals: 19, leaves: 21, fruit: 22, boughs: 23, tip: 24
};
/** The file in public/art/sprites for each cell, or two; the pads of leaves are drawn by code (view/solid/clumps.js), the boughs made from their pictures (tiers.js). */
export const FILES = {
    oak: 'tree-oak', linden: 'tree-linden', fir: 'tree-fir', blossom: 'tree-blossom', spruce: 'tree-spruce', poplar: 'tree-poplar', apple: 'tree-apple',
    grass: 'grass', flowers: 'flowers', tall: 'grass-tall', clover: 'clover', poppies: 'flowers-poppy', bells: 'flowers-blue', fern: 'fern', reeds: 'reeds',
    bush: 'bush', shrub: 'bush-low', roses: 'bush-flower', berries: 'berry-bush', signpost: 'signpost',
    petals: [], leaves: [], fruit: [], boughs: ['fir-tier-1', 'fir-tier-2'], tip: ['fir-tier-3', 'fir-tier-4']
};
/** Points of one cell, and the air around the picture in it: at either side and at the foot. */
export const CELL_PX = 256, AIR = { side: 6, foot: 4 };
