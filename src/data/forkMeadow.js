// The meadow whose way two others leave, for "Wörter sortieren" (public/art/sort/), as shares of the picture. Written by scripts/build-fork.py.
// start: where the dragon's feet stand, ends: the feet of the three signs from left to right, the middle one furthest away, walks: how the dragon
// goes from the start to each of them, from bend to bend of the way; it stops at the last place, a little before the sign.
export const FORK_MEADOW = {
    upright: { art: 'sort/meadow', wide: 768, high: 1344, start: [0.55, 0.868], ends: [[0.17, 0.652], [0.565, 0.547], [0.8, 0.745]],
        walks: [[[0.47, 0.725], [0.3, 0.668]], [[0.42, 0.695], [0.36, 0.64], [0.52, 0.595]], [[0.68, 0.775]]] },
    across: { art: 'sort/meadow-wide', wide: 1600, high: 1050, start: [0.705, 0.905], ends: [[0.405, 0.76], [0.75, 0.562], [0.905, 0.668]],
        walks: [[[0.61, 0.825], [0.495, 0.787]], [[0.715, 0.745], [0.64, 0.655], [0.69, 0.595]], [[0.745, 0.79], [0.82, 0.7]]] },
};
