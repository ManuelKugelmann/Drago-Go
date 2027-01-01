// What grows on the skin of a dragon as a 3D form: small cards with a painted outline (public/art/dragons/form/cards.webp, src/dragons/form/grown.js). All of it is natural; only the manes of dragonManes.js are made of water, fire, sand and blossoms.
// A dragon has it by its kind (KIND_GROWTHS) or of its own.

import { FLOWING } from './dragonManes.js';

/** What it is made of. cell: its place on the sheet, of: which colour of the dragon it has, or a colour of its own that takes on `hide` of the skin; pale: so much lighter; broad: against its length; flat: it lies on the skin like tiles, all others stand up; wild: how unevenly it stands, 0..1; ribbon: the cell of the same thing in one piece, for a ridge; tints: the colours of its own it is found in (TINTS), the first is the usual one; big: so much larger in a row, few: a share of the usual number */
export const MATERIALS = {
    moss: { cell: 0, tone: [0.43, 0.49, 0.28], hide: 0.12, broad: 1.1, wild: 0.8 },
    fern: { cell: 1, tone: [0.36, 0.47, 0.31], hide: 0.12, broad: 1, wild: 0.5 },
    feather: { cell: 2, of: 'wing', pale: 0.3, broad: 1.1, flat: true, wild: 0.2 },
    down: { cell: 3, ribbon: 48, of: 'hide', pale: 0.4, broad: 1.1, wild: 0.6 },
    fur: { cell: 4, ribbon: 27, of: 'hide', pale: 0.12, broad: 1.15, wild: 0.5 },
    scale: { cell: 5, stiff: true, of: 'hide', pale: 0, broad: 0.95, flat: true, wild: 0.08 },
    thorn: { cell: 6, stiff: true, of: 'horns', pale: 0, broad: 0.95, wild: 0.05 },
    leaf: { cell: 7, tone: [0.44, 0.52, 0.3], hide: 0.15, broad: 1.05, flat: true, wild: 0.4 },
    web: { cell: 8, ribbon: 24, of: 'wing', pale: 0.05, broad: 1.15, wild: 0 },
    veil: { cell: 9, ribbon: 25, of: 'wing', pale: 0.15, broad: 1.1, wild: 0.1 },
    weed: { cell: 10, of: 'hide', pale: 0.1, broad: 1, wild: 0.4 },
    plate: { cell: 11, stiff: true, of: 'hide', pale: 0, broad: 0.85, wild: 0 },
    gill: { cell: 12, of: 'wing', pale: 0.1, broad: 0.95, wild: 0.2 },
    quills: { cell: 13, stiff: true, of: 'horns', pale: 0.15, broad: 1.1, wild: 0.4 },
    beads: { cell: 14, stiff: true, of: 'hide', pale: 0.1, broad: 0.95, flat: true, wild: 0.1 },
    frill: { cell: 15, ribbon: 26, of: 'hide', pale: 0.1, broad: 1.2, wild: 0 },
    oak: { cell: 28, tints: ['olive', 'green', 'copper', 'gold'], hide: 0.1, broad: 1.1, flat: true, wild: 0.4 },
    maple: { cell: 29, tints: ['crimson', 'green', 'gold', 'copper', 'plum'], hide: 0.1, broad: 1.15, flat: true, wild: 0.45 },
    ginkgo: { cell: 30, tints: ['gold', 'spring'], hide: 0.08, broad: 1.1, flat: true, wild: 0.4 },
    willow: { cell: 31, tints: ['teal', 'green', 'spring'], hide: 0.12, broad: 1.1, flat: true, wild: 0.3 },
    fiddle: { cell: 32, tints: ['spring', 'green', 'copper'], big: 1.6, few: 0.55, hide: 0.1, broad: 1, wild: 0.35 },
    tongue: { cell: 33, tints: ['green', 'teal', 'spring'], big: 1.35, few: 0.8, hide: 0.1, broad: 1.15, wild: 0.45 },
    maiden: { cell: 34, tints: ['spring', 'green'], big: 1.45, few: 0.75, hide: 0.1, broad: 1.1, wild: 0.6 },
    bracken: { cell: 35, tints: ['green', 'olive', 'copper', 'gold'], big: 1.15, few: 0.9, hide: 0.1, broad: 1.1, wild: 0.45 },
    quartz: { cell: 36, stiff: true, tints: ['clear', 'amethyst', 'rosy', 'honey', 'smoke'], big: 1.8, few: 0.45, hide: 0.04, broad: 1, wild: 0.3 },
    spar: { cell: 37, stiff: true, tints: ['amethyst', 'emerald', 'sapphire', 'honey'], big: 1.65, few: 0.5, hide: 0.04, broad: 0.95, wild: 0.25 },
    rose: { cell: 38, stiff: true, tints: ['sand', 'rosy', 'copper'], big: 1.5, few: 0.55, hide: 0.1, broad: 1.05, wild: 0.35 },
    ...FLOWING,
    shard: { cell: 39, stiff: true, tints: ['sapphire', 'aqua', 'clear', 'smoke'], big: 1.75, few: 0.45, hide: 0.04, broad: 1, wild: 0.3 },
};
/** Their places on the sheet: what does not bend when its dragon turns round. */
export const STIFF = Object.values(MATERIALS).filter(({ stiff }) => stiff).map(({ cell }) => cell);
/** Colours of leaves, ferns and crystals (dragon.look.sortTint). */
export const TINTS = {
    spring: [0.56, 0.61, 0.39], green: [0.38, 0.49, 0.32], olive: [0.47, 0.48, 0.29], teal: [0.35, 0.49, 0.43], gold: [0.75, 0.63, 0.37], copper: [0.64, 0.43, 0.29], crimson: [0.57, 0.3, 0.26], plum: [0.45, 0.31, 0.37],
    clear: [0.8, 0.85, 0.88], amethyst: [0.57, 0.48, 0.65], rosy: [0.78, 0.62, 0.61], honey: [0.77, 0.61, 0.41], smoke: [0.46, 0.4, 0.37], aqua: [0.55, 0.68, 0.69], sapphire: [0.43, 0.51, 0.63], emerald: [0.39, 0.56, 0.47], sand: [0.8, 0.64, 0.5],
};
const LEAVES = ['oak', 'maple', 'ginkgo', 'willow'], FERNS = ['fiddle', 'tongue', 'maiden', 'bracken'], CRYSTALS = ['quartz', 'spar', 'rose', 'shard'];
/** Another sort of what grows on a dragon (dragon.look.sort) stands in the place of these. */
const SORTED = ['leaf', 'fern', 'plate', 'feather'];
export const SORTS = [...LEAVES, ...FERNS, ...CRYSTALS];
/** The kinds that are born with one of several sorts; the others of a hundred have what their kind always had. */
export const SORTS_OF = { blattwedel: { sorts: LEAVES, often: 80 }, farnfluegel: { sorts: FERNS, often: 75 }, kieselkopf: { sorts: CRYSTALS, often: 55 }, felsenpurzel: { sorts: CRYSTALS, often: 55 }, glitzerfirn: { sorts: ['quartz', 'spar', 'shard'], often: 45 } };
/** The sheet has so many cells in a row, and so many rows. */
export const CELLS = 4;
export const ROWS = 13;
/** The rows with ears, first and behind the last. */
export const EAR_ROWS = [4, 6];
/** So many pieces of a ribbon show the whole width of its picture. */
export const RAYS = 4;
/** Beside each picture so much of its cell is free. */
export const ROOM = 0.07;

