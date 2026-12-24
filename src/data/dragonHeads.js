/**
 * What can grow there instead of the horns a dragon was painted with (dragon.look.horns). pair, one: horns in the sockets near and far, and brow: { grain: ringed | faceted | grooved (heads/horn.js),
 * long, wide, bend, blunt, barrel, skinned, tines, ahead: what is different from the front and from behind, out: so much nearer to the line }; shield, cap, fringe: true. base: the head a kind starts from, not one of the sets that come up by chance. own: a kind has it always, no other gets it. full: as large and as strongly coloured as it says, on the young too.
 */
export const GROWN = {
    buds: { base: true, pair: { grain: 'grooved', long: 0.17, wide: 0.17, bend: 6, blunt: 0.4, skinned: 0.12 } },
    big: { full: true, pair: { grain: 'ringed', long: 0.92, wide: 0.33, bend: -48, turn: 40, blunt: 0.1, barrel: 0.4, skinned: 0.07, ahead: { long: 0.74, wide: 0.32, turn: 26, bend: -70, out: 0.05 } } },
    slate: { pair: { grain: 'faceted', long: 0.47, wide: 0.27, bend: -10 } },
    comb: { one: { grain: 'grooved', long: 0.36, wide: 0.2, bend: 14 }, fringe: true },
    crown: { pair: { grain: 'ringed', long: 0.42, wide: 0.22, bend: 34 }, one: { grain: 'ringed', long: 0.27, wide: 0.17, bend: 16 }, cap: true },
    shield: { pair: { grain: 'grooved', long: 0.36, wide: 0.2, bend: 24 }, shield: true },
    antlers: { pair: { grain: 'grooved', long: 0.62, wide: 0.15, bend: 44, tines: [{ t: 0.2, turn: -62, long: 0.36, wide: 0.72, bend: -34 }, { t: 0.5, turn: -58, long: 0.42, wide: 0.66, bend: -30 }] } },
    // animal: like those of an animal; wild dragons get them by a chance of their own (care/wild.js), so that the others stay with the dragons that have them
    ram: { animal: true, pair: { grain: 'ringed', long: 1, wide: 0.36, bend: 215, turn: 22, blunt: 0.2, skinned: 0.07, ahead: { long: 0.86, wide: 0.32, bend: 205, turn: 40, out: 0.07 } } },
    ibex: { animal: true, pair: { grain: 'ringed', long: 1.05, wide: 0.3, bend: 82, turn: -6, skinned: 0.07, ahead: { long: 0.85, wide: 0.28, bend: 60, turn: 4 } } },
    antelope: { animal: true, pair: { grain: 'ringed', long: 1.05, wide: 0.17, bend: 22, turn: 8, skinned: 0.09, ahead: { long: 0.95, wide: 0.17, bend: -18, turn: 14 } } },
    bull: { animal: true, pair: { grain: 'grooved', long: 0.72, wide: 0.24, bend: -95, turn: 46, skinned: 0.1, ahead: { long: 0.72, wide: 0.24, bend: -100, turn: 52 } } },
    // only for the kinds made of an element: branching like lightning, curved like a sickle, crystals in a row, a frill
    storm: { own: true, pair: { grain: 'faceted', long: 0.56, wide: 0.17, bend: -30, tines: [{ t: 0.3, turn: -58, long: 0.44, wide: 0.8, bend: 44 }, { t: 0.58, turn: 52, long: 0.42, wide: 0.8, bend: -40 }] } },
    moon: { own: true, pair: { grain: 'grooved', long: 0.74, wide: 0.24, bend: 118, turn: -44, barrel: 1, ahead: { bend: -112, turn: 48 } } },
    stars: { own: true, pair: { grain: 'faceted', long: 0.36, wide: 0.2, bend: 0 }, one: { grain: 'faceted', long: 0.52, wide: 0.24, bend: 0 } },
    rainbow: { own: true, one: { grain: 'ringed', long: 0.26, wide: 0.16, bend: 18 }, shield: true },
};

