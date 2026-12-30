// Dragons with a mane that flows like water, fire or wind-blown sand, or that is made of leaves and blossoms, from the forehead over the back to the tip of the tail. The only ones on which something of an element grows; all others
// have natural fins (dragonGrowths.js). Each of them is in one family of colours. Nothing here gives light or flickers.

/** What the manes are made of, as in MATERIALS (dragonGrowths.js): single locks, and the same in one piece for the back. */
export const FLOWING = {
    wave: { cell: 40, ribbon: 44, tints: ['surf', 'foam', 'lagoon', 'ink'], hide: 0.12, broad: 1, wild: 0.12 },
    flame: { cell: 41, ribbon: 45, tints: ['ember', 'saffron', 'scarlet', 'ash'], hide: 0.1, broad: 0.95, wild: 0.12 },
    gust: { cell: 42, ribbon: 46, tints: ['blown', 'salt', 'umber', 'rosy'], hide: 0.12, broad: 1, wild: 0.14 },
    sprig: { cell: 43, ribbon: 47, tints: ['sprout', 'copper', 'willowy', 'plum'], hide: 0.1, broad: 1, wild: 0.3 },
};

/** Colours of the manes, stronger than those of leaves and stones (TINTS in dragonGrowths.js); told by dragon.look.sortTint, too. */
export const MANE_TINTS = {
    surf: [0.3, 0.48, 0.58], foam: [0.76, 0.84, 0.84], lagoon: [0.31, 0.53, 0.49], ink: [0.27, 0.33, 0.45], ember: [0.85, 0.5, 0.24], saffron: [0.87, 0.67, 0.34], scarlet: [0.64, 0.29, 0.21], ash: [0.6, 0.55, 0.52],
    blown: [0.79, 0.65, 0.45], salt: [0.88, 0.83, 0.74], umber: [0.5, 0.37, 0.28], sprout: [0.45, 0.54, 0.34], willowy: [0.66, 0.69, 0.5],
};

/** The colours of their skin, as in ELEMENTS (dragonElements.js). stray: hardly anything is left of the pattern of their kind; patches: the colour of the patches all over, as of a giraffe. */
export const MANE_COLOURS = {
    tide: { body: '#5b87a3', belly: '#ede5d3', horns: '#486981', wing: '#8fbcc6', residue: 0.35, stray: 0.2 },
    blaze: { body: '#a14b37', belly: '#efcb92', horns: '#6f342b', wing: '#d38c4f', residue: 0.35, stray: 0.2 },
    dune: { body: '#cba871', belly: '#f0e1bf', horns: '#957851', wing: '#bb935f', patches: '#9a7042', residue: 0.35, stray: 0.2 },
    grove: { body: '#728d53', belly: '#e4dfb4', horns: '#7c6046', wing: '#95a865', residue: 0.35, stray: 0.2 },
    lagoon: { body: '#4f8b82', belly: '#e8e4cf', horns: '#4b6a64', wing: '#8ab9ab', residue: 0.35, stray: 0.2 },
    abyss: { body: '#44566f', belly: '#cfd5d6', horns: '#59697c', wing: '#768fa6', residue: 0.35, stray: 0.2 },
    pearl: { body: '#a9bcc1', belly: '#f1ede2', horns: '#7d8f96', wing: '#c4d3d3', residue: 0.35, stray: 0.2 },
    cinder: { body: '#4c4142', belly: '#d9b48a', horns: '#37302f', wing: '#8b5b45', residue: 0.35, stray: 0.2 },
    amber: { body: '#c08643', belly: '#f3deb0', horns: '#7b5230', wing: '#d8a766', residue: 0.35, stray: 0.2 },
    russet: { body: '#7f3d33', belly: '#e4bd95', horns: '#4f2c28', wing: '#ab6350', residue: 0.35, stray: 0.2 },
    salt: { body: '#d3c6ae', belly: '#f6efe0', horns: '#8f8068', wing: '#cdb79a', residue: 0.35, stray: 0.2 },
    canyon: { body: '#a5684c', belly: '#eccfae', horns: '#6e4635', wing: '#c08767', residue: 0.35, stray: 0.2 },
    steppe: { body: '#9a8357', belly: '#ecdcb6', horns: '#5f4d35', wing: '#b49a6a', patches: '#6c5534', residue: 0.35, stray: 0.2 },
    autumn: { body: '#8a6440', belly: '#ead6a8', horns: '#57402c', wing: '#b5834b', residue: 0.35, stray: 0.2 },
    birch: { body: '#bfc2ae', belly: '#f1efe3', horns: '#6b6557', wing: '#a9b38f', residue: 0.35, stray: 0.2 },
    pine: { body: '#4c6350', belly: '#d8d8b6', horns: '#5a4a3a', wing: '#76906f', residue: 0.35, stray: 0.2 },
};

