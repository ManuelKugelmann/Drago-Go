// Whole heads after animals (dragon.look.head): the muzzle, the skull behind it and where the eyes lie. Each is still a dragon: its skin, face, horns, ears and what grows on it stay its own.
// muzzle: as `form` in dragonSnouts.js. A dragon with a snout of its own (look.snout) has that one on the same skull.
// skull (src/dragons/form/cranium.js), all beside the skull of its kind: long: behind the eyes, high: over the eyes, wide: how broad, each [at the eyes, in the middle, at the back]; deep: under the eyes;
// cheeks: [how far they stand out, where: 0 at the eyes, 1 at the back, how large]; crest: [how high the ridge on the middle of its head is, where it is highest]: lengths are shares of the way from its eyes to the back of its head.
// seat, dome: of dragonEyeSeats.js
// much: so much of all that a dragon has of the animal, 0..1 (else MUCH); the rest is the head of its kind
export const HEAD_SHAPES = {
    monitor: {
        muzzle: { long: 0.4, top: [0.7, 0.62], low: [0.8, 0.72], wide: [0.88, 0.86], bumps: [[0.92, 0.05, 0.12, 0.14]] },
        skull: { long: 1.15, high: [0.78, 0.7, 0.7], wide: [0.92, 0.96, 0.98] }, seat: 'watchful', dome: 'raised',
    },
    gecko: {
        muzzle: { long: -0.36, top: [0.72, 0.6], low: [0.92, 0.8], wide: [1.2, 1.42] },
        skull: { high: [0.88, 0.66, 0.6], wide: [1.06, 1.12, 1], cheeks: [0.06, 0.5, 0.4], deep: 0.92 }, seat: 'grazer', dome: 'domed',
    },
    chameleon: {
        muzzle: { long: -0.02, top: [1, 0.78], low: [1.1, 1], wide: [0.84, 0.8], bumps: [[0.45, 0.08, 0.3]] },
        skull: { high: [1.05, 1.2, 1.35], wide: [0.88, 0.82, 0.74], deep: 1.1, crest: [0.55, 0.95] }, seat: 'grazer', dome: 'domed',
    },
    turtle: {
        muzzle: { long: -0.1, top: [1.2, 0.94], low: [0.9, 0.66], wide: [0.82, 0.5], bumps: [[0.55, 0.14, 0.3]], hook: 0.28, back: 0.16, beak: 0.42 },
        skull: { long: 1.05, high: [0.84, 0.86, 0.9], wide: [0.98, 1.02, 1], deep: 1.06 }, seat: 'watchful', dome: 'raised',
    },
    crocodile: {
        muzzle: { long: 0.6, top: [0.56, 0.6], low: [0.72, 0.72], wide: [0.84, 1.06], bumps: [[0.93, 0.1, 0.1, 0.12]] },
        skull: { long: 1.12, high: [0.72, 0.6, 0.6], wide: [0.96, 1.08, 1.14], cheeks: [0.06, 0.7, 0.4] }, seat: 'watchful', dome: 'domed',
    },
    viper: {
        muzzle: { long: 0.2, top: [0.74, 0.64], low: [0.78, 0.68], wide: [1, 0.96] },
        skull: { long: 1.14, high: [0.76, 0.62, 0.6], wide: [0.94, 1.12, 1.18], cheeks: [0.12, 0.8, 0.4] }, seat: 'keen', dome: 'flat',
    },
    iguana: {
        muzzle: { long: -0.16, top: [1.04, 0.94], low: [1.14, 1.04], wide: [0.96, 0.98], bumps: [[0.72, 0.14, 0.2]] },
        skull: { high: [0.88, 0.8, 0.8], wide: [0.98, 0.98, 0.94], deep: 1.12, cheeks: [0.07, 0.6, 0.35], crest: [0.16, 0.9] }, seat: 'grazer', dome: 'raised', much: 0.4,
    },
    newt: {
        muzzle: { long: -0.36, top: [0.66, 0.56], low: [0.84, 0.74], wide: [1.14, 1.36] },
        skull: { high: [0.9, 0.76, 0.66], wide: [1, 1.06, 0.98], deep: 0.94 }, seat: 'grazer', dome: 'domed', much: 0.4,
    },
    agama: {
        muzzle: { long: -0.36, top: [0.8, 0.72], low: [1, 0.94], wide: [1.1, 1.1], bumps: [[0.95, 0.03, 0.14, 0.1]] },
        skull: { high: [0.82, 0.66, 0.62], wide: [0.98, 1.16, 1.26], cheeks: [0.2, 0.85, 0.35], deep: 1.12 }, seat: 'watchful', dome: 'raised',
    },
    fox: {
        muzzle: { long: 0.4, top: [0.82, 0.78], low: [0.86, 0.82], wide: [0.8, 0.74], bumps: [[0.22, -0.08, 0.2], [0.96, 0.05, 0.1, 0.2]] },
        skull: { high: [1.06, 1.06, 0.92], wide: [1, 1.05, 0.92], cheeks: [0.1, 0.4, 0.4] }, seat: 'hunter', dome: 'flat',
    },
    badger: {
        muzzle: { long: 0.44, top: [0.84, 0.78], low: [0.86, 0.8], wide: [0.82, 0.84], bumps: [[0.95, 0.12, 0.12, 0.24]] },
        skull: { long: 1.16, high: [0.74, 0.66, 0.68], wide: [0.94, 1, 1] }, seat: 'keen', dome: 'flat',
    },
    deer: {
        muzzle: { long: 0.5, top: [1.06, 1.14], low: [1.06, 1.14], wide: [0.9, 1.04], bumps: [[0.45, 0.05, 0.3], [0.94, 0.06, 0.12, 0.2]] },
        skull: { long: 0.94, high: [1.04, 1, 0.9], wide: [1.02, 0.98, 0.9], deep: 1.02, cheeks: [0.06, 0.45, 0.4] }, seat: 'grazer', dome: 'flat',
    },
    ibex: {
        muzzle: { long: 0.4, top: [1.14, 0.96], low: [0.88, 0.84], wide: [0.8, 0.8], lift: -0.1, bumps: [[0.4, 0.26, 0.32]] },
        skull: { long: 0.92, high: [1.02, 0.98, 0.88], wide: [0.92, 0.86, 0.82] }, seat: 'grazer', dome: 'flat',
    },
    otter: {
        muzzle: { long: -0.4, top: [0.8, 0.82], low: [1, 0.94], wide: [1.14, 1.34], bumps: [[0.26, -0.08, 0.24], [0.95, 0.09, 0.17, 0.05]] },
        skull: { long: 1.08, high: [0.82, 0.74, 0.72], wide: [1.02, 1.08, 1.04], cheeks: [0.05, 0.4, 0.5] }, seat: 'keen', dome: 'flat',
    },
    seal: {
        muzzle: { long: -0.48, top: [0.66, 0.78], low: [0.92, 0.94], wide: [1.08, 1.4], bumps: [[0.35, -0.1, 0.28], [0.95, 0.08, 0.18, 0]] },
        skull: { high: [1.12, 1.16, 1.04], wide: [1, 1.05, 0.98] }, seat: 'hunter', dome: 'flat',
    },
    bat: {
        muzzle: { long: -0.5, top: [0.86, 0.92], low: [1, 0.96], wide: [0.98, 1.1], lift: 0.08, bumps: [[0.4, -0.08, 0.3], [0.95, 0.08, 0.24, 0.18]] },
        skull: { long: 0.84, high: [1.2, 1.26, 1.06], wide: [1, 0.98, 0.9] }, seat: 'hunter', dome: 'flat',
    },
    bear: {
        muzzle: { long: 0, top: [0.66, 0.78], low: [0.94, 0.94], wide: [0.8, 0.94], bumps: [[0.26, -0.2, 0.24], [0.95, 0.1, 0.16, 0.2]] },
        skull: { high: [1.14, 1.2, 1.1], wide: [1.04, 1.1, 1.06], deep: 1.12, cheeks: [0.1, 0.45, 0.5] }, seat: 'hunter', dome: 'flat',
    },
    lynx: {
        muzzle: { long: -0.5, top: [0.84, 0.88], low: [1.06, 1.1], wide: [1.02, 1.16], bumps: [[0.4, -0.1, 0.3], [0.95, 0.09, 0.18, 0.1]] },
        skull: { long: 0.86, high: [1.18, 1.22, 1.04], wide: [1.02, 1.08, 0.94], deep: 1.1, cheeks: [0.12, 0.35, 0.42] }, seat: 'hunter', dome: 'flat',
    },
    ermine: {
        muzzle: { long: -0.2, top: [0.72, 0.62], low: [0.76, 0.62], wide: [0.84, 0.72], bumps: [[0.95, 0.06, 0.12, 0.18]] },
        skull: { long: 1.34, high: [0.72, 0.62, 0.62], wide: [0.92, 0.9, 0.84], deep: 0.86 }, seat: 'keen', dome: 'flat',
    },
    hare: {
        muzzle: { long: -0.34, top: [1.2, 1.06], low: [1.02, 0.96], wide: [0.88, 0.98], bumps: [[0.42, 0.14, 0.4], [0.95, 0.03, 0.14, 0.14]] },
        skull: { long: 0.96, high: [1.2, 1.18, 0.96], wide: [0.9, 0.86, 0.8] }, seat: 'grazer', dome: 'flat',
    },
    bull: {
        muzzle: { long: 0.26, top: [1.02, 1.24], low: [1.04, 1.26], wide: [1.02, 1.42], bumps: [[0.94, 0.08, 0.14, 0.2]] },
        skull: { long: 0.9, high: [0.92, 0.86, 0.78], wide: [1.18, 1.04, 0.86], deep: 1.1 }, seat: 'watchful', dome: 'flat',
    },
    mouse: {
        muzzle: { long: 0.4, top: [0.74, 0.42], low: [0.74, 0.44], wide: [0.7, 0.42], lift: 0.02, bumps: [[0.97, 0.09, 0.07, 0.45]] },
        skull: { long: 0.92, high: [1.08, 1.1, 0.96], wide: [0.96, 1.02, 0.92] }, seat: 'watchful', dome: 'raised',
    },
    marmot: {
        muzzle: { long: -0.42, top: [1.16, 1.24], low: [1.12, 1.1], wide: [0.98, 1.04], bumps: [[0.93, 0.08, 0.16, 0.08]] },
        skull: { high: [0.84, 0.74, 0.74], wide: [0.98, 1.04, 0.98], cheeks: [0.1, 0.4, 0.5], deep: 1.12 }, seat: 'watchful', dome: 'flat',
    },
    hedgehog: {
        muzzle: { long: 0.66, top: [0.7, 0.44], low: [0.72, 0.46], wide: [0.66, 0.4], lift: 0.2, bumps: [[0.97, 0.12, 0.07, 0.4]] },
        skull: { high: [1, 1.02, 1], wide: [0.98, 1, 0.96] }, seat: 'keen', dome: 'flat',
    },
};

