// Other muzzles than the painted one (dragon.look.snout), as if the dragon had something of an animal; its face stays its own. Two lists of spots as in
// dragonShapes.js: reach, grow (below 0: smaller), move [right, down], off: so far beside the place they belong to.
// side: about the tip of the snout as it is seen from the side, lengths are shares of a cell of the sheet.
// ahead: about the middle of the muzzle of a face that looks at the child, lengths are shares of the way from eye to eye.
// form: of a dragon as a 3D form (src/dragons/form/muzzle.js), all beside the snout of its kind, lengths are shares of its muzzle from the eyes to the tip. long: longer by so much; top, low, wide: how high it is over
// and under its lips and how broad, [in the middle, at the tip]; lift: its tip goes up (below 0: down); bumps: [where, how high, how far round it, broader by] on its bridge, 1 is the tip; hook: so far its upper lip hangs over the
// jaw, which ends so much farther `back`; chin: so far it draws back under the nose, lips and all; beak: from there on it is horn. One with a beak is always shown as its form: no painting has one.
export const SNOUTS = {
    fox: {
        side: [{ reach: 0.15, move: [0.05, 0.016] }, { off: [0.045, 0.02], reach: 0.08, grow: -0.2 }],
        ahead: [{ off: [0, 0.1], reach: 0.36, grow: -0.2 }, { off: [0, 0.6], reach: 0.38, move: [0, 0.07] }],
        form: { long: 0.42, top: [0.84, 0.72], low: [0.8, 0.62], wide: [0.72, 0.58], bumps: [[0.95, 0.05, 0.1, 0.15]] },
    },
    lizard: {
        side: [{ reach: 0.15, move: [0.045, 0.01] }, { off: [0, -0.045], reach: 0.08, move: [0, 0.014] }],
        ahead: [{ off: [-0.32, 0.26], reach: 0.3, move: [-0.07, 0] }, { off: [0.32, 0.26], reach: 0.3, move: [0.07, 0] }, { reach: 0.3, move: [0, 0.045] }],
        form: { long: 0.32, top: [0.74, 0.66], low: [0.85, 0.8], wide: [1.02, 1.16] },
    },
    badger: {
        side: [{ reach: 0.1, grow: 0.24 }, { off: [-0.03, -0.045], reach: 0.08, move: [0, -0.01] }],
        ahead: [{ off: [0, 0.1], reach: 0.36, grow: 0.24 }],
        form: { long: 0.02, top: [1.12, 1.12], low: [1.12, 1.1], wide: [1.16, 1.2], bumps: [[0.95, 0.09, 0.13, 0.2]] },
    },
    hooked: {
        side: [{ off: [-0.03, -0.04], reach: 0.09, move: [0.014, -0.01] }, { off: [0.03, 0.015], reach: 0.1, move: [0.02, 0.026] }, { off: [0.06, 0.06], reach: 0.06, grow: -0.08 }],
        ahead: [{ off: [0, 0.05], reach: 0.34, move: [0, 0.09] }, { off: [0, 0.1], reach: 0.34, grow: -0.12 }],
        form: { long: 0.12, top: [1.02, 0.86], wide: [0.92, 0.78], bumps: [[0.5, 0.11, 0.28]], hook: 0.09, back: 0.05 },
    },
    gecko: {
        side: [{ reach: 0.13, move: [-0.028, 0] }, { off: [0.01, -0.02], reach: 0.08, move: [0.004, -0.016] }],
        ahead: [{ reach: 0.3, move: [0, -0.055] }, { off: [0, 0.25], reach: 0.33, grow: 0.2 }],
        form: { long: -0.24, top: [0.98, 0.86], low: [1, 0.92], wide: [1.18, 1.34] },
    },
    ram: {
        side: [{ reach: 0.13, move: [0.027, 0.02] }, { off: [-0.035, -0.04], reach: 0.075, move: [0.008, -0.015] }],
        ahead: [{ off: [0, -0.05], reach: 0.32, grow: 0.22 }, { off: [0, 0.3], reach: 0.34, move: [0, 0.06] }],
        form: { long: 0.18, top: [1.08, 0.94], low: [0.95, 0.9], wide: [0.94, 0.88], lift: -0.1, bumps: [[0.42, 0.2, 0.26]] },
    },
    crocodile: {
        side: [{ reach: 0.15, move: [0.052, 0.012] }, { off: [0, -0.045], reach: 0.07, move: [0, 0.012] }],
        ahead: [{ off: [-0.32, 0.3], reach: 0.3, move: [-0.08, 0.03] }, { off: [0.32, 0.3], reach: 0.3, move: [0.08, 0.03] }, { reach: 0.3, move: [0, 0.05] }],
        form: { long: 0.6, top: [0.56, 0.62], low: [0.7, 0.72], wide: [0.8, 1.12], bumps: [[0.93, 0.11, 0.1, 0.1]] },
    },
    platypus: {
        side: [{ reach: 0.14, move: [0.04, 0.012] }, { off: [0.02, -0.03], reach: 0.08, grow: -0.2 }],
        ahead: [{ off: [-0.34, 0.3], reach: 0.32, move: [-0.1, 0] }, { off: [0.34, 0.3], reach: 0.32, move: [0.1, 0] }, { reach: 0.3, move: [0, 0.04] }],
        form: { long: 0.36, top: [0.6, 0.4], low: [0.66, 0.46], wide: [1.2, 1.75] },
    },
    seahorse: {
        side: [{ reach: 0.145, move: [0.046, 0.006] }, { off: [0.02, 0], reach: 0.08, grow: -0.24 }],
        ahead: [{ off: [0, 0.1], reach: 0.36, grow: -0.24 }, { off: [0, 0.4], reach: 0.32, move: [0, 0.04] }],
        form: { long: 0.5, top: [0.56, 0.62], low: [0.6, 0.62], wide: [0.6, 0.66], bumps: [[0.98, 0.07, 0.1, 0.25]] },
    },
    deer: {
        side: [{ reach: 0.13, move: [0.018, 0] }, { off: [0.01, 0], reach: 0.1, grow: -0.14 }],
        ahead: [{ off: [0, 0.15], reach: 0.36, grow: -0.2 }, { off: [0, 0.45], reach: 0.3, move: [0, 0.035] }],
        form: { long: 0.14, top: [0.84, 0.8], low: [0.78, 0.74], wide: [0.76, 0.74], bumps: [[0.4, -0.05, 0.25], [0.95, 0.05, 0.12, 0.12]] },
    },
    upturned: {
        side: [{ reach: 0.12, move: [0.006, -0.018] }, { off: [-0.05, -0.04], reach: 0.07, move: [0, 0.012] }],
        ahead: [{ off: [0, -0.05], reach: 0.34, move: [0, -0.07] }],
        form: { long: 0.04, top: [0.84, 0.8], low: [0.92, 0.82], wide: [0.92, 0.84], lift: 0.09, bumps: [[0.42, -0.1, 0.25], [0.98, 0.04, 0.12, 0.1]] },
    },
    tapir: {
        side: [{ off: [0.03, 0.01], reach: 0.1, move: [0.026, 0.028] }, { off: [-0.03, -0.03], reach: 0.07, move: [0.008, 0.004] }],
        ahead: [{ off: [0, 0.1], reach: 0.34, move: [0, 0.12] }],
        form: { long: 0.26, top: [0.98, 0.84], low: [0.88, 0.76], wide: [0.88, 0.74], lift: -0.16, bumps: [[0.55, 0.06, 0.25], [0.98, 0, 0.12, 0.35]], hook: 0.06, back: 0.12 },
    },
    falcon: {
        side: [{ off: [0.03, 0.015], reach: 0.1, move: [0.02, 0.026] }, { off: [0.06, 0.06], reach: 0.06, grow: -0.08 }],
        ahead: [{ off: [0, 0.05], reach: 0.34, move: [0, 0.09] }, { off: [0, 0.1], reach: 0.34, grow: -0.16 }],
        form: { long: 0.14, top: [1.04, 0.72], low: [0.86, 0.6], wide: [0.78, 0.46], lift: -0.06, bumps: [[0.62, 0.12, 0.26]], hook: 0.26, back: 0.18, beak: 0.36 },
    },
    tortoise: {
        side: [{ reach: 0.12, move: [-0.02, 0] }, { off: [0.03, 0.015], reach: 0.08, move: [0, 0.012] }],
        ahead: [{ off: [0, 0.05], reach: 0.34, move: [0, 0.05] }],
        form: { long: -0.1, top: [1, 0.86], low: [0.95, 0.8], wide: [1, 0.86], bumps: [[0.6, 0.05, 0.3]], hook: 0.13, back: 0.08, beak: 0.5 },
    },
};

