// What lies in the opening of a cavern until it is cleared (public/art/base/heap-<name>.webp, scripts/cut-heaps.py); the others are shut by bare rock (heap.webp).
export const HEAPS = {
    'cave-fire': 'fire', 'cave-desert': 'desert', 'cave-water': 'water', 'cave-forest': 'forest', 'cave-ice': 'ice', 'cave-mountain': 'mountain', sea: 'water',
    gate: 'forest', station: 'mountain', world: 'forest',
};
// Where the near stones lie: how far the ground goes on before the sill, in shares of the painting's height (LEDGE where nothing is said); from, to: shares of its width, where an opening has a second hole beside it.
export const LEDGES = {
    'cave-ice': { out: -0.006, from: 0.255, to: 0.43 }, gate: { out: 0.007 }, sea: { out: 0.012, from: 0.252 }, nook: { out: 0.01 }, play: { out: 0.015 }, nest: { out: 0.015 }, 'cave-water': { out: 0.02, from: 0.68, to: 0.87 }, pantry: { out: 0.02 }, 'cave-forest': { out: 0.024 },
    'cave-mountain': { out: 0.001 }, nest2: { out: 0.002 }, nest3: { out: 0.002 }, 'cave-fire': { out: 0.026, from: 0.1, to: 0.34 }, 'cave-desert': { out: 0.018, from: 0.64, to: 0.79 },
};
export const LEDGE = 0.012;
// The stones that stay at the feet of the arch when the way is free: [the group (data/heapStones.js), where its middle is, a share of the painting's width, and how wide it is].
export const FEET = {
    'cave-mountain': [['left', 0.712, 0.046], ['right', 0.932, 0.046]], 'cave-desert': [['left', 0.66, 0.045], ['right', 0.79, 0.055]], 'cave-fire': [['right', 0.318, 0.05]], 'cave-ice': [['right', 0.43, 0.05]],
    'cave-forest': [['left', 0.285, 0.045]],
};
