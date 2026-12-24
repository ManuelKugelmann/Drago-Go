// Other muzzles than the painted one (dragon.look.snout), as if the dragon had something of an animal; its face stays its own. Two lists of spots as in
// dragonShapes.js: reach, grow (below 0: smaller), move [right, down], off: so far beside the place they belong to.
// side: about the tip of the snout as it is seen from the side, lengths are shares of a cell of the sheet.
// ahead: about the middle of the muzzle of a face that looks at the child, lengths are shares of the way from eye to eye.
export const SNOUTS = {
    fox: {
        side: [{ reach: 0.1, move: [0.055, 0.018] }, { off: [0.045, 0.02], reach: 0.07, grow: -0.4 }],
        ahead: [{ off: [0, 0.1], reach: 0.33, grow: -0.36 }, { off: [0, 0.6], reach: 0.36, move: [0, 0.09] }],
    },
    lizard: {
        side: [{ reach: 0.115, move: [0.05, 0.012] }, { off: [0, -0.045], reach: 0.07, move: [0, 0.032] }],
        ahead: [{ off: [-0.32, 0.26], reach: 0.28, move: [-0.1, 0] }, { off: [0.32, 0.26], reach: 0.28, move: [0.1, 0] }, { reach: 0.26, move: [0, 0.06] }],
    },
    badger: {
        side: [{ reach: 0.09, grow: 0.32 }, { off: [-0.03, -0.045], reach: 0.07, move: [0, -0.012] }],
        ahead: [{ off: [0, 0.1], reach: 0.33, grow: 0.36 }],
    },
    hooked: {
        side: [{ off: [-0.03, -0.04], reach: 0.075, move: [0.02, -0.012] }, { off: [0.03, 0.015], reach: 0.075, move: [0.024, 0.036] }, { off: [0.06, 0.06], reach: 0.05, grow: -0.12 }],
        ahead: [{ off: [0, 0.05], reach: 0.3, move: [0, 0.13] }, { off: [0, 0.1], reach: 0.32, grow: -0.16 }],
    },
    gecko: {
        side: [{ reach: 0.115, move: [-0.032, 0] }, { off: [0.01, -0.02], reach: 0.07, move: [0.005, -0.028] }],
        ahead: [{ reach: 0.27, move: [0, -0.07] }, { off: [0, 0.25], reach: 0.33, grow: 0.2 }],
    },
    ram: {
        side: [{ reach: 0.105, move: [0.028, 0.024] }, { off: [-0.035, -0.04], reach: 0.06, move: [0.012, -0.028] }],
        ahead: [{ off: [0, -0.05], reach: 0.27, grow: 0.34 }, { off: [0, 0.3], reach: 0.34, move: [0, 0.06] }],
    },
};

/** Their far eye lies so near to the snout that these would squeeze it to a slit. */
export const SNOUTS_UNFIT = Object.fromEntries(['pilzhuetchen', 'kieselkopf', 'funkenfloh', 'plitschling'].map((species) => [species, ['fox', 'lizard']]));
