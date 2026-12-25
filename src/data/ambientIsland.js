// The small things that move over the adventure's island, by the time of the day; lines as in data/ambient.js, places in shares of its painting.
const GLINT = { kind: 'glint', every: 2.7, takes: 1.5, size: 0.017 };
const SEA = { ...GLINT, at: [[0.1, 0.45], [0.86, 0.87], [0.34, 0.965], [0.78, 0.735], [0.12, 0.3], [0.6, 0.965], [0.93, 0.79], [0.88, 0.3], [0.08, 0.7], [0.75, 0.9]] };
const SNOW = { kind: 'flake', at: [[0.85, 0.34], [0.89, 0.33], [0.925, 0.37], [0.95, 0.4]], way: [0.008, 0.12], every: 4.2, takes: 3.9, size: 0.0034 };
const CRYSTAL = { kind: 'star', at: [[0.583, 0.53], [0.624, 0.525], [0.598, 0.475]], every: 4.2, takes: 1.8, size: 0.016 };
const LEAF = { kind: 'leaf', at: [[0.27, 0.56], [0.46, 0.42], [0.37, 0.77], [0.63, 0.59]], way: [0.018, 0.075], every: 7.2, takes: 5.7, size: 0.009, tint: '#8fae52' };
const FLY = { kind: 'firefly', at: [[0.15, 0.83], [0.26, 0.8], [0.36, 0.78], [0.53, 0.6], [0.6, 0.76], [0.45, 0.58]], way: [0.018, -0.03], every: 5.4, takes: 4.8, size: 0.017 };
const WARM = { kind: 'lamp', at: [[0.3655, 0.58]], size: 0.075 }; // the light in the warm cave
const FAR = { away: 1500 }; // in the sky

export const AMBIENT_ISLAND = {
    day: [SEA, SNOW, CRYSTAL, LEAF],
    dusk: [SEA, SNOW, CRYSTAL, WARM, FLY],
    night: [
        SNOW, CRYSTAL, WARM, FLY, { ...FLY, seed: 3, every: 6.3 },
        { kind: 'star', at: [[0.42, 0.05], [0.56, 0.035], [0.61, 0.09], [0.38, 0.12], [0.47, 0.03], [0.3, 0.06], [0.72, 0.05]], every: 4.2, takes: 1.8, size: 0.02, ...FAR },
    ],
};
