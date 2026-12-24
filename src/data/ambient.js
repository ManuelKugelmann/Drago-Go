// The small things that move in a painted background, by the painting (public/art/<name>.webp) they belong to: at the most three for a picture.
// kind: what it is and how it moves (ambient/kinds.js draws it, ambient/timing.js says where it is).
// at: places in shares of the painting's width and height, the real ones in it (a painted lantern, a painted star); one of them is taken each time.
// way: how far it goes from there. every: seconds from one time to the next. takes: how long one is to be seen. size: share of the painting's width.
const LAMP = { kind: 'lamp', size: 0.3 };
const STAR = { kind: 'star', every: 4.2, takes: 1.8, size: 0.065 };
const FLY = { kind: 'firefly', every: 7.2, takes: 6, size: 0.075, way: [0.09, -0.05] };
const LEAF = { kind: 'leaf', every: 11.4, takes: 7.8, size: 0.062 };
const DUST = { kind: 'dust', every: 6.6, takes: 6, size: 0.3, way: [0.04, -0.03] };
const GLINT = { kind: 'glint', every: 2.7, takes: 1.5, size: 0.13 };

export const AMBIENT = {
    'game-articles': [
        { ...STAR, at: [[0.77, 0.29], [0.2, 0.22], [0.46, 0.17], [0.63, 0.33]] },
        { ...LEAF, at: [[0.22, 0.1], [0.8, 0.12]], way: [0.1, 0.72], tint: '#7f9a4f' },
        { ...FLY, at: [[0.2, 0.86], [0.76, 0.84], [0.5, 0.8]] },
    ],
    'game-bridge': [
        { ...STAR, at: [[0.78, 0.13], [0.42, 0.24], [0.6, 0.31], [0.36, 0.4], [0.66, 0.37]] },
        { ...GLINT, at: [[0.47, 0.9], [0.62, 0.95], [0.54, 0.86], [0.42, 0.95]] },
    ],
    'game-clock': [
        { ...LAMP, at: [[0.02, 0.72]] },
        { ...LAMP, at: [[0.98, 0.72]], seed: 5 },
        { ...STAR, at: [[0.41, 0.17], [0.72, 0.22], [0.3, 0.27], [0.3, 0.41]] },
    ],
    'game-compare': [
        { ...LAMP, at: [[0.96, 0.63]] },
        { ...LAMP, at: [[0.075, 0.525]], seed: 5 },
        { ...STAR, at: [[0.56, 0.24], [0.25, 0.03], [0.72, 0.16], [0.44, 0.35]] },
    ],
    'game-lovers': [
        { ...LAMP, at: [[0.06, 0.505]] },
        { ...LAMP, at: [[0.955, 0.505]], seed: 5 },
        { ...LEAF, at: [[0.24, 0.42], [0.8, 0.4]], way: [-0.08, 0.5], tint: '#7d9a55' },
    ],
    'game-pairs': [
        { ...LAMP, at: [[0.92, 0.33]] },
        { ...LAMP, at: [[0.06, 0.56]], seed: 5 },
        { ...DUST, at: [[0.8, 0.27], [0.2, 0.5], [0.5, 0.92]], tint: '#ffd9a0' },
    ],
    'game-path': [
        { ...FLY, at: [[0.94, 0.35], [0.06, 0.55], [0.9, 0.7], [0.4, 0.88]] },
        { ...FLY, at: [[0.12, 0.3], [0.7, 0.86], [0.93, 0.52], [0.08, 0.78]], every: 8.4, seed: 3 },
    ],
    'game-pyramid': [
        { ...LAMP, at: [[0.505, 0.885]] },
        { ...STAR, at: [[0.8, 0.135], [0.45, 0.155], [0.7, 0.27], [0.32, 0.26], [0.5, 0.37]] },
    ],
    'game-sentence': [
        { ...LAMP, at: [[0.05, 0.56]], size: 0.24 },
        { ...STAR, at: [[0.56, 0.29], [0.3, 0.12], [0.45, 0.22], [0.7, 0.05]] },
    ],
    'world-nests': [
        { ...DUST, at: [[0.4, 0.3], [0.3, 0.2], [0.5, 0.42]], tint: '#fff6cf' },
        { ...LEAF, at: [[0.35, 0.1], [0.62, 0.16]], way: [0.12, 0.62], tint: '#8a9c4e' },
    ],
    'encounter-ice': [
        { ...STAR, at: [[0.53, 0.36], [0.76, 0.16], [0.88, 0.27], [0.2, 0.83]] },
        { kind: 'flake', at: [[0.42, 0.27], [0.56, 0.25], [0.68, 0.3]], way: [0.05, 0.32], every: 5.4, takes: 4.8, size: 0.03 },
        { kind: 'flake', at: [[0.48, 0.26], [0.62, 0.28], [0.38, 0.33]], way: [-0.04, 0.3], every: 6.6, takes: 6, size: 0.022, seed: 3 },
    ],
    'encounter-water': [
        { ...GLINT, at: [[0.6, 0.66], [0.83, 0.58], [0.35, 0.61], [0.45, 0.86], [0.2, 0.93]] },
        { ...LEAF, at: [[0.86, 0.05], [0.12, 0.27]], way: [-0.07, 0.56], tint: '#b9b85a' },
    ],
    'encounter-desert': [
        { kind: 'bird', at: [[-0.08, 0.2], [-0.08, 0.13]], way: [1.16, -0.07], every: 27, takes: 13.5, size: 0.09, tint: '#6d5a52' },
        { ...DUST, at: [[0.3, 0.55], [0.7, 0.5], [0.5, 0.62]], way: [0.12, -0.01], tint: '#ffe2b0' },
    ],
    'ground-temple': [
        { ...LEAF, at: [[0.3, 0.12], [0.62, 0.08], [0.1, 0.4]], way: [0.16, 0.16], tint: '#a8754a', size: 0.066 },
    ],
};