/**
 * Along the back, from the neck (0) to the end of the tail (1). rows: aside: degrees from the middle line round the body, count, long: in the middle of its way, over: how long on its whole way, lean: degrees back.
 */
export const RIDGES = {
    flowing: [{ aside: 0, count: 30, long: 0.3, over: [1, 1, 0.85, 0.7, 0.62, 0.6, 0.55], from: 0.03, to: 0.985, lean: 40 }],
    sail: [{ aside: 0, count: 36, long: 0.25, over: [0.3, 0.62, 0.85, 1, 1, 0.85, 0.62, 0.42, 0.28, 0.2], from: 0.09, to: 0.97, lean: 36 }],
    plates: [{ aside: 0, count: 13, long: 0.17, over: [0.42, 0.62, 0.85, 1, 1, 0.88, 0.7, 0.5, 0.36], from: 0.1, to: 0.95, lean: 14 }],
    low: [{ aside: 0, count: 34, long: 0.1, over: [0.8, 1, 1, 0.95, 0.8, 0.55], from: 0.08, to: 0.985, lean: 40 }],
    high: [{ aside: 0, count: 26, long: 0.2, over: [0.45, 0.8, 1, 1, 0.8, 0.6, 0.45, 0.4], from: 0.07, to: 0.98, lean: 38 }],
    triple: [{ aside: 0, count: 26, long: 0.155, over: [0.6, 1, 1, 0.85, 0.65, 0.5], from: 0.07, to: 0.98, lean: 38 }, { aside: 38, count: 17, long: 0.1, over: [0.25, 0.8, 1, 0.8, 0.5], from: 0.14, to: 0.8, lean: 46 }], // small behind its head: a large one there looks out from behind its neck as if it hung on nothing
    tiers: [{ aside: 0, count: 26, long: 0.15, over: [0.6, 1, 1, 0.8, 0.6, 0.45], from: 0.07, to: 0.98, lean: 38 }, { aside: 28, count: 20, long: 0.12, over: [0.7, 1, 0.9, 0.7, 0.45], from: 0.1, to: 0.88, lean: 48 }, { aside: 56, count: 13, long: 0.1, over: [0.7, 1, 0.9, 0.6], from: 0.16, to: 0.66, lean: 54 }],
    double: [{ aside: 24, count: 24, long: 0.1, over: [0.6, 1, 1, 0.9, 0.7, 0.5], from: 0.08, to: 0.94, lean: 34 }],
};
/** On the middle of its head, from the brow (0) to the nape (1). locks: they stay single ones, also of what else would be one piece. */
export const CRESTS = {
    swept: [{ aside: 0, count: 4, long: 0.33, over: [0.66, 1, 1, 0.9], from: 0.1, to: 0.95, lean: 58, locks: true }, { aside: 28, count: 4, long: 0.32, over: [0.75, 1, 1], from: 0.2, to: 1, lean: 64, locks: true }, { aside: 58, count: 3, long: 0.28, over: [0.8, 1, 0.9], from: 0.5, to: 1, lean: 68, locks: true }],
    tuft: [{ aside: 0, count: 3, long: 0.12, over: [1, 0.8], from: 0.25, to: 0.7, lean: 48 }],
    comb: [{ aside: 0, count: 8, long: 0.125, over: [0.5, 0.9, 1, 0.85], from: 0.05, to: 1, lean: 42 }],
    mane: [{ aside: 0, count: 6, long: 0.13, over: [0.6, 1, 1], from: 0.15, to: 1, lean: 50 }, { aside: 34, count: 4, long: 0.11, over: [0.7, 1], from: 0.35, to: 1, lean: 58 }],
};
/** At the end of the tail: [degrees off its way, long, degrees round it]. */
export const PLUMES = {
    fan: [[0, 0.24, 0], [38, 0.21, 0], [-38, 0.21, 0]],
    fork: [[26, 0.27, 0], [-26, 0.25, 0]],
    brush: [[4, 0.34, 0], [30, 0.27, 0], [-22, 0.27, 0], [8, 0.28, 90], [-8, 0.28, 90]],
    tuft: [[0, 0.22, 0], [24, 0.18, 0], [-24, 0.18, 0], [12, 0.18, 90], [-12, 0.18, 90]],
    single: [[0, 0.25, 0]],
    spear: [[62, 0.13, 0], [-62, 0.13, 0], [34, 0.17, 0], [-34, 0.17, 0], [0, 0.26, 0]],
};
/** Behind its joints. [part, from its joint, to the next one, share of the way, long, lean: degrees towards the paw] */
const SPURS = {
    heels: [['hind', 2, 3, 0.8, 0.09, 10]],
    joints: [['hind', 2, 3, 0.75, 0.09, 10], ['fore', 2, 3, 0.05, 0.085, -20]],
    fringe: [['hind', 2, 3, 0.15, 0.075, 35], ['hind', 2, 3, 0.5, 0.085, 35], ['hind', 2, 3, 0.85, 0.075, 35], ['fore', 2, 3, 0.0, 0.08, 30], ['fore', 2, 3, 0.3, 0.075, 30], ['fore', 2, 3, 0.6, 0.06, 30]],
};
/** Rings round a part of it. [from its joint, to the next one, share of the way, how many on one side, long, lean: degrees along the way of the part, up to so many degrees round it, counted from its back] */
const SKIRTS = {
    ruff: [['neck1', 'neck2', 0.95, 10, 0.16, 60, 175]],
    ruffs: [['neck1', 'neck2', 1.08, 9, 0.13, 58, 175], ['neck1', 'neck2', 0.84, 10, 0.17, 62, 175]],
    collar: [['neck1', 'neck2', 1.05, 10, 0.24, -34, 138]],
    hip: [['tail1', 'tail2', 0.3, 8, 0.13, 60, 150]],
    tail: [['tail2', 'tail3', 0.1, 5, 0.085, 48, 172], ['tail3', 'tail4', 0.1, 5, 0.075, 48, 172], ['tail4', 'tail5', 0.1, 4, 0.065, 48, 172], ['tail5', 'tail6', 0.1, 4, 0.055, 48, 172]],
    cuffs: [['hind2', 'hind3', 0.8, 5, 0.06, 58, 180], ['fore2', 'fore3', 0.72, 5, 0.055, 58, 180]],
};
/** All over a part of its skin. on: the bones that part hangs on, apart: how near they stand, up: how much the skin has to look up there, -1..1, long, lean */
export const COATS = {
    back: { on: ['hip', 'chest', 'tail1'], apart: 0.07, up: 0.25, long: 0.085, lean: 62 },
    mane: { on: ['neck1', 'neck2'], apart: 0.062, up: -0.35, long: 0.1, lean: 64 },
    thighs: { on: ['hind1', 'fore1'], apart: 0.058, up: -0.4, long: 0.075, lean: 66 },
    all: { on: ['hip', 'chest', 'tail1', 'tail2', 'neck1', 'neck2', 'hind1', 'fore1'], apart: 0.085, up: 0, long: 0.09, lean: 66 },
};
/** Under its chin and over its eyes. chin: [share of the way from the corner of its jaw to its nose, degrees aside, long, lean: degrees back], brows: [share of the way along them, long, degrees back, how far it droops]; heights */
export const BEARDS = {
    goatee: { chin: [[0.72, 0, 0.13, 26], [0.62, 16, 0.11, 34], [0.5, 0, 0.09, 40]], brows: [] },
    full: { chin: [[0.76, 0, 0.15, 24], [0.66, 20, 0.15, 30], [0.52, 0, 0.17, 34], [0.44, 34, 0.14, 44], [0.32, 8, 0.15, 44], [0.24, 48, 0.12, 54]], brows: [] },
    wise: { chin: [[0.76, 0, 0.17, 20], [0.66, 20, 0.17, 26], [0.52, 0, 0.21, 30], [0.44, 34, 0.15, 36], [0.32, 8, 0.17, 42], [0.24, 44, 0.12, 30]], brows: [[0.12, 0.09, 52, 26], [0.36, 0.11, 56, 26], [0.6, 0.12, 58, 28], [0.84, 0.12, 60, 32]] },
    fine: { chin: [[0.4, 40, 0.1, 18], [0.28, 46, 0.12, 22], [0.16, 52, 0.14, 26], [0.04, 58, 0.14, 30]], brows: [[0.3, 0.08, 56, 26], [0.58, 0.1, 60, 28], [0.84, 0.1, 62, 32]] },
};
/** wise: of an old one, fine: of one with lashes, at its cheeks. What it is made of; the others have soft white hair. */
const BEARD_OF = { moosruecken: 'moss', farnfluegel: 'maiden', blattwedel: 'leaf', pilzhuetchen: 'moss', perlenauge: 'weed', wellenwusel: 'veil', plitschling: 'gill', seerosenschweif: 'weed', glitzerfirn: 'feather', kaktuskralle: 'quills' };
/** The parts of a look that grow so: { key of the look: its ways }. The key with "Of" behind it tells what it is made of: look.ridge = 'triple', look.ridgeOf = 'feather'. */
export const GROWTHS = { ridge: RIDGES, crest: CRESTS, plume: PLUMES, spurs: SPURS, skirt: SKIRTS, coat: COATS, beard: BEARDS };
/** What of the painted form goes away for it (the names of its fins, form/rig.js). */
export const INSTEAD_OF = { ridge: ['back'], crest: ['crown'], plume: ['tail'], spurs: ['arm', 'leg'], skirt: ['collar'], coat: [], beard: [], ears: ['ear'] };
/** Older parts of a look that stand in the same place: who has one of these has not that of its kind besides. */
export const TAKEN_BY = { ridge: 'back', plume: 'tail', ears: 'fins' };
/** Those of them that grow like these: 'way material'. */
const GROWN_AS = { back: { sail: 'sail web', plates: 'plates plate' }, tail: { tuft: 'tuft fur', fan: 'fan web', spade: 'spear plate' } };

