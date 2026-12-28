// The picture sheet of the plants: seven by seven cells. Pure data.
export const SHEET_SIDE = 7;
/** So many cards of leaves there are, one cell after the other; so many finer ones for near by; and two of the first once more with fruit and with petals. */
export const LEAVES = 5, SPRIGS = 2, HUNG = 2;
const numbered = (kind, many, first) => Object.fromEntries(Array.from({ length: many }, (_, i) => [i ? `${kind}-${i + 1}` : kind, first + i]));
/** Which card is hung with fruit and petals. */
export const HANGS_ON = [0, 2];
/** Trees first, then what comes up as the child walks (grass … reeds), then what always stands, then parts of trees, then what grows and stands in the valleys of the hollow world only (data/valleyPlants.js), the stiff ones last. */
export const CELLS = {
    oak: 0, linden: 1, fir: 2, blossom: 3, spruce: 4, poplar: 5, apple: 6,
    grass: 7, flowers: 8, tall: 9, clover: 10, poppies: 11, bells: 12, fern: 13, reeds: 14,
    bush: 15, shrub: 16, roses: 17, berries: 18, signpost: 19,
    boughs: 20, tip: 21, ...numbered('leaves', LEAVES, 22), ...numbered('sprigs', SPRIGS, 27), needles: 29, ...numbered('fruit', HUNG, 30), ...numbered('petals', HUNG, 32), trunk: 34, skirt: 35,
    palm: 36, fanPalm: 37, windPine: 38, willow: 39, emberThorn: 40, cactus: 41, pricklyPear: 42, greatMushroom: 43, mushrooms: 44, iceCrystals: 45, basalt: 46, crag: 47, standingStone: 48
};
const cards = (kind, many, file) => Object.fromEntries(Array.from({ length: many }, (_, i) => [i ? `${kind}-${i + 1}` : kind, `${file}-${i + 1}`]));
const hung = (kind, ...more) => Object.fromEntries(HANGS_ON.map((card, i) => [i ? `${kind}-${i + 1}` : kind, [`tree-card-${card + 1}`, ...more]]));
/** The file in public/art/sprites for each cell, or several: cards and boughs are cut out of our painted landscapes (scripts/cut-tree-cards.py), the fine ones and the trunk out of our painted single trees (scripts/cut-fine-cards.py), the trees and bushes for afar put together from them (scripts/stand-trees.py). */
export const FILES = {
    oak: 'tree-afar-oak', linden: 'tree-afar-linden', fir: 'tree-afar-fir', blossom: 'tree-afar-blossom', spruce: 'tree-afar-spruce', poplar: 'tree-afar-poplar', apple: 'tree-afar-apple',
    grass: 'grass', flowers: 'flowers', tall: 'grass-tall', clover: 'clover', poppies: 'flowers-poppy', bells: 'flowers-blue', fern: 'fern', reeds: 'reeds',
    bush: 'tree-afar-bush', shrub: 'tree-afar-shrub', roses: 'tree-afar-roses', berries: 'tree-afar-berries', signpost: 'signpost',
    boughs: 'tree-boughs-1', tip: 'tree-boughs-3', ...cards('leaves', LEAVES, 'tree-card'), ...cards('sprigs', SPRIGS, 'tree-leaves'), needles: 'tree-needles', ...hung('fruit'), ...hung('petals', 'tree-petals'), trunk: 'tree-trunk', skirt: 'tree-boughs-2',
    palm: 'valley-palm', fanPalm: 'valley-fan-palm', windPine: 'valley-pine', willow: 'valley-willow', emberThorn: 'valley-thorn', cactus: 'valley-cactus', pricklyPear: 'valley-pear', greatMushroom: 'valley-mushroom',
    mushrooms: 'valley-mushrooms', iceCrystals: 'valley-ice', basalt: 'valley-basalt', crag: 'valley-crag', standingStone: 'valley-stone'
};
/** Points of one cell, and the air around the picture in it: at either side and at the foot. */
export const CELL_PX = 256, AIR = { side: 6, foot: 4 };
