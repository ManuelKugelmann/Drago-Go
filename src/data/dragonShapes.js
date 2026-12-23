// Other shapes for the painted dragons (src/dragons/painted/shape.js): each a list of spots that differ from the painting.
// at: a spot every painting knows (data/dragonPoints.js); reach: how far around it the change goes; grow: share it is
// larger there (below 0: smaller); move: [right, down]. Lengths are shares of a cell of the sheet, the dragon is 0.8 high.
export const SHAPES = {
    sturdy: [
        { at: 'snout', reach: 0.12, move: [-0.035, 0.005] },
        { at: 'haunch', reach: 0.17, grow: 0.22 },
        { at: 'chin', reach: 0.12, grow: 0.16 },
        { at: 'horn', reach: 0.11, move: [0.015, 0.045] },
    ],
    slender: [
        { at: 'eye', reach: 0.3, move: [0.01, -0.05] },
        { at: 'haunch', reach: 0.17, grow: -0.16 },
        { at: 'chest', reach: 0.16, grow: -0.14 },
        { at: 'snout', reach: 0.1, move: [0.03, 0.005] },
    ],
    snouty: [
        { at: 'snout', reach: 0.15, move: [0.06, 0.012] },
        { at: 'eye', reach: 0.09, grow: -0.08 },
    ],
    bigEyed: [
        { at: 'eye', reach: 0.085, grow: 0.46 },
        { at: 'snout', reach: 0.12, move: [-0.03, 0] },
    ],
    longHorned: [{ at: 'horn', reach: 0.12, move: [-0.03, -0.075] }],
    roundCheeked: [
        { at: 'chin', reach: 0.13, grow: 0.5 },
        { at: 'snout', reach: 0.09, move: [-0.02, 0] },
    ],
};

/** Seen from the side every dragon is so much slimmer at the hips than its painting; from behind painted/views.js does that. */
export const HIPS = { at: 'haunch', reach: 0.16, grow: -0.2 };

/** These reach higher than the paintings: how much smaller such a dragon is drawn, so that its horns end inside its picture. */
export const DRAWN = { longHorned: 0.96, slender: 0.95 };
