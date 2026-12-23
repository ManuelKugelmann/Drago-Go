// What floats about a dragon of an element (src/dragons/painted/signs.js moves it, specks.js paints it).
// way: 'rise' (up from its place, growing smaller), 'fall' (down to its place, turning), 'stay' (shines up and fades in its place), 'round' (about the dragon, in front and behind).
// places: [x from the middle, y above the floor, how large (1)], shares of the dragon's height; for 'round' x is how far out it goes.
// On the map they are drawn larger (ON_MAP), or nobody would see them there.
// glow: the light it gives, red, green, blue.
// size: of the largest, as a share of the dragon's height. Slow, soft and few: nothing may flash.
export const ON_MAP = 1.35;
export const SIGNS = {
    fire: { kind: 'ember', glow: [1, 0.6, 0.24], way: 'rise', size: 0.24, places: [[-0.24, 0.36], [-0.41, 0.6, 0.75], [-0.1, 0.56, 0.9], [-0.34, 0.24, 0.8]] },
    ice: { kind: 'flake', way: 'fall', size: 0.19, places: [[-0.24, 0.42], [-0.42, 0.3, 0.8], [0.36, 0.3, 0.85], [-0.08, 0.58, 0.7]] },
    earth: { kind: 'pebble', way: 'round', size: 0.19, places: [[0.4, 0.42], [0.36, 0.4, 0.75], [0.41, 0.44, 0.9], [0.38, 0.4, 0.65]] },
    light: { kind: 'mote', glow: [1, 0.86, 0.5], way: 'rise', size: 0.26, places: [[-0.26, 0.4], [-0.4, 0.55, 0.7], [0.3, 0.2, 0.7], [-0.1, 0.6, 0.8]] },
    lightning: { kind: 'spark', glow: [0.62, 0.86, 1], way: 'stay', size: 0.24, places: [[-0.26, 0.68], [0.38, 0.4, 0.8], [-0.42, 0.42, 0.75], [-0.12, 0.34, 0.8]] },
    poison: { kind: 'bubble', way: 'rise', size: 0.16, places: [[-0.24, 0.36], [-0.4, 0.55, 0.7], [0.34, 0.16, 0.75], [-0.12, 0.58, 0.85]] },
    metal: { kind: 'glint', way: 'stay', size: 0.24, places: [[-0.08, 0.3], [0.17, 0.86, 0.8], [-0.36, 0.42, 0.75], [0.1, 0.45, 0.7]] },
    wood: { kind: 'leaf', way: 'round', size: 0.21, places: [[0.38, 0.45], [0.34, 0.42, 0.85], [0.41, 0.4, 0.9]] },
    plasma: { kind: 'orb', glow: [0.5, 0.78, 1], way: 'round', size: 0.17, places: [[0.4, 0.42], [0.36, 0.46, 0.8], [0.42, 0.4, 0.65]] },
    night: { kind: 'star', glow: [0.95, 0.88, 0.6], way: 'stay', size: 0.2, places: [[-0.26, 0.7], [-0.4, 0.46, 0.75], [-0.06, 0.32, 0.8], [0.38, 0.36, 0.7]] },
    rainbow: { kind: 'soap', way: 'rise', size: 0.17, places: [[-0.24, 0.4], [-0.41, 0.58, 0.75], [0.35, 0.18, 0.7], [-0.1, 0.6, 0.85]] },
};
