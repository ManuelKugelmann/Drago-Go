// What the skin of each painted dragon is like close by (src/dragons/painted/rig/hide.js). kind: which picture of heights (hides.png: red, green, blue, alpha),
// size: how often that lies on a dragon from its feet to its horns, deep: how clearly it is seen, 0..1; on a light body less does.
const SCALES = { kind: 'scales', size: 3.4, deep: 0.55 }, STONE = { kind: 'stone', size: 2.9, deep: 0.38 }, FOLDS = { kind: 'folds', size: 2.9, deep: 0.38 }, BARK = { kind: 'bark', size: 2.8, deep: 0.4 };

/** false: all painted dragons are smooth again. */
export const SHOWN = true;

export const KINDS = ['scales', 'stone', 'bark', 'folds'];

export const HIDES = {
    glutnase: SCALES, flackerschweif: { ...SCALES, deep: 0.45 }, sonnenschuppe: { ...SCALES, deep: 0.25 }, farnfluegel: SCALES, wellenwusel: SCALES, seerosenschweif: SCALES,
    felsenpurzel: STONE, kieselkopf: { ...STONE, deep: 0.19 }, gipfelgucker: FOLDS, kohlebauch: FOLDS, duenenhuepfer: FOLDS, sandschnauz: FOLDS, echohorn: FOLDS, kaktuskralle: FOLDS,
    moosruecken: { ...BARK, deep: 0.5 }, blattwedel: { ...BARK, deep: 0.26 }, // the veins of a leaf
};

/** Fur, or smooth as a frog: these stay as they are painted. */
export const SMOOTH = ['schneeflitz', 'funkenfloh', 'frostling', 'glitzerfirn', 'zapfenzahn', 'plitschling', 'perlenauge', 'pilzhuetchen'];