/**
 * Its ears. cell: on the sheet; away: [so far behind its eye, so many degrees up from there], long, wide, up: where it grows to: [back, up, aside], face: where its hollow looks: [ahead, up, aside], bend: how far its tip goes back, cup: how far its rims come forward; flat: a smooth round skin in the side of its head, no ear stands off; many: so many, each lower than the one before
 */
export const EARS = {
    none: null,
    disc: { cell: 23, away: [0.21, -16], long: 0.085, wide: 0.075, flat: true },
    laid: { cell: 18, away: [0.16, 24], long: 0.19, wide: 0.105, up: [1, 0.42, 0.34], face: [0.25, -0.1, 1], bend: 0.1, cup: 0.3 },
    fox: { cell: 16, away: [0.12, 48], long: 0.17, wide: 0.14, up: [0.28, 1, 0.4], face: [0.9, 0.05, 0.55], bend: 0.08, cup: 0.32 },
    fennec: { cell: 16, away: [0.13, 40], long: 0.29, wide: 0.2, up: [0.42, 0.9, 0.62], face: [0.85, 0.1, 0.65], bend: 0.1, cup: 0.32 },
    lynx: { cell: 20, away: [0.12, 46], long: 0.2, wide: 0.15, up: [0.3, 1, 0.42], face: [0.9, 0.05, 0.6], bend: 0.06, cup: 0.32 },
    round: { cell: 17, away: [0.13, 40], long: 0.105, wide: 0.12, up: [0.3, 0.9, 0.7], face: [0.85, 0.15, 0.6], bend: 0.06, cup: 0.35 },
    tiny: { cell: 17, away: [0.15, 26], long: 0.07, wide: 0.08, up: [0.6, 0.7, 0.7], face: [0.7, 0.1, 0.8], bend: 0.05, cup: 0.35 },
    deer: { cell: 18, away: [0.15, 30], long: 0.21, wide: 0.125, up: [0.5, 0.46, 1], face: [0.8, 0.1, 0.35], bend: 0.12, cup: 0.36 },
    hare: { cell: 19, away: [0.13, 46], long: 0.29, wide: 0.27, up: [0.62, 1, 0.42], face: [0.6, 0.1, 0.9], bend: 0.13, cup: 0.62 },
    hanging: { cell: 18, away: [0.15, 32], long: 0.21, wide: 0.15, up: [0.35, 0.25, 1], face: [0.75, -0.2, 0.3], bend: 0.1, cup: 0.26, falls: 0.85 },
    bat: { cell: 21, away: [0.13, 38], long: 0.23, wide: 0.21, up: [0.4, 0.95, 0.66], face: [0.88, 0.05, 0.62], bend: 0.1, cup: 0.28 },
    leaf: { cell: 7, away: [0.15, 30], long: 0.21, wide: 0.13, up: [0.72, 0.5, 0.8], face: [0.6, 0.5, 0.5], bend: 0.16, cup: 0.2, tone: [0.44, 0.52, 0.3] },
    fin: { cell: 22, away: [0.16, 8], long: 0.19, wide: 0.23, up: [1, 0.16, 0.62], face: [0.5, 0.12, 1], bend: 0.05, cup: 0.12, of: 'wing' },
    gills: { cell: 12, away: [0.27, 26], long: 0.22, wide: 0.13, up: [0.8, 0.8, 0.8], face: [0.6, 0.2, 1], bend: 0.12, cup: 0.1, tone: [0.76, 0.5, 0.46], hide: 0.12, many: 3 },
};

