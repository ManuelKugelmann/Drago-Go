// Dragons with a mane that flows like water, fire or wind-blown sand, or that is made of leaves and blossoms, from the forehead over the back to the tip of the tail. The only ones on which something of an element grows; all others
// have natural fins (dragonGrowths.js). Each of them is in one family of colours. Nothing here gives light or flickers.

/** What the manes are made of, as in MATERIALS (dragonGrowths.js): single locks, and the same in one piece for the back. */
export const FLOWING = {
    wave: { cell: 40, ribbon: 44, tone: [0.3, 0.48, 0.58], hide: 0.12, broad: 1, wild: 0.12 },
    flame: { cell: 41, ribbon: 45, tone: [0.85, 0.5, 0.24], hide: 0.1, broad: 0.95, wild: 0.12 },
    gust: { cell: 42, ribbon: 46, tone: [0.79, 0.65, 0.45], hide: 0.12, broad: 1, wild: 0.14 },
    sprig: { cell: 43, ribbon: 47, tone: [0.45, 0.54, 0.34], hide: 0.1, broad: 1, wild: 0.3 },
};

/** The colours of their skin, as in ELEMENTS (dragonElements.js). stray: hardly anything is left of the pattern of their kind; patches: the colour of the patches all over, as of a giraffe. */
export const MANE_COLOURS = {
    tide: { body: '#5b87a3', belly: '#ede5d3', horns: '#486981', wing: '#8fbcc6', residue: 0.35, stray: 0.2 },
    blaze: { body: '#a14b37', belly: '#efcb92', horns: '#6f342b', wing: '#d38c4f', residue: 0.35, stray: 0.2 },
    dune: { body: '#cba871', belly: '#f0e1bf', horns: '#957851', wing: '#bb935f', patches: '#9a7042', residue: 0.35, stray: 0.2 },
    grove: { body: '#728d53', belly: '#e4dfb4', horns: '#7c6046', wing: '#95a865', residue: 0.35, stray: 0.2 },
};

/** Their eyes, with large round pupils (dragon.look.iris). */
export const MANE_EYES = { sea: '#4f86b8', honey: '#c98a3c', hazel: '#9b6a3a', moss: '#6f9c4e' };

const COMMON = { shape: 'bigEyed', gait: 'four', crest: 'swept', ridge: 'flowing', plume: 'brush', lashes: 'swept', pupils: 'round', teeth: 'small' };
const of = (material) => ({ crestOf: material, ridgeOf: material, plumeOf: material });
/** species: the form they are built on, look: all that is their own */
export const MANED = {
    water: { species: 'plitschling', look: { ...COMMON, ...of('wave'), element: 'tide', ears: 'fin', iris: 'sea' } },
    fire: { species: 'flackerschweif', look: { ...COMMON, ...of('flame'), element: 'blaze', iris: 'honey' } },
    sand: { species: 'duenenhuepfer', look: { ...COMMON, ...of('gust'), element: 'dune', iris: 'hazel' } },
    forest: { species: 'moosruecken', look: { ...COMMON, ...of('sprig'), element: 'grove', horns: 'antlers', iris: 'moss' } },
};
