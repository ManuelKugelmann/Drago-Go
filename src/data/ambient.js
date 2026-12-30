// The small things that move in a painted background, by the painting (public/art/<name>.webp) they belong to: at the most three for a picture.
// kind: what it is and how it moves (ambient/kinds.js draws it, ambient/timing.js says where it is).
// at: places in shares of the painting's width and height, the real ones in it (a painted lantern, a painted star); one of them is taken each time.
// way: how far it goes from there. every: seconds from one time to the next. takes: how long one is to be seen. size: share of the painting's width.
// petal: it falls only while something blooms (encounter/backdrop.js).
// away: only for scenes in depth (ambient/deep.js): how far from the painter's eye, in units of that world; without it close before what is painted there.
// A lamp has a light round it (ambient/shine.js). hangs: and a cone of light downwards. burns: a fire, the same at every hour. outside: larger and softer in fog.
const LAMP = { kind: 'lamp', size: 0.3 };
const FIRE = { ...LAMP, burns: true };
const STAR = { kind: 'star', every: 4.2, takes: 1.8, size: 0.065 };
const FLY = { kind: 'firefly', every: 7.2, takes: 6, size: 0.075, way: [0.09, -0.05] };
const LEAF = { kind: 'leaf', every: 11.4, takes: 7.8, size: 0.062 };
const DUST = { kind: 'dust', every: 6.6, takes: 6, size: 0.3, way: [0.04, -0.03] };
const GLINT = { kind: 'glint', every: 2.7, takes: 1.5, size: 0.13 };
const BIRD = { kind: 'bird', every: 27, takes: 13.5, size: 0.08, way: [1.16, -0.05] };
const WIDE = 0.4; // a wide painting shows as much more of the place, so things take this share of it
const WIDER = 0.28; // and of those that were carried on to both sides (scripts/carry_on.py, carry_by_seam.py)