/** Owner, 29 Dec 2026, about the first sample: "mute their animal head shape" (iguana and newt), "Mute others a bit, too". */
export const MUCH = 0.7;

/** The other head a dragon of these kinds may be born with (owner, 29 Dec 2026: "The existing were also good. Mix.", for the first ten; 1 Jan 2027: the full variety); so many out of a hundred have it, all others the head of their kind. */
export const BORN_HEADS = {
    zapfenzahn: 'crocodile', sandschnauz: 'monitor', kieselkopf: 'turtle', kaktuskralle: 'iguana', plitschling: 'newt',
    flackerschweif: 'fox', glitzerfirn: 'deer', frostling: 'lynx', felsenpurzel: 'marmot', echohorn: 'bat',
    duenenhuepfer: 'gecko', farnfluegel: 'chameleon', seerosenschweif: 'viper', sonnenschuppe: 'agama', kohlebauch: 'badger', gipfelgucker: 'ibex', wellenwusel: 'otter', perlenauge: 'seal',
    moosruecken: 'bear', schneeflitz: 'ermine', blattwedel: 'hare', glutnase: 'bull', pilzhuetchen: 'mouse', funkenfloh: 'hedgehog',
};
export const OTHER_HEADED = 50;

/** -> the entry of HEAD_SHAPES a dragon with this look has, always with `much`, or null */
export const headShapeOf = (look) => (Object.hasOwn(HEAD_SHAPES, look?.head ?? '') ? { much: MUCH, ...HEAD_SHAPES[look.head] } : null);
