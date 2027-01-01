// The hill where the first questions are asked (storage/meadow.js), in the world's own units: the ground rises away from the child, which looks
// straight along -z through a window in the plane z = 0. Colours are multiplied with grey pictures of the ground (public/art/map/ground/).
export const HILL = { slope: 0.5, crest: -7.4, round: 3.2 };
export const EYE = [0, 4.6, 12];
/** What the window shows from its lower to its upper edge; a low one (a phone held sideways) looks at the slope only. */
export const TALL = { high: { top: 5.8, bottom: -3.2 }, low: { top: 4.4, bottom: -4.6 } };
export const LEAN = 0.11; // how far the eye moves to a side, as a share of what the window shows
export const BOARD_Z = 2.2; // where the board with names, books and pages stands

export const GRASS = { ground: 'farm/field', tile: 6, low: [0.9, 0.95, 0.88], high: [1.02, 1.02, 0.98], shade: 0.62, spot: '28 34 16', drift: { lit: [1.03, 1.02, 0.96], dark: [0.66, 0.8, 0.74] } }; // at the child's feet, on the crest; how dark the side away from the light is; the large patches of light and shade: warm and cool

/** The same under snow. */
export const SNOWED = { ...GRASS, low: [0.98, 1, 1.05], high: [1.04, 1.05, 1.08], shade: 0.74, spot: '62 74 112', drift: { lit: [1.02, 1.02, 1.02], dark: [0.88, 0.92, 0.98] } };
/** What stands there instead of a tree that bears fruit or blossoms, in the seasons it does not. A fir has its branches down to the ground: it stands further aside, or whoever asks is lost before it. */
export const INSTEAD = {
    spring: { 'sprites/tree-apple': 'sprites/tree-blossom' }, summer: { 'sprites/tree-blossom': 'sprites/tree-linden' }, autumn: { 'sprites/tree-blossom': 'sprites/tree-linden' },
    winter: { 'sprites/tree-apple': { art: 'sprites/tree-fir', x: -5, z: -10 }, 'sprites/tree-blossom': { art: 'sprites/tree-spruce', x: -8.6 } },
};
export const FALLEN = '#c9923c'; // the colour of the leaves that sail there in autumn

/** Where the sun stands, how deep the painted forms of the grass are, and how much they shine (scene3d/stage.js). */
export const FORMS = { sun: [-0.45, 0.6, 0.66], deep: 3, sheen: 0.04, gloss: 12 };

/** Far behind the crest hangs the upper part (down to this share) of the painted meadow: the first of these paintings that is wide enough for the window. wide: against its height. */
export const FAR = { paintings: [{ art: 'encounter-meadow', wide: 768 / 1344 }, { art: 'deep/meadow-wide-behind', wide: 2944 / 1344 }], z: -42, part: 0.4, tall: 21, foot: -1.5 };

/** How far the eye moves to a side where the window shows `wide` units. */
export const leanOn = (wide) => LEAN * Math.min(5, wide);
/** wide: units that the window shows; far: as above. -> { art, wide, tall }: which painting, and how large it hangs, so that its edge is never seen; where none is wide enough the last one is hung larger. */
export function farFor(wide, far = FAR) {
    const { paintings, part, tall, z, aside = 0 } = far, away = (EYE[2] - z) / EYE[2], covers = 1.01 * (wide * away * (1 + 2 * Math.abs(aside)) + 2 * leanOn(wide) * (away - 1)), long = (one) => (tall / part) * one.wide;
    const one = paintings.find((each) => long(each) >= covers) ?? paintings.at(-1), more = Math.max(1, covers / long(one));
    return { art: one.art, wide: long(one) * more, tall: tall * more };
}

/** What grows there. x of its foot; z of it, or on: a share of the way from the child's feet to the crest; height. */
export const PLANTS = [
    { art: 'sprites/tree-apple', x: -3.1, z: -8.6, height: 4.2 }, { art: 'sprites/tree-linden', x: 4.4, z: -9.4, height: 5 }, { art: 'sprites/tree-blossom', x: -7.4, z: -9, height: 4.6 },
    { art: 'sprites/tree-oak', x: 9, z: -8.8, height: 5 }, { art: 'sprites/tree-fir', x: -12, z: -10, height: 6 }, { art: 'sprites/tree-spruce', x: 13.5, z: -10, height: 6 },
    { art: 'encounter/berry-bush', x: 5.6, z: -5.4, height: 1.3 }, { art: 'encounter/bush', x: -5.4, z: -5, height: 1.4 }, { art: 'encounter/bush', x: 8.4, z: -2.2, height: 1.5 },
    { art: 'encounter/flowers', x: -5.2, z: -0.6, height: 0.8 }, { art: 'encounter/flowers', x: 6.2, z: 0.4, height: 0.9 }, { art: 'encounter/rock-2', x: -8.2, z: -1.6, height: 0.9 },
];
/** The small things that move there: lines as in data/ambient.js, places in shares of this piece of the plane z = 0. Leaves fall right before the trees, pollen floats over the slope. */
export const AIR = { left: -8, right: 8, top: 5.8, bottom: -3.2 };
export const MOVING = [
    { kind: 'leaf', at: [[0.362, 0.06], [0.385, 0.1], [0.408, 0.07]], away: 20, every: 8, takes: 6.4, size: 0.0125, way: [0.025, 0.15], tint: '#86a650' },
    { kind: 'leaf', at: [[0.64, 0.07], [0.815, 0.05], [0.245, 0.08], [0.665, 0.1]], away: 20, every: 10.5, takes: 6.4, size: 0.0125, way: [-0.03, 0.14], tint: '#9caf55', seed: 5 },
    { kind: 'dust', at: [[0.4, 0.42], [0.57, 0.55], [0.62, 0.4], [0.3, 0.55], [0.76, 0.48]], every: 7, takes: 6, size: 0.085, way: [0.015, -0.03], tint: '#fff4c4', seed: 2 },
];
/** By night fireflies hang where by day pollen floats. */
export const BY_NIGHT = MOVING.map((one) => (one.kind === 'dust' ? { ...one, kind: 'firefly', size: 0.03 } : one));
/** Small tufts: across as a share of the column, down as one of the window. */
export const TUFTS = [[0.3, 0.8], [0.63, 0.805], [0.255, 0.985], [0.49, 0.982], [0.03, 0.8], [0.985, 0.62], [0.45, 0.615], [0.78, 0.605], [0.02, 0.62], [0.5, 0.435], [0.93, 0.31], [0.42, 0.29], [0.9, 0.995]];
