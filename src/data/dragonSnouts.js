// Other muzzles than the painted one (dragon.look.snout), as if the dragon had something of an animal; its face stays its own. Two lists of spots as in
// dragonShapes.js: reach, grow (below 0: smaller), move [right, down], off: so far beside the place they belong to.
// side: about the tip of the snout as it is seen from the side, lengths are shares of a cell of the sheet.
// ahead: about the middle of the muzzle of a face that looks at the child, lengths are shares of the way from eye to eye.
export const SNOUTS = {
    fox: {
        side: [{ reach: 0.15, move: [0.05, 0.016] }, { off: [0.045, 0.02], reach: 0.08, grow: -0.2 }],
        ahead: [{ off: [0, 0.1], reach: 0.36, grow: -0.2 }, { off: [0, 0.6], reach: 0.38, move: [0, 0.07] }],
    },
    lizard: {
        side: [{ reach: 0.15, move: [0.045, 0.01] }, { off: [0, -0.045], reach: 0.08, move: [0, 0.014] }],
        ahead: [{ off: [-0.32, 0.26], reach: 0.3, move: [-0.07, 0] }, { off: [0.32, 0.26], reach: 0.3, move: [0.07, 0] }, { reach: 0.3, move: [0, 0.045] }],
    },
    badger: {
        side: [{ reach: 0.1, grow: 0.24 }, { off: [-0.03, -0.045], reach: 0.08, move: [0, -0.01] }],
        ahead: [{ off: [0, 0.1], reach: 0.36, grow: 0.24 }],
    },
    hooked: {
        side: [{ off: [-0.03, -0.04], reach: 0.09, move: [0.014, -0.01] }, { off: [0.03, 0.015], reach: 0.1, move: [0.02, 0.026] }, { off: [0.06, 0.06], reach: 0.06, grow: -0.08 }],
        ahead: [{ off: [0, 0.05], reach: 0.34, move: [0, 0.09] }, { off: [0, 0.1], reach: 0.34, grow: -0.12 }],
    },
    gecko: {
        side: [{ reach: 0.13, move: [-0.028, 0] }, { off: [0.01, -0.02], reach: 0.08, move: [0.004, -0.016] }],
        ahead: [{ reach: 0.3, move: [0, -0.055] }, { off: [0, 0.25], reach: 0.33, grow: 0.2 }],
    },
    ram: {
        side: [{ reach: 0.13, move: [0.027, 0.02] }, { off: [-0.035, -0.04], reach: 0.075, move: [0.008, -0.015] }],
        ahead: [{ off: [0, -0.05], reach: 0.32, grow: 0.22 }, { off: [0, 0.3], reach: 0.34, move: [0, 0.06] }],
    },
};

/** Their far eye lies so near to the snout that these would squeeze it to a slit. */
export const SNOUTS_UNFIT = Object.fromEntries(['pilzhuetchen', 'kieselkopf', 'funkenfloh', 'plitschling'].map((species) => [species, ['fox', 'lizard']]));
