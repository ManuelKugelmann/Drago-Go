// How a dragon that is no longer a child differs from its painting: a smaller head on a longer neck, longer legs, larger wings and horns.
// head: share it is smaller; neck, legs: px of the painting they are longer (the dragon is about 780 high); wings: share they are larger;
// slim: how much slimmer it is, as less food would make it;
// spots: as in dragonShapes.js. The change begins at one growth and is complete at the other; before that it looks as it always did.
export const JUVENILE = {
    from: 0.32, to: 0.85,
    head: 0.11, neck: 62, legs: 62, wings: 0.3, slim: 0.25,
    spots: [
        { at: 'horn', reach: 0.12, grow: 0.22, move: [-0.012, -0.025] },
        { at: 'snout', reach: 0.15, move: [0.02, 0.003] },
    ],
};

/** Up to this growth it still has something of a hatchling. */
export const HATCHLING = 0.42;
/** How one that has just hatched differs from its painting: no egg for a head. The skull over its eyes is lower, narrower and shorter at the back, its snout already one. until: the growth at which nothing of that is left, painted: so much of it a painting takes without looking pulled about; a form takes all of it. */
export const FIRST_SKULL = {
    until: 0.3, painted: 0.36,
    spots: [
        { at: 'eye', off: [-0.07, -0.12], reach: 0.14, grow: -0.16, move: [0.012, 0.038] },
        { at: 'horn', off: [-0.03, 0.13], reach: 0.15, grow: -0.2, move: [0.046, -0.004] },
        { at: 'snout', reach: 0.13, move: [0.016, 0.002] },
    ],
};