/** The snout a kind has by itself, where that runs out narrow: seen from half ahead it would look like a bill. Blunt and a little broader at its nose instead, a hatchling's all of `form`, a grown one's
    so much of it (`grown`). kinds: times how much. The others have a broad one of their own. */
export const BLUNT = {
    form: { top: [1, 1.02], low: [1, 1.02], wide: [1.2, 1.42], bumps: [[0.95, 0.03, 0.13, 0.28]], chin: 0.36 }, grown: 0.75,
    kinds: {
        frostling: 1, schneeflitz: 1, glitzerfirn: 0.8, sandschnauz: 0.8, kaktuskralle: 0.8, duenenhuepfer: 1, blattwedel: 0.9, farnfluegel: 0.9, wellenwusel: 0.6, seerosenschweif: 1, perlenauge: 0.8, glutnase: 0.7,
        flackerschweif: 0.9, funkenfloh: 0.6, echohorn: 0.7, gipfelgucker: 1, moosruecken: 0.5,
    },
};

/** Whether its snout ends in a beak of horn. */
export const isBeaked = (look) => Boolean(Object.hasOwn(SNOUTS, look?.snout ?? '') && SNOUTS[look.snout].form.beak);

/** Their far eye lies so near to the snout that these would squeeze it to a slit. */
export const SNOUTS_UNFIT = Object.fromEntries(['pilzhuetchen', 'kieselkopf', 'funkenfloh', 'plitschling'].map((species) => [species, ['fox', 'lizard', 'crocodile', 'platypus']]));