/** Heads with a mane, moss, leaves, a sun, stones, a flower or a ridge of their own on them, and those whose back has its own colour: for these parts they have no sockets. What would grow there is left out, the rest of it grows. */
export const MISSING = {
    duenenhuepfer: ['shield', 'fringe'],
    farnfluegel: ['fringe'],
    felsenpurzel: ['fringe'],
    flackerschweif: ['shield'],
    frostling: ['fringe'],
    funkenfloh: ['shield', 'cap', 'fringe'],
    gipfelgucker: ['one', 'shield', 'cap', 'fringe'],
    glutnase: ['shield', 'fringe'],
    kaktuskralle: ['pair', 'one', 'shield', 'cap', 'fringe'],
    kieselkopf: ['pair', 'one', 'shield', 'cap', 'fringe'],
    moosruecken: ['shield', 'cap', 'fringe'],
    plitschling: ['fringe'],
    sandschnauz: ['fringe'],
    schneeflitz: ['fringe'],
    seerosenschweif: ['cap', 'fringe'],
    sonnenschuppe: ['shield', 'cap', 'fringe'],
    wellenwusel: ['fringe'],
    zapfenzahn: ['fringe'],
};

// The sockets, in terms of that line, so they fit every head. along: 0..1 on the line, deep: how far inside it, turn: degrees against the way straight out (more leans back, or to the left), size: share,
// side: which way a horn bends (-1 the other way), behind: its root is hidden behind the head. All lengths are shares of the line's chord (from its first to its last point).
export const SOCKETS = {
    side: {
        near: { along: 0.65, deep: 0.075, turn: -4, size: 1, side: 1 },
        far: { along: 0.2, deep: 0.05, turn: 40, size: 0.86, side: 1, behind: true },
        brow: { along: 0.13, deep: 0.07, turn: -4, size: 0.8, side: 1 },
        shield: { from: 0.34, to: 1, deep: 0.04, long: 0.36, lean: 10, behind: true },
        cap: { from: 0.12, to: 0.74, deep: 0.2 },
        fringe: { from: 0.24, to: 0.98, long: 0.26, lean: 24, behind: true },
    },
    quarter: { // the head that looks at the child half from the side
        near: { along: 0.67, deep: 0.085, turn: 4, size: 1, side: 1 },
        far: { along: 0.17, deep: 0.03, turn: 26, size: 0.88, side: 1, behind: true },
        brow: { along: 0.36, deep: 0.09, turn: 4, size: 0.8, side: 1 },
        shield: { from: 0.1, to: 1, deep: 0.04, long: 0.36, lean: 8, behind: true },
        cap: { from: 0.14, to: 0.8, deep: 0.18 },
        fringe: { from: 0.4, to: 0.98, long: 0.24, lean: 20, behind: true },
    },
    front: {
        near: { along: 0.735, deep: 0.09, turn: -14, size: 1, side: 1 },
        far: { along: 0.265, deep: 0.09, turn: 14, size: 1, side: -1 },
        brow: { along: 0.5, deep: 0.12, turn: 0, size: 0.8, side: 1 },
        shield: { from: 0, to: 1, deep: 0.05, long: 0.4, lean: 0, behind: true },
        cap: { from: 0.2, to: 0.8, deep: 0.16 },
        fringe: { from: 0.42, to: 0.58, long: 0.24, lean: 0, behind: true },
    },
    halfBack: {
        near: { along: 0.74, deep: 0.17, turn: -14, size: 1.1, side: 1 },
        far: { along: 0.4, deep: 0.13, turn: 10, size: 1.05, side: -1 },
        brow: { along: 0.66, deep: 0.02, turn: 0, size: 0.6, side: 1, behind: true },
        shield: { from: 0.27, to: 1, deep: 0.36, long: 0.66, lean: 0 },
        cap: { from: 0.3, to: 0.97, deep: 0.36 },
        fringe: { at: 0.55, down: 1.06, long: 0.3, lean: -8 },
    },
    back: {
        near: { along: 0.75, deep: 0.15, turn: -18, size: 1.1, side: 1 },
        far: { along: 0.25, deep: 0.15, turn: 18, size: 1.1, side: -1 },
        brow: { along: 0.5, deep: 0.02, turn: 0, size: 0.6, side: 1, behind: true },
        shield: { from: 0, to: 1, deep: 0.36, long: 0.7, lean: 0 },
        cap: { from: 0.06, to: 0.94, deep: 0.36 },
        fringe: { at: 0.5, down: 1.16, long: 0.3, lean: 0 },
    },
};
