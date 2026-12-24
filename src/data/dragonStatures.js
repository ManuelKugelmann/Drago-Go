// How a dragon is built beside others of its kind (dragon.look.stature, src/dragons/painted/body.js). It comes on top of its age, its food
// and its nature. neck, legs: px of the painting they are longer (the dragon is about 780 high); belly, head: share they are wider or larger;
// size: how large the whole dragon is; pace: how much time it takes for a step;
// spots: as in dragonShapes.js.
/** Shapes (dragonShapes.js) that are a build of their own: such a dragon has no stature besides. */
export const BUILDS = ['sturdy', 'slender'];

export const STATURES = {
    long: {
        neck: 46, legs: -30, belly: -0.24, head: -0.045, size: 0.96, pace: 1.04,
        spots: [{ at: 'haunch', reach: 0.24, move: [-0.045, 0] }, { at: 'eye', reach: 0.34, move: [0.04, 0.01] }],
    },
    stocky: { neck: -30, legs: -36, belly: 0.36, head: 0.025, size: 0.97, pace: 1.1 },
    tall: { neck: 14, legs: 84, belly: 0, head: -0.013, size: 1, pace: 1.1 },
    swan: { neck: 185, legs: 6, belly: -0.1, head: -0.065, size: 1.04, pace: 1.08 }, // a long neck, in a light curve
    small: { neck: -8, legs: -12, belly: -0.12, head: 0.077, size: 0.84, pace: 0.82 },
};
