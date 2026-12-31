// How the farm lies on its hill, for the three shapes of a window: an upright phone, a wide window, a phone held sideways. Units of the hill (data/schoolway.js: x to the right,
// z towards the child), for a window that shows `across` units in the plane z = 0; a wider or narrower one stretches it from side to side (farm/layout.js).
// steps: walls of field stones that hold the ground behind them (farm/ground.js), from, to: where they run out into the slope.
// path: trodden from the child up to what is built behind; tufts: what grows, and stones that have fallen, at the foot and on top of the walls and near the child: x, z, height.
// beds: in the order of data/crops.js. bend: so far its ends lie behind its middle; turn: radians; round: 0 with corners .. 1 without; high: of the heap; edged: stones hold it in front;
// stand: x, z where the dragon works at it, never in a bed and before what the question hides; rear: so far back that the question hangs below the dragon instead of above it; in a low window it stands before all of them.
/** The colour of the path over the grey picture of the ground: the same earth as in the beds, trodden dry. */
export const PATH = { art: 'farm/way', colour: [1, 1, 1], half: 0.24 };

export const FIELDS = {
    upright: {
        across: 4.5, most: 1.35,
        steps: [{ z: -0.32, high: 0.5, sway: [0.13, 1.1, 0.4], to: 1.9 }, { z: -2.6, high: 0.6, sway: [0.16, 0.8, 2.2], from: -2.1 }],
        path: [[0.45, 4.4], [0.33, 2.9], [0.32, 1.7], [0.5, 0.62], [1.4, 0.2], [2.05, -0.5], [2.15, -1.5], [1.7, -2.28], [0.2, -2.26], [-1.4, -2.38], [-3.2, -2.5]],
        tufts: [
            { art: 'encounter/grass', x: -1.95, z: -0.08, height: 0.4 }, { art: 'encounter/flowers', x: -1.3, z: 0.02, height: 0.42 }, { art: 'encounter/grass', x: 0.95, z: -0.72, height: 0.3 },
            { art: 'encounter/flowers', x: 2.1, z: 0.35, height: 0.5 }, { art: 'encounter/grass', x: 0.75, z: -2.82, height: 0.34 }, { art: 'encounter/flowers', x: 2.6, z: -2.2, height: 0.44 },
            { art: 'garden/plant-2', x: -1.72, z: 3.5, height: 0.95 }, { art: 'encounter/grass', x: 0.05, z: 3.3, height: 0.36 }, { art: 'farm/fallen-1', x: -0.42, z: -0.1, height: 0.22 },
        ],
        beds: [
            { x: -1.4, z: -1.3, wide: 1.62, deep: 1.3, round: 0.9, high: 0.42, edged: true, stand: [-0.5, 0.35] },
            { x: 0.75, z: -1.42, wide: 2.2, deep: 1.1, bend: -0.22, turn: -0.05, round: 0.3, high: 0.3, stand: [0.4, 0.35] },
            { x: -0.82, z: 1.62, wide: 2, deep: 1.3, bend: 0.22, turn: 0.06, round: 0.5, high: 0.32, stand: [-0.74, 0.42] },
            { x: 1.15, z: 1.55, wide: 1.32, deep: 1.5, round: 1, high: 0.46, edged: true, stand: [1.1, 0.36] },
            { x: -1.45, z: -3.75, wide: 2.3, deep: 1.1, bend: 0.2, round: 0.4, high: 0.3, rear: true, stand: [0.02, -2.95] },
            { x: 1.35, z: -3.8, wide: 1.9, deep: 1.2, turn: 0.08, round: 0.8, high: 0.36, edged: true, rear: true, stand: [0.12, -2.95] },
        ],
    },
    wide: {
        across: 13.3, most: 1.15,
        steps: [{ z: -0.62, high: 0.55, sway: [0.2, 0.62, 0.6], from: -6.4, to: 2.1 }, { z: -4.05, high: 0.7, sway: [0.2, 0.5, 2.4], from: -2.4 }],
        path: [[-0.75, 4.4], [-0.8, 2.8], [-0.75, 1.2], [-0.4, 0], [1, -0.28], [2.05, -0.8], [2.25, -2], [1.9, -3.3], [0, -3.62], [-2.2, -3.75], [-3, -4.4], [-2.6, -5.1], [-0.4, -5.1], [1.4, -5.05]],
        tufts: [
            { art: 'encounter/grass', x: -4.6, z: -0.32, height: 0.44 }, { art: 'encounter/flowers', x: -3.4, z: -0.2, height: 0.5 }, { art: 'encounter/grass', x: -1.9, z: -1.02, height: 0.32 }, { art: 'encounter/flowers', x: 1.5, z: -1.1, height: 0.4 },
            { art: 'encounter/grass', x: 0.6, z: -4.4, height: 0.4 }, { art: 'encounter/poppies', x: 3.4, z: -3.55, height: 0.7 }, { art: 'encounter/grass', x: 5.4, z: -3.6, height: 0.42 },
            { art: 'farm/fallen-1', x: -2.4, z: -0.3, height: 0.26 }, { art: 'farm/fallen-2', x: 4.5, z: -3.7, height: 0.3 },
            { art: 'garden/plant-2', x: -5, z: 3.5, height: 1.2 }, { art: 'encounter/flowers', x: 2.1, z: 3.2, height: 0.55 }, { art: 'encounter/grass', x: 1.5, z: 2.6, height: 0.4 }, { art: 'encounter/flowers', x: 5.3, z: 2.4, height: 0.6 },
        ],
        beds: [
            { x: -3.1, z: -2.25, wide: 2.4, deep: 1.6, round: 0.9, high: 0.44, edged: true, stand: [-4.9, -1.35] },
            { x: 0.35, z: -2.35, wide: 3.1, deep: 1.25, bend: -0.34, round: 0.3, high: 0.32, stand: [-1.55, -1.3] },
            { x: -2.75, z: 1.05, wide: 3.1, deep: 1.45, bend: 0.32, turn: 0.05, round: 0.5, high: 0.34, stand: [-5, 1.05] },
            { x: 0.72, z: 1.2, wide: 2, deep: 1.7, round: 1, high: 0.5, edged: true, stand: [-0.75, -0.1] },
            { x: 3.8, z: -2, wide: 2.3, deep: 1.7, turn: -0.12, round: 0.7, high: 0.4, edged: true, stand: [5.45, -1] },
            { x: 3.7, z: 0.95, wide: 2.8, deep: 1.35, bend: -0.28, turn: -0.06, round: 0.4, high: 0.32, stand: [5.85, 1] },
        ],
    },
    low: {
        across: 20.6, most: 1,
        steps: [{ z: -0.55, high: 0.6, sway: [0.16, 0.5, 1.2], from: -7, to: 8.5 }],
        path: [[-14, 2.5], [-9, 2.7], [-4, 2.55], [1, 2.75], [6, 2.6], [14, 2.8]],
        tufts: [{ art: 'encounter/grass', x: -5.9, z: -0.2, height: 0.44 }, { art: 'encounter/flowers', x: -0.1, z: -0.15, height: 0.5 }, { art: 'encounter/grass', x: 5.8, z: -0.2, height: 0.44 }, { art: 'farm/fallen-1', x: -2.9, z: -0.24, height: 0.28 }, { art: 'farm/fallen-2', x: 2.9, z: -0.24, height: 0.3 }],
        beds: [
            { x: -7.4, z: 1.2, wide: 2.2, deep: 1.75, round: 0.9, high: 0.44, edged: true },
            { x: -4.45, z: 1.1, wide: 2.8, deep: 1.4, bend: -0.24, round: 0.3, high: 0.32 },
            { x: -1.55, z: 1.25, wide: 2, deep: 1.7, round: 1, high: 0.46 },
            { x: 1.35, z: 1.05, wide: 2.8, deep: 1.4, bend: 0.24, round: 0.5, high: 0.32 },
            { x: 4.3, z: 1.2, wide: 2.1, deep: 1.7, round: 0.9, high: 0.44, edged: true },
            { x: 7.25, z: 1.1, wide: 2.7, deep: 1.45, bend: -0.2, turn: 0.05, round: 0.4, high: 0.34 },
        ],
    },
};
