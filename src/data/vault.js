// The hollow world lies under a vault of rock. A meeting there takes place in the same paintings as one outside, and where they show the sky the
// vault stands (encounter/vault.js; pictures: scripts/build-vault.py): far away, in the mist, with a wide opening the light comes in through.
//   sky           whose sky it is: encounter/sky-<sky>.webp, and sky-<sky>-wide.webp, say how much of each spot is sky
//   down          how far down the painting that reaches, share of its height; low: in the wide one, where that is not the same
//   upright, wide  which part of the vault is seen in the two paintings, from and to, shares of its width: never quite the same one
//   tint          its colour takes on this one, where the ground throws light of its own up to it
// What is not named here shows no sky: the wood, the pond under its waterfall, the ice cave. The land above the clouds is nothing but sky, nobody is met there on the map.
export const VAULT = {
    meadow: { sky: 'meadow', down: 520 / 1344, upright: [0.27, 0.57], wide: [0, 1] },
    'meadow-peaks': { sky: 'meadow-peaks', down: 376 / 1344, wide: [0, 1] },
    'meadow-trees': { sky: 'meadow-trees', down: 392 / 1344, wide: [0, 1] },
    'meadow-valley': { sky: 'meadow-valley', down: 552 / 1344, wide: [0, 1] }, // one painting for every window
    field: { sky: 'meadow', down: 520 / 1344, upright: [0.4, 0.7], wide: [0.14, 1] },
    river: { sky: 'meadow', down: 520 / 1344, upright: [0.33, 0.63], wide: [0, 0.86] },
    town: { sky: 'town', down: 400 / 1344, upright: [0.55, 0.85], wide: [0, 1] },
    mountain: { sky: 'mountain', down: 640 / 1344, low: 720 / 1344, upright: [0.35, 0.65], wide: [0.16, 1] },
    fire: { sky: 'fire', down: 700 / 1344, upright: [0.4, 0.7], wide: [0, 1], tint: '#c4714a' },
    desert: { sky: 'desert', down: 680 / 1344, upright: [0.45, 0.75], wide: [0, 1], tint: '#fff0d8' },
};

/** The sky of data/scenes.js, there: the shade of its stone and the mist above the ground. */
export const VAULT_SKY = ['#58716e', '#acc8b4'];
