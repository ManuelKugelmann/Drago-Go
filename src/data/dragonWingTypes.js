// Other kinds of wings than the painted ones (dragon.look.wingType), for a dragon as a 3D form (src/dragons/form/wings.js).
// Places are [out along the wing, back], angles in degrees from straight out to straight back; 1 is the length of the painted wing.
// bends: it has a wrist and folds there in flight; the others beat stiff, as an insect's do.
// arm: [out, back, how thick] from the shoulder on. fans: skin between rays that begin at one place: rays [angle, long], sag: how far its edge is drawn in between two rays, bones: how thick the rays are, 0 for none, rim: from here on its edge has the colour of the horns, 1 for none.
// blades, over, short: rows of feathers, leaves or crystals: [out, back, angle, long, wide] each, flat: how thick against their width, of: which colour they have, pale: how much lighter, cut: how their outline goes (wings.js); many: so many of them on one sheet, painted there (shade.js), and the list says how they lie at some places; rows: in so many rows one over the other.
// grows: made of leaves, ferns or crystals: they have the colour of those that grow on it, if that is one of its own (dragon.look.sortTint).
// grain: what is drawn on them (shade.js); warm: so much of the hide's colour is in its skin or feathers.
// rest: folded, as it is held on foot: pose: [aside, round, back] radians, turn: where its middle ray points, tight: how much of the angles between the rays is left, long: of their length, size: of all of it, arm: where that lies then, from: where the fans and rows begin, over: how far each blade lies over the next (left out: hardly).
// claws: at its wrist, one of WING_CLAWS, if the dragon has none of its own there.
/** Claws at the wrist of a wing (dragon.look.wingClaws): each [angle to the arm, degrees, how long, how thick, shares of the wing's length], bend: degrees they curve back on their way. */
export const WING_CLAWS = {
    none: { list: [] },
    thumb: { list: [[-72, 0.13, 0.019]], bend: 58 }, // a bat hangs itself up by it
    fingers: { list: [[-88, 0.1, 0.015], [-58, 0.125, 0.016], [-28, 0.1, 0.014]], bend: 46 }, // the first birds had three
};
/** Where the wrist of the painted wing of a kind lies, read from its painting: ahead, up in the heights of its form. The sheet it is painted on reaches farther. */
export const WRISTS = {
    frostling: [0.028, 0.840], glutnase: [0.006, 0.825], farnfluegel: [0.095, 0.835], moosruecken: [-0.020, 0.740], blattwedel: [0.135, 0.790], pilzhuetchen: [-0.003, 0.745],
    zapfenzahn: [0.015, 0.775], schneeflitz: [0.033, 0.797], glitzerfirn: [0.024, 0.713], plitschling: [0.050, 0.646], wellenwusel: [0.024, 0.777], perlenauge: [0.006, 0.748],
    seerosenschweif: [0.050, 0.756], funkenfloh: [-0.003, 0.746], kohlebauch: [0.011, 0.727], flackerschweif: [0.020, 0.770], kieselkopf: [0.006, 0.753], gipfelgucker: [-0.042, 0.762],
    felsenpurzel: [0.011, 0.781], echohorn: [0.037, 0.809], sandschnauz: [-0.016, 0.741], duenenhuepfer: [0.059, 0.766], sonnenschuppe: [-0.047, 0.692], kaktuskralle: [-0.007, 0.646],
};
export const WING_TYPES = {
    fingers: { // as a bat has them, five long fingers and a deep edge
        bends: true, warm: 0.6, grain: 'skin',
        arm: [[0, 0, 0.034], [0.2, -0.1, 0.024], [0.44, -0.02, 0.018]],
        fans: [{ from: [0.44, -0.02], rays: [[2, 0.62], [24, 0.66], [48, 0.64], [74, 0.58], [104, 0.5]], sag: 0.24, bones: 0.011, rim: 1 }, { from: [0.02, 0.02], rays: [[-5, 0.42], [16, 0.5], [40, 0.5], [66, 0.4], [94, 0.28]], sag: 0.12, bones: 0, rim: 1 }],
        claws: 'thumb',
        rest: { pose: [0.3, 0.2, 0], turn: 104, tight: 0.36, long: 0.96, size: 0.96, arm: [[0, 0], [0.08, 0.16], [0.27, 0.0]], from: [[0.27, 0], [0.04, 0.05]] },
    },
    feathers: {
        bends: true, warm: 0.6, grain: 'feather',
        arm: [[0, 0, 0.042], [0.2, -0.09, 0.034], [0.46, -0.05, 0.028], [0.6, 0.02, 0.012]],
        blades: { of: 'wing', pale: 0.38, many: 21, list: [
            [0.57, 0, 0, 0.66, 0.04], [0.56, 0.01, 12, 0.68, 0.042], [0.53, 0.01, 25, 0.64, 0.044], [0.49, 0.01, 38, 0.57, 0.046], [0.43, 0, 51, 0.5, 0.048], [0.34, -0.02, 64, 0.41, 0.05], [0.25, -0.03, 76, 0.36, 0.05], [0.16, -0.03, 87, 0.32, 0.05], [0.07, 0, 98, 0.26, 0.046],
        ] },
        over: { of: 'hide', many: 19, rows: 2, list: [[0.52, -0.02, 14, 0.29, 0.046], [0.44, -0.04, 36, 0.26, 0.048], [0.33, -0.06, 57, 0.23, 0.05], [0.21, -0.06, 76, 0.2, 0.048], [0.08, -0.03, 95, 0.17, 0.046]] },
        short: { of: 'hide', many: 21, rows: 3, list: [[0.57, -0.03, 8, 0.19, 0.036], [0.45, -0.075, 26, 0.18, 0.036], [0.34, -0.1, 46, 0.17, 0.038], [0.22, -0.11, 64, 0.16, 0.04], [0.11, -0.085, 80, 0.16, 0.042], [0, -0.04, 92, 0.15, 0.044]] },
        rest: { pose: [0.26, 0.2, 0], turn: 107, tight: 0.24, long: 0.92, size: 0.94, arm: [[0, 0], [0.08, 0.14], [0.24, 0.02], [0.2, 0.12]], from: 0.42 },
    },
    butterfly: {
        warm: 0.5, grain: 'scales',
        arm: [[0, 0, 0.018], [0.16, 0, 0.01]],
        fans: [{ from: [0.02, 0], rays: [[-16, 0.55], [-6, 0.79], [4, 0.89], [15, 0.88], [27, 0.79], [39, 0.64], [50, 0.51]], sag: 0.015, bones: 0, rim: 0.82 }, { from: [0, 0.02], rays: [[46, 0.4], [58, 0.51], [71, 0.54], [84, 0.5], [98, 0.4], [112, 0.29]], sag: 0.03, bones: 0, rim: 0.78 }],
        rest: { pose: [0.12, 0.1, 0], turn: 52, tight: 0.92, long: 1, size: 0.76, arm: [[0, 0], [0.12, 0.08]], from: [[0.02, 0], [0, 0.02]] }, // both wings upright over the back
    },
    dragonfly: { // two pairs, long and narrow
        grain: 'net',
        blades: { of: 'wing', flat: 0.05, cut: 'round', pale: 0.62, list: [[0, 0, 6, 1.02, 0.085], [-0.02, 0.05, 38, 0.86, 0.095]] },
        rest: { pose: [0.5, 0.3, 0], turn: 84, tight: 0.55, long: 0.86, size: 0.9, from: 1 },
    },
    fins: {
        grain: 'skin',
        arm: [[0, 0, 0.026], [0.14, -0.02, 0.014]],
        fans: [{ from: [0.03, 0], rays: [[-6, 0.84], [8, 0.9], [22, 0.86], [37, 0.78], [53, 0.68], [70, 0.56], [88, 0.42]], sag: 0.1, bones: 0.007, rim: 0.86 }],
        rest: { pose: [0.34, 0.24, 0], turn: 92, tight: 0.42, long: 0.8, size: 0.92, arm: [[0, 0], [0.08, 0.08]], from: [[0.03, 0.02]] },
    },
    leaves: {
        grows: true,
        grain: 'leaf',
        arm: [[0, 0, 0.022], [0.16, -0.01, 0.014]],
        blades: { of: 'wing', flat: 0.07, cut: 'leaf', list: [[0.06, 0, 6, 0.86, 0.16], [0.04, 0.02, 46, 0.62, 0.13], [0, 0.03, 84, 0.42, 0.1]] },
        rest: { pose: [0.34, 0.26, 0], turn: 88, tight: 0.42, long: 0.84, size: 0.9, arm: [[0, 0], [0.08, 0.06]], from: 0.6 },
    },
    oak: {
        grows: true, grain: 'leaf',
        arm: [[0, 0, 0.022], [0.16, -0.01, 0.014]],
        blades: { of: 'wing', flat: 0.07, cut: 'lobed', list: [[0.08, 0, 4, 0.86, 0.17], [0.06, 0.02, 42, 0.68, 0.155], [0, 0.03, 80, 0.48, 0.125]] },
        rest: { pose: [0.34, 0.26, 0], turn: 88, tight: 0.42, long: 0.84, size: 0.9, arm: [[0, 0], [0.08, 0.06]], from: 0.6 },
    },
    willow: {
        grows: true, grain: 'leaf',
        arm: [[0, 0, 0.026], [0.2, -0.05, 0.018], [0.4, -0.03, 0.009]],
        blades: { of: 'wing', flat: 0.1, cut: 'slim', list: [[0.38, -0.03, 1, 0.62, 0.042], [0.35, -0.03, 16, 0.62, 0.044], [0.29, -0.04, 30, 0.6, 0.046], [0.23, -0.05, 44, 0.54, 0.046], [0.17, -0.04, 58, 0.47, 0.046], [0.1, -0.02, 73, 0.4, 0.044], [0.03, 0, 89, 0.33, 0.04]] },
        rest: { pose: [0.32, 0.24, 0], turn: 96, tight: 0.32, long: 0.9, size: 0.92, arm: [[0, 0], [0.08, 0.08], [0.2, 0.04]], from: 0.45 },
    },
    ginkgo: {
        grows: true, grain: 'skin',
        arm: [[0, 0, 0.022], [0.12, -0.01, 0.016]],
        fans: [{ from: [0.05, 0], rays: [[-15, 0.62], [-7, 0.8], [2, 0.85], [11, 0.84], [16, 0.58], [21, 0.83], [30, 0.78], [40, 0.66]], sag: 0, bones: 0, rim: 1 }, { from: [0, 0.03], rays: [[42, 0.42], [53, 0.55], [63, 0.57], [69, 0.4], [75, 0.55], [87, 0.49], [99, 0.34]], sag: 0, bones: 0, rim: 1 }],
        rest: { pose: [0.32, 0.24, 0], turn: 84, tight: 0.44, long: 0.84, size: 0.88, arm: [[0, 0], [0.07, 0.06]], from: [[0.05, 0.04], [0, 0.04]] },
    },
    fronds: { // of a hart's-tongue
        grows: true, grain: 'leaf',
        arm: [[0, 0, 0.024], [0.14, -0.01, 0.014]],
        blades: { of: 'wing', flat: 0.09, cut: 'wavy', list: [[0.07, -0.01, 0, 0.92, 0.078], [0.06, 0, 21, 0.88, 0.082], [0.04, 0.02, 43, 0.74, 0.08], [0.02, 0.03, 66, 0.58, 0.072], [0, 0.03, 90, 0.42, 0.062]] },
        rest: { pose: [0.34, 0.26, 0], turn: 90, tight: 0.36, long: 0.86, size: 0.9, arm: [[0, 0], [0.08, 0.06]], from: 0.6 },
    },
    shards: { // flat blades side by side
        grows: true, grain: 'crystal',
        arm: [[0, 0, 0.05], [0.1, 0.01, 0.045]],
        blades: { of: 'horns', flat: 0.2, cut: 'slant', list: [[0.03, -0.01, -6, 0.88, 0.07], [0.03, 0, 9, 0.98, 0.076], [0.02, 0.01, 25, 0.82, 0.072], [0.02, 0.02, 43, 0.66, 0.066], [0, 0.02, 62, 0.52, 0.06], [0, 0.03, 82, 0.4, 0.054]] },
        rest: { pose: [0.36, 0.28, 0], turn: 84, tight: 0.2, long: 0.86, size: 0.9, arm: [[0, 0], [0.06, 0.06]], from: 1, over: 0.011 },
    },
    rose: { // thin round plates, as of a desert rose
        grows: true, grain: 'crystal',
        arm: [[0, 0, 0.05], [0.1, 0.01, 0.045]],
        blades: { of: 'horns', flat: 0.1, cut: 'disc', list: [[0.05, 0, 0, 0.74, 0.15], [0.05, 0.01, 25, 0.7, 0.15], [0.03, 0.02, 50, 0.6, 0.14], [0, 0.03, 75, 0.48, 0.125], [0, 0.03, 99, 0.36, 0.1]] },
        rest: { pose: [0.36, 0.28, 0], turn: 84, tight: 0.24, long: 0.88, size: 0.9, arm: [[0, 0], [0.06, 0.06]], from: 1, over: 0.011 },
    },
    crystal: {
        grows: true,
        grain: 'crystal',
        arm: [[0, 0, 0.05], [0.1, 0.01, 0.045]],
        blades: { of: 'horns', flat: 0.42, cut: 'sharp', list: [[0.03, -0.01, -8, 0.96, 0.075], [0.03, 0, 13, 0.6, 0.064], [0.02, 0.01, 33, 0.8, 0.07], [0.02, 0.02, 55, 0.4, 0.056], [0, 0.02, 78, 0.54, 0.056]] },
        rest: { pose: [0.36, 0.28, 0], turn: 84, tight: 0.17, long: 0.86, size: 0.9, arm: [[0, 0], [0.06, 0.06]], from: 1, over: 0.011 },
    },
    stubs: { // wings to be: too small to fly with, it seems
        warm: 0.35, grain: 'skin',
        arm: [[0, 0, 0.03], [0.12, -0.06, 0.022], [0.24, -0.02, 0.015]],
        fans: [{ from: [0.24, -0.02], rays: [[-2, 0.24], [24, 0.31], [52, 0.33], [82, 0.3]], sag: 0.07, bones: 0.009, rim: 1 }, { from: [0.01, 0.02], rays: [[-12, 0.22], [18, 0.31], [48, 0.32], [86, 0.21]], sag: 0.05, bones: 0, rim: 1 }],
        rest: { pose: [0.42, 0.3, 0], turn: 82, tight: 0.6, long: 0.9, size: 0.95, arm: [[0, 0], [0.09, 0.0], [0.18, 0.03]], from: [[0.18, 0.03], [0.02, 0.03]] },
    },
};