export const AMBIENT = {
    'game-bridge': [
        { ...LEAF, at: [[0.26, 0.2], [0.76, 0.24], [0.3, 0.48]], way: [0.1, 0.5], tint: '#7f9a4f' },
        { ...GLINT, at: [[0.47, 0.9], [0.62, 0.95], [0.54, 0.86], [0.42, 0.95]] },
    ],
    'game-clock': [
        { ...DUST, at: [[0.3, 0.7], [0.7, 0.64], [0.5, 0.82], [0.36, 0.3]], tint: '#fff2cf' },
        { ...LEAF, at: [[0.3, 0.18], [0.66, 0.2]], way: [0.12, 0.46], tint: '#8a9c4e' },
    ],
    'game-clock-wide': [
        { ...DUST, at: [[0.3, 0.76], [0.72, 0.7], [0.5, 0.84]], size: 0.3 * WIDE, tint: '#fff2cf' },
        { ...LEAF, at: [[0.2, 0.18], [0.72, 0.2]], way: [0.05, 0.46], size: 0.062 * WIDE, tint: '#8a9c4e' },
    ],
    'game-lovers': [
        { ...LEAF, at: [[0.24, 0.42], [0.8, 0.4]], way: [-0.08, 0.5], tint: '#7d9a55' },
        { ...DUST, at: [[0.3, 0.92], [0.68, 0.94], [0.5, 0.9]], tint: '#fff2b0' },
    ],
    'game-pairs': [
        { ...LAMP, at: [[0.936, 0.328]] },
        { ...LAMP, at: [[0.074, 0.365]], seed: 5 },
        { ...DUST, at: [[0.8, 0.27], [0.2, 0.5], [0.5, 0.92]], tint: '#ffd9a0' },
    ],
    'game-pairs-wide': [
        { ...LAMP, at: [[0.962, 0.153]] },
        { ...LAMP, at: [[0.044, 0.908]], seed: 5 },
        { ...DUST, at: [[0.9, 0.3], [0.12, 0.56], [0.5, 0.9]], tint: '#ffd9a0' },
    ],
    'game-path': [
        { ...GLINT, at: [[0.16, 0.44], [0.84, 0.36], [0.82, 0.56], [0.28, 0.7], [0.64, 0.68]] },
        { ...DUST, at: [[0.12, 0.3], [0.9, 0.7], [0.4, 0.92], [0.08, 0.6]], tint: '#fff2b0' },
    ],
    'game-path-wide': [
        { ...GLINT, at: [[0.14, 0.27], [0.55, 0.47], [0.83, 0.24], [0.38, 0.78], [0.62, 0.82]], size: GLINT.size * 768 / 1800 },
        { ...DUST, at: [[0.06, 0.16], [0.94, 0.56], [0.4, 0.94]], tint: '#fff2b0' },
    ],
    'game-ride': [ // snow that the wind takes off the firs
        { ...BIRD, at: [[-0.08, 0.27], [-0.08, 0.32]], tint: '#5b6b80' },
        { kind: 'flake', at: [[0.12, 0.4], [0.86, 0.42], [0.2, 0.5]], way: [0.04, 0.34], every: 6, takes: 5.7, size: 0.024 },
        { kind: 'flake', at: [[0.88, 0.5], [0.15, 0.54], [0.8, 0.46]], way: [-0.03, 0.3], every: 7.2, takes: 6.9, size: 0.017, seed: 3 },
    ],
    'game-tidy': [
        { ...LAMP, at: [[0.202, 0.268]], hangs: true },
        { ...DUST, at: [[0.34, 0.6], [0.62, 0.66], [0.5, 0.74]], tint: '#ffe2a8' },
    ],
    'game-tidy-wide': [
        { ...LAMP, at: [[0.388, 0.268]], hangs: true, size: LAMP.size * 768 / 2048 },
        { ...DUST, at: [[0.44, 0.6], [0.55, 0.52], [0.5, 0.74]], tint: '#ffe2a8' },
    ],
    'world-nests': [
        { ...DUST, at: [[0.4, 0.3], [0.3, 0.2], [0.5, 0.42]], tint: '#fff6cf' },
        { ...LEAF, at: [[0.35, 0.1], [0.62, 0.16]], way: [0.12, 0.62], tint: '#8a9c4e' },
    ],
    // the hill of the start screen
    start: [
        { ...LEAF, at: [[0.1, 0.5], [0.2, 0.44]], way: [0.5, 0.2], every: 13.2, takes: 10.8, size: 0.03, tint: '#b9b347', away: 24 },
        { ...DUST, at: [[0.3, 0.7], [0.78, 0.66], [0.55, 0.62]], way: [0.08, -0.05], tint: '#fff2b0', away: 7 },
        { ...GLINT, at: [[0.452, 0.478], [0.502, 0.496], [0.57, 0.535], [0.612, 0.548]], size: 0.04 },
    ],
    'start-dusk': [
        { ...FLY, at: [[0.16, 0.74], [0.84, 0.72], [0.3, 0.86]], away: 6 },
        { ...DUST, at: [[0.6, 0.62], [0.36, 0.66]], way: [0.08, -0.05], tint: '#ffd8a0', away: 7 },
        { ...LAMP, at: [[0.71, 0.451]], outside: true, size: 0.1 },
    ],
    'start-night': [
        { ...STAR, at: [[0.137, 0.038], [0.306, 0.075], [0.353, 0.164], [0.411, 0.234], [0.682, 0.12], [0.71, 0.225], [0.79, 0.14]] },
        { ...LAMP, at: [[0.703, 0.474]], outside: true, size: 0.16 },
        { ...FLY, at: [[0.16, 0.74], [0.84, 0.72], [0.3, 0.86], [0.12, 0.68]], away: 6 },
    ],
    // and in the other seasons (data/hills.js): snow that is blown off, blossoms, leaves; the same lamps and stars
    'start-winter': [
        { kind: 'flake', at: [[0.2, 0.42], [0.72, 0.4], [0.46, 0.46]], way: [0.12, 0.34], every: 8.4, takes: 8.1, size: 0.02, away: 7 },
        { kind: 'flake', at: [[0.34, 0.36], [0.6, 0.34], [0.86, 0.42]], way: [0.09, 0.26], every: 9.6, takes: 9, size: 0.012, away: 14, seed: 3 },
        { ...GLINT, at: [[0.3, 0.72], [0.7, 0.7], [0.42, 0.66], [0.62, 0.8]], size: 0.04, away: 6 },
    ],
    'start-winter-dusk': [
        { kind: 'flake', at: [[0.2, 0.42], [0.72, 0.4], [0.46, 0.46]], way: [0.12, 0.34], every: 8.4, takes: 8.1, size: 0.02, away: 7 },
        { ...LAMP, at: [[0.71, 0.451]], outside: true, size: 0.1 },
    ],
    'start-winter-night': [
        { ...STAR, at: [[0.137, 0.038], [0.306, 0.075], [0.353, 0.164], [0.411, 0.234], [0.682, 0.12], [0.71, 0.225], [0.79, 0.14]] },
        { ...LAMP, at: [[0.703, 0.474]], outside: true, size: 0.16 },
        { kind: 'flake', at: [[0.2, 0.42], [0.72, 0.4], [0.46, 0.46]], way: [0.12, 0.34], every: 8.4, takes: 8.1, size: 0.02, away: 7 },
    ],
    // the ways to the market (data/ways.js): brook and lake, what drifts over the meadow
    ways: [
        { ...GLINT, at: [[0.17, 0.77], [0.21, 0.83], [0.13, 0.93], [0.95, 0.655]], size: 0.05 },
        { ...DUST, at: [[0.34, 0.72], [0.64, 0.76], [0.3, 0.86]], way: [0.08, -0.05], tint: '#fff2b0', away: 7 },
        { ...LEAF, at: [[0.1, 0.55], [0.4, 0.56]], way: [0.36, 0.14], every: 9.6, takes: 7.8, size: 0.014, tint: '#dfe8c4', away: 14 },
    ],
    'ways-wide': [
        { ...GLINT, at: [[0.17, 0.72], [0.19, 0.86], [0.95, 0.47], [0.84, 0.74]], size: 0.05 },
        { ...DUST, at: [[0.36, 0.7], [0.66, 0.74], [0.5, 0.62]], way: [0.08, -0.05], tint: '#fff2b0', away: 7 },
        { ...LEAF, at: [[0.1, 0.5], [0.4, 0.48]], way: [0.36, 0.14], every: 9.6, takes: 7.8, size: 0.014, tint: '#dfe8c4', away: 14 },
    ],
    'start-spring': [
        { ...LEAF, at: [[0.27, 0.52], [0.82, 0.54]], way: [0.34, 0.16], every: 9.6, takes: 7.8, size: 0.016, tint: '#f7efe8', away: 14 },
        { ...DUST, at: [[0.3, 0.7], [0.78, 0.66], [0.55, 0.62]], way: [0.08, -0.05], tint: '#fff2b0', away: 7 },
        { ...GLINT, at: [[0.452, 0.478], [0.502, 0.496], [0.57, 0.535], [0.612, 0.548]], size: 0.04 },
    ],
    'start-spring-dusk': [
        { ...LEAF, at: [[0.27, 0.52], [0.82, 0.54]], way: [0.34, 0.16], every: 9.6, takes: 7.8, size: 0.016, tint: '#e6cfd2', away: 14 },
        { ...DUST, at: [[0.6, 0.62], [0.36, 0.66]], way: [0.08, -0.05], tint: '#ffd8a0', away: 7 },
        { ...LAMP, at: [[0.71, 0.451]], outside: true, size: 0.1 },
    ],
    'start-spring-night': [
        { ...STAR, at: [[0.137, 0.038], [0.306, 0.075], [0.353, 0.164], [0.411, 0.234], [0.682, 0.12], [0.71, 0.225], [0.79, 0.14]] },
        { ...LAMP, at: [[0.703, 0.474]], outside: true, size: 0.16 },
    ],
    'start-autumn': [
        { ...LEAF, at: [[0.1, 0.5], [0.2, 0.44], [0.9, 0.46]], way: [0.42, 0.26], every: 7.8, takes: 7.2, size: 0.03, tint: '#c08a3c', away: 10 },
        { ...LEAF, at: [[0.3, 0.5], [0.8, 0.52]], way: [0.36, 0.2], every: 9.9, takes: 8.4, size: 0.024, tint: '#9c4f33', away: 14, seed: 4 },
        { ...GLINT, at: [[0.452, 0.478], [0.502, 0.496], [0.57, 0.535], [0.612, 0.548]], size: 0.04 },
    ],
    'start-autumn-dusk': [
        { ...LEAF, at: [[0.1, 0.5], [0.2, 0.44], [0.9, 0.46]], way: [0.42, 0.26], every: 7.8, takes: 7.2, size: 0.03, tint: '#8f6a4c', away: 10 },
        { ...LAMP, at: [[0.71, 0.451]], outside: true, size: 0.1 },
    ],
    'start-autumn-night': [
        { ...STAR, at: [[0.137, 0.038], [0.306, 0.075], [0.353, 0.164], [0.411, 0.234], [0.682, 0.12], [0.71, 0.225], [0.79, 0.14]] },
        { ...LAMP, at: [[0.703, 0.474]], outside: true, size: 0.16 },
    ],
    // the main cavern of the home: sparks before the cavern of fire, the shaft of daylight, the two trees
    'deep/home': [
        { kind: 'spark', at: [[0.17, 0.85], [0.25, 0.86], [0.3, 0.85], [0.13, 0.84]], way: [0.015, -0.1], every: 3, takes: 2.7, size: 0.014, away: 1110 },
        { ...DUST, at: [[0.07, 0.12], [0.14, 0.2], [0.1, 0.24], [0.17, 0.27]], way: [0.03, 0.02], size: 0.09, away: 1180 },
        { ...LEAF, at: [[0.58, 0.31], [0.83, 0.1], [0.61, 0.33]], way: [0.02, 0.09], size: 0.011, tint: '#8a9a4c', away: 1120 },
    ],
    // the caverns of the home, from inside
    'cave-fire': [
        { ...FIRE, at: [[0.5, 0.42]], size: 0.5 },
        { kind: 'dust', at: [[0.47, 0.5], [0.4, 0.52], [0.52, 0.46]], way: [-0.05, -0.3], every: 5.4, takes: 4.8, size: 0.2, tint: '#ff9d3f' },
        { kind: 'spark', at: [[0.76, 0.8], [0.18, 0.78], [0.43, 0.52], [0.5, 0.5]], way: [0.04, -0.24], every: 4.2, takes: 3.6, size: 0.04, seed: 4 },
    ],
    'cave-ice': [
        { ...STAR, at: [[0.21, 0.78], [0.86, 0.8], [0.29, 0.47], [0.75, 0.48], [0.88, 0.2]] },
        { kind: 'flake', at: [[0.3, 0.12], [0.46, 0.16], [0.62, 0.14]], way: [0.06, 0.62], every: 8.4, takes: 8.1, size: 0.022, away: 6 },
        { kind: 'flake', at: [[0.4, 0.2], [0.54, 0.18], [0.24, 0.22]], way: [-0.05, 0.42], every: 9.6, takes: 9, size: 0.013, away: 12, seed: 3 },
    ],
    'cave-water': [
        { ...GLINT, at: [[0.47, 0.525], [0.42, 0.545], [0.55, 0.55], [0.5, 0.57]], size: 0.09 },
        { ...DUST, at: [[0.6, 0.47], [0.58, 0.5]], way: [-0.03, -0.06], size: 0.2, tint: '#eafcff' },
        { kind: 'drop', at: [[0.44, 0.17], [0.52, 0.19]], way: [0, 0.37], every: 5.4, takes: 3.6, size: 0.075, away: 22 },
    ],
    'cave-desert': [
        { ...DUST, at: [[0.38, 0.3], [0.52, 0.34], [0.45, 0.44]], way: [0.05, 0.07], tint: '#ffe9bf', away: 9 },
        { ...GLINT, at: [[0.48, 0.555], [0.54, 0.55], [0.44, 0.562]], size: 0.07 },
        { ...DUST, at: [[0.3, 0.88], [0.6, 0.92]], way: [0.16, -0.02], every: 8.4, takes: 6.6, tint: '#ffe2b0', seed: 6 },
    ],
    'cave-forest': [
        { ...FLY, at: [[0.4, 0.62], [0.55, 0.5], [0.3, 0.52]] },
        { ...FLY, at: [[0.62, 0.76], [0.44, 0.84], [0.7, 0.62]], every: 8.4, seed: 3 },
        { ...LEAF, at: [[0.4, 0.1], [0.62, 0.14]], way: [0.1, 0.66], tint: '#9aa653', away: 7 },
    ],
    'cave-mountain': [
        { ...STAR, at: [[0.92, 0.4], [0.06, 0.44], [0.16, 0.56], [0.84, 0.18], [0.95, 0.56], [0.68, 0.48]] },
        { ...DUST, at: [[0.36, 0.22], [0.42, 0.34], [0.5, 0.44]], way: [0.05, 0.06], tint: '#efe4ff', away: 10 },
    ],
    'deep/cave-mountain-wide-behind': [
        { ...STAR, at: [[0.335, 0.245], [0.664, 0.375], [0.638, 0.295], [0.687, 0.545], [0.371, 0.565], [0.337, 0.425]], size: STAR.size * WIDER },
        { ...DUST, at: [[0.45, 0.22], [0.47, 0.34], [0.5, 0.44]], way: [0.02, 0.06], tint: '#efe4ff', away: 10 },
    ],
    'cave-pantry': [
        { ...FIRE, at: [[0.505, 0.545]], size: 0.42 },
        { kind: 'spark', at: [[0.48, 0.54], [0.53, 0.545], [0.5, 0.53]], way: [0.015, -0.13], every: 3.6, takes: 3, size: 0.032 },
        { ...STAR, at: [[0.1, 0.46]], every: 5.4 },
    ],
    'deep/cave-pantry-wide-behind': [
        { ...FIRE, at: [[0.502, 0.556]], size: 0.42 * WIDER },
        { kind: 'spark', at: [[0.492, 0.55], [0.511, 0.555], [0.5, 0.54]], way: [0.006, -0.13], every: 3.6, takes: 3, size: 0.032 * WIDER },
        { ...STAR, at: [[0.349, 0.476]], every: 5.4, size: 0.065 * WIDER },
    ],
    'cave-play': [
        { ...STAR, at: [[0.52, 0.15], [0.47, 0.24], [0.55, 0.28], [0.5, 0.34]], size: 0.1 },
        { ...LAMP, at: [[0.167, 0.222], [0.871, 0.214]], hangs: true, size: 0.27 },
        { ...DUST, at: [[0.5, 0.5], [0.42, 0.58], [0.6, 0.62]], way: [0.03, -0.1], tint: '#ffeeb0', away: 9 },
    ],
    'deep/library-behind': [
        { ...LAMP, at: [[0.115, 0.485]], size: 0.42 },
        { ...FIRE, at: [[0.516, 0.68]], size: 0.42 },
        { ...DUST, at: [[0.26, 0.6], [0.34, 0.52], [0.2, 0.66]], tint: '#ffdf9e', away: 7 },
    ],
    // where a dragon is met; "-wide": the painting for wide windows (public/art/deep/<place>-wide-behind.webp)
    'encounter-forest': [
        { ...DUST, at: [[0.6, 0.42], [0.55, 0.3], [0.68, 0.5]], tint: '#fff0b8' },
        { ...LEAF, at: [[0.45, 0.1], [0.7, 0.14]], way: [0.1, 0.6], tint: '#a3a85a' },
    ],
    'encounter-forest-wide': [
        { ...DUST, at: [[0.535, 0.4], [0.5, 0.28], [0.556, 0.5]], way: [0.014, -0.03], size: 0.3 * WIDER, tint: '#fff0b8' },
        { ...LEAF, at: [[0.472, 0.1], [0.57, 0.16]], way: [0.035, 0.58], size: 0.062 * WIDER, tint: '#a3a85a' },
        { ...FLY, at: [[0.305, 0.68], [0.695, 0.7], [0.361, 0.78]], way: [0.028, -0.05], size: 0.075 * WIDER },
    ],
    'encounter-meadow': [
        { ...BIRD, at: [[-0.08, 0.2], [-0.08, 0.13]], tint: '#5d6a78' },
        { ...DUST, at: [[0.3, 0.68], [0.6, 0.62], [0.72, 0.7]], way: [0.08, -0.05], tint: '#fffbe0' },
    ],
    'encounter-meadow-wide': [
        { ...BIRD, at: [[-0.04, 0.33], [-0.04, 0.29]], way: [1.08, -0.03], every: 33, takes: 21, size: 0.08 * WIDER, tint: '#5d6a78' },
        { ...DUST, at: [[0.36, 0.7], [0.58, 0.66], [0.71, 0.72]], way: [0.03, -0.05], size: 0.3 * WIDER, tint: '#fffbe0' },
        { ...LEAF, at: [[0.4, 0.34], [0.62, 0.32]], way: [0.035, 0.2], size: 0.045 * WIDER, tint: '#8fae4a' },
    ],
    'encounter-field': [
        { ...BIRD, at: [[-0.08, 0.22], [-0.08, 0.15]], tint: '#5d6a78' },
        { ...DUST, at: [[0.2, 0.58], [0.76, 0.6], [0.5, 0.7]], way: [0.08, -0.05], tint: '#fff3c4' },
    ],
    'encounter-field-wide': [
        { ...BIRD, at: [[-0.04, 0.31], [-0.04, 0.27]], way: [1.08, -0.03], every: 33, takes: 21, size: 0.08 * WIDER, tint: '#5d6a78' },
        { ...DUST, at: [[0.36, 0.66], [0.58, 0.62], [0.71, 0.7]], way: [0.03, -0.05], size: 0.3 * WIDER, tint: '#fff3c4' },
        { ...LEAF, at: [[0.4, 0.34], [0.62, 0.32]], way: [0.035, 0.2], size: 0.045 * WIDER, tint: '#8fae4a' },
    ],
    'encounter-river': [
        { ...GLINT, at: [[0.47, 0.6], [0.4, 0.578], [0.93, 0.592], [0.53, 0.575], [0.06, 0.6]], size: 0.09 },
        { ...BIRD, at: [[-0.08, 0.2], [-0.08, 0.13]], tint: '#5d6a78' },
    ],
    'encounter-river-wide': [
        { ...GLINT, at: [[0.3, 0.64], [0.73, 0.589], [0.53, 0.603], [0.565, 0.598]], size: 0.11 * WIDER },
        { ...BIRD, at: [[-0.04, 0.33], [-0.04, 0.29]], way: [1.08, -0.03], every: 33, takes: 21, size: 0.08 * WIDER, tint: '#5d6a78' },
        { ...LEAF, at: [[0.4, 0.34], [0.62, 0.32]], way: [0.035, 0.2], size: 0.045 * WIDER, tint: '#8fae4a' },
    ],
    'encounter-fire': [
        { ...FIRE, at: [[0.55, 0.61]], size: 0.42 },
        { kind: 'spark', at: [[0.55, 0.6], [0.5, 0.58], [0.61, 0.6]], way: [0.02, -0.26], every: 3.9, takes: 3.6, size: 0.032 },
        { ...STAR, at: [[0.553, 0.22], [0.795, 0.145], [0.76, 0.093], [0.04, 0.05]], size: 0.04 },
    ],
    'encounter-fire-wide': [
        { ...FIRE, at: [[0.517, 0.615]], size: 0.42 * WIDE },
        { kind: 'spark', at: [[0.52, 0.61], [0.24, 0.8], [0.82, 0.9]], way: [0.01, -0.24], every: 3.9, takes: 3.6, size: 0.032 * WIDE },
        { ...STAR, at: [[0.518, 0.22], [0.607, 0.145], [0.35, 0.033]], size: 0.04 * WIDE },
    ],
    'encounter-mountain': [
        { ...BIRD, at: [[-0.08, 0.3], [-0.08, 0.22]], tint: '#56606e' },
        { ...DUST, at: [[0.3, 0.68], [0.6, 0.63], [0.45, 0.72]], way: [0.08, -0.05], tint: '#fffbe0' },
    ],
    'encounter-mountain-wide': [
        { ...BIRD, at: [[-0.04, 0.4], [-0.04, 0.34]], way: [1.08, -0.04], every: 33, takes: 21, size: 0.08 * WIDE, tint: '#56606e' },
        { ...DUST, at: [[0.45, 0.72], [0.7, 0.68], [0.25, 0.74]], way: [0.04, -0.05], size: 0.3 * WIDE, tint: '#fffbe0' },
    ],
    'encounter-town': [
        { ...BIRD, at: [[-0.08, 0.12], [-0.08, 0.06]], tint: '#6a6470' },
        { ...LEAF, petal: true, at: [[0.76, 0.37], [0.27, 0.37], [0.68, 0.38]], way: [-0.05, 0.3], every: 8.4, takes: 6, size: 0.045, tint: '#dc8f98' },
    ],
    'encounter-town-wide': [
        { ...LEAF, petal: true, at: [[0.347, 0.42], [0.653, 0.42], [0.291, 0.44]], way: [0.021, 0.26], every: 8.4, takes: 6, size: 0.05 * WIDER, tint: '#dc8f98' },
        { ...LEAF, petal: true, at: [[0.709, 0.44], [0.396, 0.44]], way: [-0.021, 0.24], every: 10.8, takes: 6, size: 0.042 * WIDER, tint: '#e6a5a6', seed: 3 },
        { ...GLINT, at: [[0.5, 0.63], [0.479, 0.64], [0.521, 0.64]], size: 0.09 * WIDER },
    ],
    'deep/nests-wide-behind': [ // the cavern at the station (src/station/)
        { ...GLINT, at: [[0.42, 0.3], [0.45, 0.44], [0.5, 0.22]], size: 0.035 },
        { ...LEAF, at: [[0.43, 0.3], [0.47, 0.26], [0.51, 0.34]], way: [0.03, 0.24], size: 0.02, tint: '#8fae4c' },
    ],
    'game-market': [ // the same square with the stalls on it (scripts/build-market-picture.py)
        { ...BIRD, at: [[-0.08, 0.12], [-0.08, 0.06]], tint: '#6a6470' },
        { ...LEAF, at: [[0.76, 0.37], [0.27, 0.37], [0.68, 0.38]], way: [-0.05, 0.3], every: 8.4, takes: 6, size: 0.045, tint: '#dc8f98' },
    ],
    'game-market-wide': [
        { ...LEAF, at: [[0.321, 0.36], [0.679, 0.3], [0.09, 0.44]], way: [0.024, 0.26], every: 8.4, takes: 6, size: 0.058 * WIDER, tint: '#dc8f98' },
    ],
    'encounter-water-wide': [
        { ...GLINT, at: [[0.56, 0.585], [0.14, 0.6], [0.61, 0.6], [0.45, 0.58], [0.66, 0.6]], size: 0.11 * WIDER },
        { ...LEAF, at: [[0.382, 0.12], [0.604, 0.08]], way: [-0.028, 0.56], size: 0.062 * WIDER, tint: '#b9b85a' },
    ],
    'encounter-ice-wide': [
        { ...STAR, at: [[0.09, 0.056], [0.508, 0.36], [0.563, 0.97], [0.66, 0.975]], size: 0.065 * WIDER },
        { kind: 'flake', at: [[0.257, 0.27], [0.723, 0.26], [0.5, 0.3]], way: [0.014, 0.36], every: 5.4, takes: 5.1, size: 0.03 * WIDER, away: 18 },
        { kind: 'flake', at: [[0.737, 0.28], [0.27, 0.26], [0.528, 0.3]], way: [-0.014, 0.36], every: 6.6, takes: 6.3, size: 0.022 * WIDER, away: 18, seed: 3 },
    ],
    'encounter-desert-wide': [
        { ...BIRD, at: [[-0.04, 0.34], [-0.04, 0.3]], way: [1.08, -0.04], every: 33, takes: 21, size: 0.09 * WIDER, tint: '#6d5a52' },
        { ...DUST, at: [[0.361, 0.6], [0.583, 0.58], [0.5, 0.7]], way: [0.042, -0.01], size: 0.3 * WIDER, tint: '#ffe2b0' },
    ],
    'encounter-ice': [
        { ...STAR, at: [[0.53, 0.36], [0.76, 0.16], [0.88, 0.27], [0.2, 0.83]] },
        { kind: 'flake', at: [[0.42, 0.27], [0.56, 0.25], [0.68, 0.3]], way: [0.05, 0.32], every: 5.4, takes: 4.8, size: 0.03 },
        { kind: 'flake', at: [[0.48, 0.26], [0.62, 0.28], [0.38, 0.33]], way: [-0.04, 0.3], every: 6.6, takes: 6, size: 0.022, seed: 3 },
    ],
    'encounter-water': [
        { ...GLINT, at: [[0.62, 0.585], [0.9, 0.575], [0.42, 0.58], [0.56, 0.6]], size: 0.09 }, // far water by itself: a line hangs as near as the nearest of its places
        { ...GLINT, at: [[0.45, 0.93], [0.2, 0.95], [0.8, 0.94]], seed: 4 },
        { ...LEAF, at: [[0.86, 0.05], [0.12, 0.27]], way: [-0.07, 0.56], tint: '#b9b85a' },
    ],
    'encounter-desert': [
        { ...BIRD, at: [[-0.08, 0.2], [-0.08, 0.13]], tint: '#6d5a52' },
        { ...DUST, at: [[0.3, 0.55], [0.7, 0.5], [0.5, 0.62]], way: [0.12, -0.01], tint: '#ffe2b0' },
    ],
    'encounter-sky': [ // two birds side by side, far away over the clouds
        { ...BIRD, at: [[-0.08, 0.31], [-0.08, 0.28]], tint: '#66709a' },
        { ...BIRD, at: [[-0.13, 0.332], [-0.13, 0.302]], size: 0.062, tint: '#7681a8' },
        { ...DUST, at: [[0.3, 0.5], [0.62, 0.47], [0.76, 0.54]], way: [0.06, -0.05], tint: '#fff6dc' },
    ],
    'encounter-sky-wide': [
        { ...BIRD, at: [[-0.04, 0.31], [-0.04, 0.28]], way: [1.08, -0.04], every: 33, takes: 24, size: 0.08 * WIDER, tint: '#66709a' },
        { ...BIRD, at: [[-0.06, 0.332], [-0.06, 0.302]], way: [1.08, -0.04], every: 33, takes: 24, size: 0.062 * WIDER, tint: '#7681a8' },
        { ...DUST, at: [[0.3, 0.5], [0.52, 0.47], [0.72, 0.54]], way: [0.03, -0.05], size: 0.3 * WIDER, tint: '#fff6dc' },
    ],
    'ground-temple': [
        { ...LEAF, at: [[0.3, 0.12], [0.62, 0.08], [0.1, 0.4]], way: [0.16, 0.16], tint: '#a8754a', size: 0.066 },
    ],
    'ground-temple-wide': [
        { ...LEAF, at: [[0.4, 0.12], [0.66, 0.3], [0.2, 0.5]], way: [0.08, 0.2], tint: '#a8754a', size: 0.066 * 768 / 1800 },
    ],
    'ground-moss': [
        { ...LEAF, at: [[0.7, 0.12], [0.38, 0.08], [0.9, 0.4]], way: [-0.16, 0.16], tint: '#8a9c4e', size: 0.066 },
    ],
    'ground-moss-wide': [
        { ...LEAF, at: [[0.62, 0.12], [0.4, 0.3], [0.84, 0.5]], way: [-0.08, 0.2], tint: '#8a9c4e', size: 0.066 * 768 / 1800 },
    ],
    'ground-beach': [
        { ...GLINT, at: [[0.62, 0.03], [0.78, 0.07], [0.92, 0.13], [0.9, 0.04], [0.72, 0.1]] },
        { ...LEAF, at: [[0.12, 0.3], [0.6, 0.36], [0.3, 0.1]], way: [0.2, 0.1], tint: '#a08a58' }, // blown over the sand
    ],
    'ground-beach-wide': [
        { ...GLINT, at: [[0.8, 0.04], [0.88, 0.1], [0.95, 0.2], [0.96, 0.05], [0.9, 0.17]], size: GLINT.size * 768 / 1800 },
        { ...LEAF, at: [[0.14, 0.42], [0.52, 0.5], [0.34, 0.14]], way: [0.09, 0.12], tint: '#a08a58', size: LEAF.size * 768 / 1800 },
    ],
};