/** Their eyes, with large round pupils (dragon.look.iris). */
export const MANE_EYES = { sea: '#4f86b8', honey: '#c98a3c', hazel: '#9b6a3a', moss: '#6f9c4e', jade: '#4f9a86', dusk: '#7a74a8', gold: '#c7a23f' };

const COMMON = { shape: 'bigEyed', gait: 'four', crest: 'swept', ridge: 'flowing', plume: 'brush', lashes: 'swept', pupils: 'round', teeth: 'small' };
const of = (material) => ({ crestOf: material, ridgeOf: material, plumeOf: material });
/** species: the form they are built on, look: all that is their own */
export const MANED = {
    water: { species: 'plitschling', look: { ...COMMON, ...of('wave'), element: 'tide', ears: 'fin', iris: 'sea' } },
    fire: { species: 'flackerschweif', look: { ...COMMON, ...of('flame'), element: 'blaze', iris: 'honey' } },
    sand: { species: 'duenenhuepfer', look: { ...COMMON, ...of('gust'), element: 'dune', iris: 'hazel' } },
    forest: { species: 'moosruecken', look: { ...COMMON, ...of('sprig'), element: 'grove', horns: 'antlers', iris: 'moss' } },
};

/** More of each: another body, other colours, horns, ears, wings and builds, on two legs and on four, for the smaller and for the older ones that play. The first of each family is the one above. */
const maned = (species, material, look) => ({ species, look: { crest: 'swept', ridge: 'flowing', plume: 'brush', lashes: 'swept', pupils: 'round', teeth: 'small', ...of(material), ...look } });
export const MANED_KINDS = {
    water: [
        MANED.water,
        maned('wellenwusel', 'wave', { element: 'lagoon', sortTint: 'lagoon', iris: 'jade', stature: 'swan', horns: 'antlers', wingType: 'fins', ears: 'gills' }),
        maned('seerosenschweif', 'wave', { element: 'abyss', sortTint: 'ink', iris: 'dusk', gait: 'four', stature: 'long', horns: 'antelope', ears: 'fin' }),
        maned('perlenauge', 'wave', { element: 'pearl', sortTint: 'foam', iris: 'sea', stature: 'small', shape: 'bigEyed', horns: 'buds', ears: 'fin', wingType: 'fins' }),
    ],
    fire: [
        MANED.fire,
        maned('kohlebauch', 'flame', { element: 'cinder', iris: 'honey', gait: 'four', stature: 'stocky', horns: 'ram', wingType: 'fingers', ears: 'bat' }),
        maned('glutnase', 'flame', { element: 'russet', sortTint: 'scarlet', iris: 'gold', stature: 'swan', neck: 'raptor', horns: 'antelope', ears: 'laid' }),
        maned('funkenfloh', 'flame', { element: 'amber', sortTint: 'saffron', iris: 'hazel', stature: 'small', shape: 'bigEyed', horns: 'buds', ears: 'hare', wingType: 'dragonfly' }),
    ],
    sand: [
        MANED.sand,
        maned('sandschnauz', 'gust', { element: 'canyon', sortTint: 'umber', iris: 'honey', gait: 'four', stature: 'long', horns: 'ibex', ears: 'laid', skirt: 'none' }),
        maned('sonnenschuppe', 'gust', { element: 'salt', sortTint: 'salt', iris: 'jade', stature: 'swan', horns: 'antelope', ears: 'deer', wingType: 'feathers' }),
        maned('echohorn', 'gust', { element: 'steppe', iris: 'hazel', gait: 'four', stature: 'tall', horns: 'bull', ears: 'fennec' }),
    ],
    forest: [
        MANED.forest,
        maned('farnfluegel', 'sprig', { element: 'pine', sortTint: 'sprout', iris: 'moss', stature: 'swan', horns: 'antlers', ears: 'deer' }),
        maned('blattwedel', 'sprig', { element: 'autumn', sortTint: 'copper', iris: 'honey', stature: 'tall', horns: 'ram', ears: 'leaf', wingType: 'leaves' }),
        maned('gipfelgucker', 'sprig', { element: 'birch', sortTint: 'willowy', iris: 'hazel', gait: 'four', stature: 'small', shape: 'bigEyed', horns: 'buds', ears: 'round', wingType: 'butterfly' }),
    ],
};
