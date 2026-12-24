// The small things that move in the levels of the adventure, by the theme of the level (adventure/look.js): at the most three for a theme.
// kind, every, takes, tint, seed: as in ambient.js. Its place is in the world of the level instead of in a painting:
// at: [[x, z], ...] in shares of the level, 0..1 across and 0 (front edge) .. 1 (back edge); or on: 'water' and count: over so many tiles of that kind.
// high: tiles above the ground where it begins. way: [across, up] in tiles. size: in tiles.
const GLINT = { kind: 'glint', on: 'water', count: 6, high: 0.05, every: 2.7, takes: 1.5, size: 0.8 };
const LEAF = { kind: 'leaf', high: 2.6, every: 10.8, takes: 7.8, size: 0.34 };
const FLAKE = { kind: 'flake', high: 3, way: [0.5, -2.9], every: 7.2, takes: 6.9, size: 0.16 };

export const AMBIENT_LEVELS = {
    forest: [
        { ...LEAF, at: [[0.2, 0.3], [0.55, 0.5], [0.75, 0.25], [0.4, 0.8]], way: [1.2, -2.5], tint: '#a3a85a' },
        GLINT,
        { kind: 'firefly', at: [[0.15, 0.5], [0.8, 0.6], [0.45, 0.2]], high: 0.8, way: [0.8, 0.4], every: 7.2, takes: 6, size: 0.42 },
    ],
    island: [
        GLINT,
        { ...LEAF, at: [[0.35, 0.45], [0.65, 0.6]], way: [1.4, -2.5], every: 13.2, size: 0.3, tint: '#8fae4a' },
    ],
    snow: [
        { ...FLAKE, at: [[0.2, 0.3], [0.5, 0.55], [0.8, 0.35], [0.35, 0.8]] },
        { ...FLAKE, at: [[0.35, 0.2], [0.65, 0.7], [0.1, 0.6], [0.7, 0.15]], way: [-0.4, -2.9], every: 8.4, takes: 8.1, size: 0.12, seed: 3 },
        { ...GLINT, count: 4 },
    ],
    desert: [
        { kind: 'dust', at: [[0.25, 0.3], [0.6, 0.55], [0.7, 0.2]], high: 0.4, way: [1.6, 0.2], every: 7.8, takes: 6.6, size: 1.6, tint: '#ffe2b0' },
        GLINT,
    ],
    cave: [
        { kind: 'drop', on: 'water', count: 4, high: 2.4, way: [0, -2.35], every: 5.4, takes: 3.6, size: 0.6 },
        { kind: 'dust', at: [[0.3, 0.4], [0.65, 0.6], [0.5, 0.2]], high: 1, way: [0.5, 0.5], every: 7.2, takes: 6, size: 1.5, tint: '#cfc4ee' },
    ],
};
