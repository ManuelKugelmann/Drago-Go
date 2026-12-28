// What grows and stands in the valleys of the hollow world, by the kind of dragon that lives there (data/hollowWorld.js). The names are those of the cells in map/three/sheet-cells.js.
//   trees    the kinds in its woods and parks; none: its woods are made of what stands under `wood` below
//   grounds  what stands on a ground of the map, and on which share of the places for it
export const VALLEY_PLANTS = {
    ice: { trees: ['fir', 'spruce', 'spruce'], grounds: { ice: { iceCrystals: 0.13, crag: 0.012 }, rock: { iceCrystals: 0.16, crag: 0.10 } } },
    mountain: { trees: ['fir', 'spruce', 'fir', 'linden'], grounds: { rock: { crag: 0.16, windPine: 0.10 }, grass: { windPine: 0.05, crag: 0.04 } } },
    desert: { trees: [], grounds: { wood: { palm: 0.62, fanPalm: 0.2 }, grass: { palm: 0.13, fanPalm: 0.10 }, sand: { cactus: 0.045, pricklyPear: 0.06, crag: 0.012 }, rock: { crag: 0.14, pricklyPear: 0.08 } } },
    sky: { trees: ['poplar', 'blossom', 'poplar', 'linden'], grounds: { grass: { windPine: 0.05, standingStone: 0.03 } } },
    fire: { trees: ['spruce', 'poplar', 'spruce'], grounds: { ember: { basalt: 0.12, emberThorn: 0.10 }, rock: { basalt: 0.2 }, grass: { emberThorn: 0.06 } } },
    water: { trees: ['poplar', 'linden', 'poplar'], grounds: { wood: { willow: 0.10 }, grass: { willow: 0.06, standingStone: 0.008 }, wetland: { willow: 0.12 } } },
    forest: { trees: ['oak', 'linden', 'spruce', 'oak', 'fir'], grounds: { wood: { greatMushroom: 0.08, mushrooms: 0.07 }, grass: { mushrooms: 0.10, standingStone: 0.03 } } }
};
/** How high each of them grows, metres, at least and at most: down here some things are larger than outside, but no higher than a tree. */
export const VALLEY_HIGH = {
    palm: [13, 20], fanPalm: [6, 9], windPine: [10, 16], willow: [13, 19], emberThorn: [7, 12], cactus: [8, 14], pricklyPear: [3.5, 6], greatMushroom: [10, 19], mushrooms: [8, 14],
    iceCrystals: [6, 18], basalt: [7, 17], crag: [5, 13], standingStone: [6, 10]
};
