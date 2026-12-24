// The small things that move in the dragon garden, by the time of the day; lines as in data/ambient.js, places in shares of the whole garden
// (SCENE in data/garden.js). Only those the child has before its eyes come up, so there are places all along it.
const along = (from, heights) => heights.map((y, i) => [from + i * 0.1, y]);
const LEAF = { kind: 'leaf', every: 9, takes: 7.8, size: 0.0145, way: [0.03, 0.5] };
const FLY = { kind: 'firefly', every: 7.2, takes: 6, size: 0.03, way: [0.025, -0.05] };
const DUST = { kind: 'dust', every: 6.6, takes: 6, size: 0.1, way: [0.02, -0.04] };

export const AMBIENT_GARDEN = {
    day: [
        { ...LEAF, at: along(0.04, [0.2, 0.26, 0.18, 0.24, 0.2, 0.27, 0.19, 0.25, 0.2, 0.24]), tint: '#8fae52' },
        { ...DUST, at: along(0.08, [0.7, 0.62, 0.78, 0.66, 0.74, 0.6, 0.72, 0.8, 0.64]), tint: '#fff2b0' },
    ],
    dusk: [
        { ...LEAF, at: along(0.04, [0.2, 0.26, 0.18, 0.24, 0.2, 0.27, 0.19, 0.25, 0.2, 0.24]), tint: '#a08a48' },
        { ...FLY, at: along(0.05, [0.6, 0.74, 0.66, 0.82, 0.62, 0.76, 0.68, 0.8, 0.64, 0.72]) },
    ],
    night: [
        { ...FLY, at: along(0.05, [0.6, 0.74, 0.66, 0.82, 0.62, 0.76, 0.68, 0.8, 0.64, 0.72]) },
        { ...FLY, at: along(0.09, [0.84, 0.58, 0.78, 0.7, 0.86, 0.6, 0.75, 0.66, 0.8]), every: 8.4, seed: 3 },
    ],
};
