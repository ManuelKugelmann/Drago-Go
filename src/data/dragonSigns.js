// What floats about a dragon of an element (src/dragons/painted/signs.js moves it, specks.js paints it).
// way: 'rise' (up from its place, growing smaller), 'stay' (shines up and fades in its place), 'round' (about the dragon, in front and behind).
// places: [x from the middle, y above the floor, how large (1)], shares of the dragon's height; for 'round' x is how far out it goes.
// On the map they are drawn larger (ON_MAP), or nobody would see them there.
// size: of the largest, as a share of the dragon's height. Slow, soft and few: nothing may flash.
export const ON_MAP = 1.35;
export const SIGNS = {
    fire: { kind: 'ember', way: 'rise', size: 0.24, places: [[-0.24, 0.36], [-0.41, 0.6, 0.75], [-0.1, 0.56, 0.9], [-0.34, 0.24, 0.8]] },
    metal: { kind: 'glint', way: 'stay', size: 0.24, places: [[-0.08, 0.3], [0.17, 0.86, 0.8], [-0.36, 0.42, 0.75], [0.1, 0.45, 0.7]] },
    wood: { kind: 'leaf', way: 'round', size: 0.21, places: [[0.38, 0.45], [0.34, 0.42, 0.85], [0.41, 0.4, 0.9]] },
};
