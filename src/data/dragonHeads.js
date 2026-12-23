// Where something can grow out of a dragon's head. The only thing measured by hand is the line of the skull in each painting: from the brow over the crown to the nape, or from right to left
// where the dragon is seen from the front or from behind; px of the cell (448 a side; 320 for the turned views). A species without a line here keeps the head it was painted with.
export const SKULLS = {
    frostling: {
        stand: [[344, 115], [327, 102], [307, 97], [285, 97], [266, 102], [250, 112], [238, 125], [232, 142], [230, 160]],
        sit: [[339, 191], [327, 178], [307, 170], [285, 169], [265, 174], [248, 185], [237, 198], [231, 215], [230, 231]],
        hungry: [[363, 181], [353, 170], [335, 161], [317, 158], [297, 160], [279, 167], [266, 177], [259, 189], [256, 203]],
        sleep: [[406, 314], [393, 298], [374, 288], [353, 284], [334, 286], [315, 292], [302, 304], [294, 319], [291, 335]],
        front: [[201, 86], [197, 72], [189, 63], [177, 58], [161, 57], [147, 59], [136, 64], [127, 73], [123, 82], [121, 90]],
        halfBack: [[178, 109], [181, 93], [181, 84], [179, 75], [174, 67], [165, 62], [153, 60], [140, 61], [131, 67], [125, 75], [122, 86]],
        back: [[191, 86], [189, 75], [184, 67], [173, 61], [161, 60], [148, 61], [139, 67], [133, 75], [131, 85]],
    },
};

/**
 * What can grow there instead of the horns a dragon was painted with (dragon.look.horns). pair, one: horns in the sockets near and far, and brow: { grain: ringed | faceted | grooved (heads/horn.js),
 * long, wide, bend, blunt, barrel, skinned, tines, ahead: what is different from the front and from behind, out: so much nearer to the line }; shield, cap, fringe: true. full: as large and as strongly coloured as it says, on the young too.
 */
export const GROWN = {
    big: { full: true, pair: { grain: 'ringed', long: 0.8, wide: 0.44, bend: 6, turn: 20, blunt: 0.25, barrel: 1, skinned: 0.07, ahead: { long: 0.62, wide: 0.38, turn: 26, bend: -58, out: 0.05 } } },
    slate: { pair: { grain: 'faceted', long: 0.47, wide: 0.27, bend: -10 } },
    comb: { one: { grain: 'grooved', long: 0.36, wide: 0.2, bend: 14 }, fringe: true },
    crown: { pair: { grain: 'ringed', long: 0.42, wide: 0.22, bend: 34 }, one: { grain: 'ringed', long: 0.27, wide: 0.17, bend: 16 }, cap: true },
    shield: { pair: { grain: 'grooved', long: 0.36, wide: 0.2, bend: 24 }, shield: true },
    antlers: { pair: { grain: 'grooved', long: 0.62, wide: 0.15, bend: 44, tines: [{ t: 0.2, turn: -62, long: 0.36, wide: 0.72, bend: -34 }, { t: 0.5, turn: -58, long: 0.42, wide: 0.66, bend: -30 }] } },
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
