// How the forms of each kind are built (src/dragons/form/born.js), so that no two kinds stand side by side alike: on four legs or on two, how its neck goes into its skull
// (dragonNecks.js), slim, tall or small (dragonStatures.js), its wings (dragonWingTypes.js). What is left out is as it is painted.
export const KIND_BUILDS = {
    frostling: {},
    schneeflitz: { neck: 'raptor', wingType: 'feathers' },
    zapfenzahn: { gait: 'four', stature: 'stocky' },
    glitzerfirn: { stature: 'swan', wingType: 'shards' },
    sandschnauz: { gait: 'four', stature: 'long', wingType: 'rose' },
    duenenhuepfer: { stature: 'tall', neck: 'raptor', wingType: 'dragonfly' },
    sonnenschuppe: { stature: 'swan', wingType: 'butterfly' },
    kaktuskralle: { stature: 'stocky', wingType: 'stubs' },
    moosruecken: { gait: 'four', stature: 'stocky' },
    blattwedel: { stature: 'tall', wingType: 'leaves' },
    pilzhuetchen: { stature: 'small', wingType: 'butterfly' },
    farnfluegel: { neck: 'snake' },
    plitschling: { gait: 'four', stature: 'long', wingType: 'dragonfly' },
    wellenwusel: { gait: 'four', wingType: 'fins' },
    perlenauge: { neck: 'snake', wingType: 'fins' },
    seerosenschweif: { stature: 'swan' },
    glutnase: { neck: 'raptor', wingType: 'fingers' },
    funkenfloh: { stature: 'small', wingType: 'dragonfly' },
    kohlebauch: { gait: 'four', stature: 'stocky', wingType: 'fingers' },
    flackerschweif: { gait: 'four', stature: 'long' },
    kieselkopf: { gait: 'four', stature: 'small', wingType: 'stubs' },
    gipfelgucker: { gait: 'four', stature: 'tall', wingType: 'feathers' },
    felsenpurzel: { gait: 'four', stature: 'stocky', wingType: 'crystal' },
    echohorn: { neck: 'mammal', wingType: 'fingers' },
    skystorm: { neck: 'raptor', wingType: 'feathers' },
    skymoon: { stature: 'swan', wingType: 'butterfly' },
    skystars: { stature: 'small', wingType: 'dragonfly' },
    skyrainbow: { stature: 'long', wingType: 'feathers' },
};
/**
 * At birth. shown: whether any is born otherwise than painted; typical: so many of a hundred are built like their kind, the others are built by chance:
 * four: so many of a hundred go on four legs, neck: so many have a neck of another kind.
 */
export const BORN = {
    shown: true, typical: 45,
    four: { others: 35, felsenpurzel: 60, kieselkopf: 60, kohlebauch: 60, moosruecken: 60, zapfenzahn: 60, sandschnauz: 60, gipfelgucker: 60, kaktuskralle: 20, duenenhuepfer: 20 },
    neck: 60,
};
/** The kinds that may be born with these wings; all others keep the painted ones. */
export const OTHER_WINGS = {
    butterfly: ['blattwedel', 'pilzhuetchen', 'seerosenschweif', 'sonnenschuppe', 'skymoon', 'farnfluegel', 'perlenauge', 'skyrainbow'],
    dragonfly: ['plitschling', 'duenenhuepfer', 'glitzerfirn', 'funkenfloh', 'skystars', 'perlenauge', 'sonnenschuppe'],
    feathers: ['schneeflitz', 'gipfelgucker', 'echohorn', 'glitzerfirn', 'sonnenschuppe', 'frostling', 'skystorm', 'skyrainbow', 'skymoon', 'skystars', 'duenenhuepfer'],
    fingers: ['glutnase', 'kohlebauch', 'flackerschweif', 'felsenpurzel', 'sandschnauz', 'zapfenzahn', 'echohorn', 'kaktuskralle', 'kieselkopf', 'frostling', 'moosruecken', 'gipfelgucker', 'skystorm'],
    fins: ['wellenwusel', 'perlenauge', 'plitschling', 'seerosenschweif'],
    leaves: ['blattwedel', 'moosruecken'],
    fronds: ['farnfluegel'],
    crystal: ['felsenpurzel', 'kieselkopf', 'gipfelgucker'],
    shards: ['glitzerfirn', 'schneeflitz'],
    rose: ['sandschnauz', 'duenenhuepfer'],
    stubs: ['kaktuskralle', 'kieselkopf', 'moosruecken', 'zapfenzahn'],
};
/** Wings that grow like its leaves or crystals are made of those it has, by their sort (dragonGrowths.js). */
export const WINGS_OF_SORT = { oak: 'oak', willow: 'willow', ginkgo: 'ginkgo', maple: 'leaves', tongue: 'fronds', shard: 'shards', rose: 'rose', quartz: 'crystal', spar: 'crystal' };
/** species -> the names for look.wingType a dragon of this kind may be born with, none where it keeps its own. */
export const wingTypesOf = (species) => Object.keys(OTHER_WINGS).filter((name) => OTHER_WINGS[name].includes(species));