/** What each kind has by nature: { part: 'way material', ears }. What is painted of flames, waves, sand and crystals on its form goes away for it. */
export const KIND_GROWTHS = {
    frostling: { ridge: 'triple thorn', plume: 'fork thorn', spurs: 'joints thorn', ears: 'disc' },
    schneeflitz: { ridge: 'low fur', plume: 'tuft fur', skirt: 'ruffs fur', ears: 'lynx' },
    zapfenzahn: { ridge: 'double plate', plume: 'spear plate', spurs: 'heels plate', ears: 'none' },
    glitzerfirn: { ridge: 'triple feather', plume: 'fan feather', crest: 'comb feather', coat: 'mane feather', ears: 'deer' },
    sandschnauz: { ridge: 'low scale', plume: 'spear scale', skirt: 'collar frill', ears: 'disc' },
    duenenhuepfer: { ridge: 'low fur', plume: 'tuft fur', ears: 'fennec' },
    sonnenschuppe: { ridge: 'triple scale', plume: 'fan scale', crest: 'comb scale', ears: 'laid' },
    kaktuskralle: { ridge: 'triple quills', ears: 'none' },
    moosruecken: { ridge: 'triple moss', plume: 'tuft moss', coat: 'back moss', ears: 'round' },
    blattwedel: { ridge: 'triple leaf', plume: 'fan leaf', crest: 'comb leaf', ears: 'leaf' },
    pilzhuetchen: { ridge: 'low frill', plume: 'fan frill', ears: 'none' },
    farnfluegel: { ridge: 'high fern', spurs: 'joints fern', ears: 'disc' },
    plitschling: { ridge: 'high web', plume: 'fork web', spurs: 'heels web', ears: 'gills' },
    wellenwusel: { ridge: 'high veil', plume: 'fan veil', spurs: 'heels web', ears: 'fin' },
    perlenauge: { ridge: 'double weed', plume: 'fork weed', spurs: 'joints weed', ears: 'none' },
    seerosenschweif: { ridge: 'low web', spurs: 'heels web', ears: 'disc' },
    glutnase: { ridge: 'triple thorn', plume: 'fork thorn', crest: 'comb thorn', spurs: 'joints thorn', ears: 'disc' },
    funkenfloh: { ridge: 'low quills', plume: 'tuft quills', crest: 'tuft quills', ears: 'hare' },
    kohlebauch: { ridge: 'tiers scale', plume: 'spear scale', ears: 'laid' },
    flackerschweif: { ridge: 'low fur', plume: 'tuft fur', crest: 'mane fur', ears: 'fox' },
    kieselkopf: { ridge: 'double plate', plume: 'spear plate', ears: 'none' },
    gipfelgucker: { ridge: 'low down', plume: 'tuft down', skirt: 'ruff down', ears: 'hanging' },
    felsenpurzel: { ridge: 'triple plate', plume: 'spear plate', ears: 'tiny' },
    echohorn: { ridge: 'low fur', plume: 'fork frill', ears: 'bat' },
};

