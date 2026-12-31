// What grows on the farm (src/farm/). gives: what lies in the basket after the harvest: berries, a treat of data/foods.js or a material of care/materials.js.
// rests: minutes until the bed wants something again, after its first watering and after its second; a plant that is quick outside is quick here.
// Why it gives just that: cress is eaten as it is cut; bees turn the nectar of flowers into honey; the stalks of flax are made into linen, the grains of wheat into flour and bread.
// fruit: what flies into the basket and stands beside its name; sign: what the little board at the bed shows, if it is something else; both public/art/<name>.webp. plants: how high they are, in units of the hill (a dragon is 1.9), and how many stand in the row
// behind and in the one in front; their pictures are public/art/farm/<crop>-<stage>.webp, or `art`. foot: so far over the earth (or, below 0, in it) ends the picture, share of its height: the shoulder of
// a ripe carrot looks out of its heap, strawberries lie nearly on it.
// name: where a long one may be parted is marked
export const CROPS = {
    carrot: { name: 'Karotten', fruit: 'things/food-carrot', gives: { treat: 'carrot', many: 3 }, rests: [20, 150],
        plants: { high: { leaves: 0.42, tall: 0.62, ripe: 0.72 }, count: [3, 4], foot: { ripe: 0.06 } } },
    potato: { name: 'Kartof\u00adfeln', fruit: 'things/food-potato', gives: { treat: 'potato', many: 3 }, rests: [45, 330],
        plants: { high: { leaves: 0.5, tall: 0.82, ripe: 0.8 }, count: [2, 3] } },
    tomato: { name: 'Tomaten', fruit: 'things/food-tomato', gives: { treat: 'tomato', many: 3 }, rests: [35, 270],
        plants: { high: { leaves: 0.6, tall: 1.2, ripe: 1.25 }, count: [2, 3] } },
    pumpkin: { name: 'Kürbis', fruit: 'things/food-pumpkin', gives: { treat: 'pumpkin', many: 1 }, rests: [70, 480],
        plants: { high: { leaves: 0.45, tall: 0.62, ripe: 0.72 }, count: [1, 2] } },
    wheat: { name: 'Weizen', fruit: 'things/food-bread', sign: 'farm/wheat-ripe', gives: { treat: 'bread', many: 1 }, rests: [60, 400],
        plants: { high: { leaves: 0.6, tall: 1.1, ripe: 1.12 }, count: [3, 4] } },
    strawberry: { name: 'Erd\u00adbeeren', fruit: 'farm/strawberry', gives: { berries: 4 }, rests: [25, 200],
        plants: { high: { leaves: 0.4, tall: 0.5, ripe: 0.52 }, count: [2, 3], foot: { ripe: -0.06 } } },
    cress: { name: 'Kresse', fruit: 'things/food-cress', gives: { treat: 'cress', many: 2 }, rests: [4, 12],
        plants: { high: { leaves: 0.46, tall: 0.56, ripe: 0.66 }, count: [3, 4], art: { tall: 'farm/cress-leaves' } } },
    flowers: { name: 'Bienen\u00adblumen', fruit: 'things/food-comb', sign: 'farm/flowers-ripe', gives: { treat: 'comb', many: 1 }, rests: [15, 90],
        plants: { high: { leaves: 0.55, tall: 0.95, ripe: 1.1 }, count: [2, 3] } },
    chili: { name: 'Chili', fruit: 'things/food-chili', gives: { treat: 'chili', many: 2 }, rests: [25, 180],
        plants: { high: { leaves: 0.65, tall: 1, ripe: 1.1 }, count: [2, 3] } },
    currants: { name: 'Johannis\u00adbeeren', fruit: 'farm/currants', gives: { berries: 4 }, rests: [40, 300],
        plants: { high: { leaves: 0.75, tall: 1.25, ripe: 1.3 }, count: [1, 2] } },
    flax: { name: 'Lein', fruit: 'things/material-fibre', gives: { material: 'fibre', many: 2 }, rests: [60, 420],
        plants: { high: { leaves: 0.6, tall: 1.15, ripe: 1.15 }, count: [3, 4] } },
    hazel: { name: 'Hasel', fruit: 'things/food-nut', gives: { treat: 'nut', many: 2 }, rests: [50, 360],
        plants: { high: { leaves: 0.75, tall: 1.4, ripe: 1.45 }, count: [1, 2] } },
    cactus: { name: 'Feigen\u00adkaktus', fruit: 'things/food-fig', gives: { treat: 'fig', many: 2 }, rests: [30, 240],
        plants: { high: { leaves: 0.6, tall: 1.1, ripe: 1.2 }, count: [1, 2] } },
};
/** The seeds to choose from, page by page: first what goes into the kitchen's pot. */
export const SEED_PAGES = [['carrot', 'potato', 'tomato', 'pumpkin', 'wheat', 'strawberry'], ['cress', 'currants', 'hazel', 'chili', 'cactus', 'flowers', 'flax']];
/** What grows between them if nobody looks after the bed. at: from the middle, shares of its width and depth */
export const WEED = { art: 'farm/weed', high: 0.56, at: [[-0.16, 0.02], [0.3, 0.12], [0.08, 0.36], [0.4, -0.3]] };

/** What is done at a bed, one work after the other. asks: the work in data/nature.js its question comes from; without it the dragon asks something of its own subject. */
export const WORKS = [
    { work: 'sow', asks: 'sow' },
    { work: 'water', asks: 'water' },
    { work: 'weed', asks: 'clear' },
    { work: 'water', asks: null },
    { work: 'harvest', asks: 'harvest' },
];

/** The beds, in the order in which the dragon goes to them. */
export const BEDS = ['a', 'b', 'c', 'd', 'e', 'f'];
/** What lies on a bed until somebody clears it away, piece by piece (kinds: data/rubble.js, rules: clear/heap.js). at: from the middle of the bed, shares of its width and depth */
export const FALLOW = {
    e: [{ id: 'e1', kind: 'boulder-3', at: [0.24, 0.24] }, { id: 'e2', kind: 'boulder-1', at: [-0.17, -0.08] }],
    f: [{ id: 'f1', kind: 'boulder-3', at: [-0.26, 0.22] }, { id: 'f2', kind: 'log', at: [0.12, -0.1] }],
};
