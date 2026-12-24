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
