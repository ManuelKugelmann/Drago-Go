// How much the wild ones of a kind differ in what grows on them, in their ears, eyes, teeth and tongue (src/dragons/form/varied.js). What grows there is always made of what is typical of the kind (dragonGrowths.js): a
// Moosrücken wears moss in every way moss can grow, but never feathers. So each of them is known for what it is.

/** Of a hundred, so many have it in another way than their kind, or have it at all where their kind has nothing. */
export const OFTEN = { ridge: 42, crest: 38, plume: 38, spurs: 28, skirt: 22, coat: 16, ears: 46, pupils: 20, pupilSize: 25, irisSize: 25, eyeCut: 35, teeth: 25, tongue: 25 };

/** The ways things of one sort can grow, by what they are made of (GROWTHS in dragonGrowths.js). What is not named here does not grow of that. */
const SOFT = { ridge: ['low', 'high', 'triple'], crest: ['tuft', 'comb', 'mane'], plume: ['tuft', 'fan', 'brush'], spurs: ['heels', 'fringe'], skirt: ['ruff', 'ruffs', 'cuffs'], coat: ['mane', 'thighs'] };
const LEAFY = { ridge: ['low', 'high', 'triple', 'double'], crest: ['tuft', 'comb', 'mane'], plume: ['fan', 'tuft', 'fork'], spurs: ['joints', 'heels'], skirt: ['ruff', 'hip'], coat: ['back', 'thighs'] };
const FINNED = { ridge: ['low', 'high', 'sail'], crest: ['comb'], plume: ['fan', 'fork', 'single'], spurs: ['joints', 'heels'] };
const HARD = { ridge: ['low', 'double', 'triple', 'tiers'], crest: ['tuft', 'comb'], plume: ['fork', 'spear', 'fan', 'single'], spurs: ['joints', 'heels'], skirt: ['tail'] };
const TILED = { ...HARD, ridge: ['low', 'double', 'triple', 'plates'] };
export const GROWS = { fur: { ...SOFT, coat: ['thighs'] }, down: SOFT, feather: SOFT, moss: LEAFY, fern: LEAFY, leaf: LEAFY, weed: LEAFY, web: FINNED, veil: FINNED, frill: FINNED, thorn: HARD, quills: HARD, scale: TILED, plate: TILED };

/** What a kind is known by stays as it is: a flower, pebbles, grass or a cap on its head, the end of its tail, the collar round its neck. */
export const KEEPS = {
    kaktuskralle: ['crest', 'plume'], kieselkopf: ['crest'], gipfelgucker: ['crest', 'skirt'], pilzhuetchen: ['crest', 'ears', 'skirt'], seerosenschweif: ['plume'], farnfluegel: ['plume'],
    sandschnauz: ['skirt'], schneeflitz: ['skirt'], perlenauge: ['skirt'], plitschling: ['ears'], echohorn: ['ears'],
};

/** Ears that suit where they live, as with animals: small round ones in the cold, large ones in the heat, fins in the water. Those of its kind are not among them for it (varied.js). */
export const EARS_OF = {
    ice: ['lynx', 'round', 'tiny', 'fox', 'deer', 'disc'], desert: ['fennec', 'laid', 'hare', 'fox', 'tiny', 'disc'], forest: ['deer', 'round', 'hare', 'leaf', 'hanging', 'disc'],
    water: ['fin', 'gills', 'disc', 'tiny'], fire: ['fox', 'laid', 'bat', 'lynx', 'disc'], mountain: ['round', 'hanging', 'bat', 'deer', 'tiny'], sky: ['lynx', 'fox', 'hare', 'deer', 'laid'],
};

/** What stands behind some heads, a shield or a fan, is ear enough: which ones they have before it. */
export const EARS_BEFORE = { shield: 'disc', rainbow: 'none' };

/** Eyes, teeth and tongues any of them may have. No narrow pupils and no small ones: they look cold; no teeth that stand far out. */
export const FACES = {
    pupils: ['round', 'oval'], pupilSize: ['middle', 'large'], irisSize: ['middle', 'large', 'full'], eyeCut: ['almond', 'anime', 'manga', 'drop', 'deer'],
    teeth: ['none', 'small', 'flat', 'gnaw', 'hunter', 'fangs'], tongue: ['round', 'broad', 'lancet', 'thin', 'forked'],
};
