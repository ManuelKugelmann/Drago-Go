// Other shapes for the painted dragons (src/dragons/painted/shape.js): each a list of spots that differ from the painting.
// at: a spot every painting knows (data/dragonPoints.js); reach: how far around it the change goes; grow: share it is
// larger there (below 0: smaller); move: [right, down]. Lengths are shares of a cell of the sheet, the dragon is 0.8 high.
export const SHAPES = {
    sturdy: [
        { at: 'snout', reach: 0.15, move: [-0.028, 0.005] },
        { at: 'haunch', reach: 0.17, grow: 0.22 },
        { at: 'chin', reach: 0.14, grow: 0.12 },
        { at: 'horn', reach: 0.13, move: [0.012, 0.03] },
    ],
    slender: [
        { at: 'eye', reach: 0.3, move: [0.01, -0.05] },
        { at: 'haunch', reach: 0.17, grow: -0.16 },
        { at: 'chest', reach: 0.16, grow: -0.14 },
        { at: 'snout', reach: 0.15, move: [0.028, 0.005] },
    ],
    snouty: [
        { at: 'snout', reach: 0.2, move: [0.056, 0.012] },
        { at: 'eye', reach: 0.09, grow: -0.08 },
    ],
    bigEyed: [
        { at: 'eye', reach: 0.1, grow: 0.26 },
        { at: 'snout', reach: 0.15, move: [-0.024, 0] },
    ],
    longHorned: [{ at: 'horn', off: [-0.02, -0.05], reach: 0.12, move: [-0.024, -0.065] }],
    roundCheeked: [
        { at: 'chin', reach: 0.15, grow: 0.26 },
        { at: 'snout', reach: 0.12, move: [-0.018, 0] },
    ],
};

/** Seen from the side every dragon is so much slimmer at the hips than its painting; from behind painted/views.js does that. */
export const HIPS = { at: 'haunch', reach: 0.17, grow: -0.3 };

/** The painted eyes are those of a very small child: a little smaller, they look cleverer. */
export const EYES = { at: 'eye', reach: 0.075, grow: -0.14 };

/** These reach higher than the paintings: how much smaller such a dragon is drawn, so that its horns end inside its picture. */
export const DRAWN = { longHorned: 0.96, slender: 0.95 };
