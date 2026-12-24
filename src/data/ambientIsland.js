// The small things that move over the adventure's island, by the time of the day; lines as in data/ambient.js, places in shares of its wide painting.
const GLINT = { kind: 'glint', every: 2.7, takes: 1.5, size: 0.017 };
const SEA = { ...GLINT, at: [[0.37, 0.8], [0.645, 0.88], [0.4, 0.95], [0.655, 0.63], [0.345, 0.66], [0.56, 0.965], [0.27, 0.52], [0.73, 0.72], [0.16, 0.86], [0.83, 0.55]] };
const SNOW = { kind: 'flake', at: [[0.55, 0.25], [0.575, 0.27], [0.535, 0.22], [0.59, 0.24]], way: [0.008, 0.12], every: 4.2, takes: 3.9, size: 0.0034 };
const CRYSTAL = { kind: 'star', at: [[0.539, 0.52], [0.588, 0.515], [0.553, 0.46]], every: 4.2, takes: 1.8, size: 0.016 };
const LEAF = { kind: 'leaf', at: [[0.43, 0.6], [0.53, 0.76], [0.41, 0.82], [0.49, 0.71]], way: [0.018, 0.075], every: 7.2, takes: 5.7, size: 0.009, tint: '#8fae52' };
const FLY = { kind: 'firefly', at: [[0.44, 0.83], [0.52, 0.87], [0.47, 0.72], [0.53, 0.68], [0.43, 0.54], [0.5, 0.56]], way: [0.018, -0.03], every: 5.4, takes: 4.8, size: 0.017 };
const FAR = { away: 1500 }; // in the sky

export const AMBIENT_ISLAND = {
    day: [SEA, SNOW, CRYSTAL, LEAF],
    dusk: [SEA, SNOW, CRYSTAL, FLY],
    night: [
        SNOW, CRYSTAL, FLY, { ...FLY, seed: 3, every: 6.3 },
        { kind: 'star', at: [[0.42, 0.05], [0.56, 0.035], [0.61, 0.09], [0.38, 0.12], [0.47, 0.03], [0.3, 0.06], [0.72, 0.05]], every: 4.2, takes: 1.8, size: 0.02, ...FAR },
    ],
};