/** Its ears as in EARS, those that are leaves of the sort it has; null: none. */
export function earsOf(dragon) {
    const { ears } = growthsOf(dragon), kind = EARS[ears] ?? null, sort = LEAVES.includes(dragon.look?.sort) ? dragon.look.sort : null;
    return ears === 'leaf' && sort ? { ...kind, ...MATERIALS[sort], tone: undefined } : kind;
}

/** old: 0..1 -> what grows on a dragon: { part: [way, material] }, a part that is there but bare: null; ears: a name of EARS or undefined */
export function growthsOf({ species, look }, old = 0) {
    const kind = { ...KIND_GROWTHS[species], beard: `${old > 0 ? (look?.lashes ? 'fine' : 'wise') : ''} ${BEARD_OF[species] ?? 'down'}` }, own = {}, sort = SORTS.includes(look?.sort) && look.sort;
    for (const part of [...Object.keys(GROWTHS), 'ears']) {
        const older = look?.[TAKEN_BY[part]], [first, second] = (older ? GROWN_AS[TAKEN_BY[part]]?.[older] : kind[part])?.split(' ') ?? [], way = look?.[part] ?? first, material = look?.[`${part}Of`] ?? second ?? 'scale', sorted = sort && SORTED.includes(material) ? sort : material;
        if (part === 'ears') { if (Object.hasOwn(EARS, way ?? '')) own.ears = way; } else if (way) own[part] = Object.hasOwn(GROWTHS[part], way) && Object.hasOwn(MATERIALS, material) ? [way, sorted] : null;
    }
    return own;
}
