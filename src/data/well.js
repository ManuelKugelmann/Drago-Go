// The well on the farm (src/farm/well.js): so many buckets as the thirsty beds need are drawn up, one at a time. What is reckoned: src/tasks/water.js.
export const MOST_BUCKETS = 12; // so many stand in the yard: in fives, as they are counted best

/**
 * Its picture, farm/well (scripts/cut-well.py says the places): shares of its width and height. shape: width by height; mouth, reach: middle of the opening and its half axes; drum: where the rope hangs down from the
 * axle; end: where the axle leaves the right post; eaves: under the roof; posts: left and right edge of each.
 */
export const WELL = { shape: 0.724, mouth: [0.509, 0.626], reach: [0.373, 0.11], drum: [0.514, 0.352], end: [0.827, 0.355], eaves: 0.222, posts: [[0.207, 0.288], [0.745, 0.827]] };

/** litres: [what a bed needs, what goes into a bucket]; area: [m² of a bed, litres for each, litres of a bucket]; more: [litres of a bed, per cent more, litres of a bucket]. from: the grade; chapter: of the exercise book */
export const WATERINGS = [
    { from: 3, chapter: 'math:divide', litres: [[10, 5], [20, 10], [30, 10], [20, 5], [15, 5], [40, 10], [10, 10], [50, 10]] },
    { from: 4, chapter: 'math:divide', litres: [[12, 6], [24, 8], [16, 8], [36, 12], [18, 6], [24, 12], [28, 7], [32, 8], [45, 9]] },
    { from: 5, chapter: 'math:divide', area: [[2, 6, 12], [2, 15, 10], [3, 8, 12], [2, 9, 6], [3, 12, 9], [2, 12, 8], [3, 6, 18]] },
    { from: 6, chapter: 'math:percent', more: [[20, 50, 10], [16, 25, 10], [30, 20, 12], [40, 10, 11], [25, 20, 10], [24, 50, 12], [50, 20, 15]] },
];

export const DRAWING = {
    name: 'Brunnen',
    ask: 'Wie viele Eimer holen wir hoch?',
    thirsty: ['', 'Ein Beet hat Durst.', 'Zwei Beete haben Durst.', 'Drei Beete haben Durst.', 'Vier Beete haben Durst.', 'Fünf Beete haben Durst.', 'Sechs Beete haben Durst.'],
    done: 'Gießen!',
    right: 'Genau richtig! Jetzt gießen wir.',
    none: 'Hol zuerst Wasser aus dem Brunnen!',
    crank: 'einen Eimer hochkurbeln',
    back: 'Eimer ausleeren',
};

/**
 * How its yard lies on the hill (src/farm/well-layout.js), for an upright and a wide window; units of the hill: x to the right, z towards the child, for a window that shows `across` units in the plane z = 0.
 * steps, path: as in farmFields.js; dragon, well: [x, z]; rows: of the full buckets; bucket: how high one is; plants: x, z, height
 */
export const YARDS = {
    upright: {
        across: 4.5, most: 1.3, dragon: [-1.18, -1.35], well: [0.78, -1.6], rows: { x: 0, z: -0.32, wide: 0.78, deep: 0.76 }, bucket: 0.62,
        steps: [{ z: -3.1, high: 0.7, sway: [0.16, 0.8, 1.1] }],
        path: [[-0.5, 4.4], [-0.35, 3.1], [0.1, 2], [0.3, 0.9], [0.55, -0.3], [0.78, -1.3], [0.8, -1.8]], // it ends behind the foot of the well
        plants: [
            { art: 'farm/sunflowers', x: -1.75, z: -2.75, height: 1.9 }, { art: 'farm/beans', x: 1.2, z: 2.4, height: 1.2 }, { art: 'encounter/grass', x: -0.45, z: -2.8, height: 0.36 }, { art: 'encounter/flowers', x: 2.1, z: -2.6, height: 0.5 }, { art: 'farm/fallen-1', x: 0.02, z: -2.72, height: 0.3 },
            { art: 'encounter/flowers', x: -1.85, z: 1.9, height: 0.5 }, { art: 'garden/plant-2', x: -1.45, z: 3.1, height: 0.9 }, { art: 'encounter/grass', x: 0.75, z: 3.3, height: 0.36 },
        ],
    },
    wide: {
        across: 14.4, most: 1.25, dragon: [-3.7, 1.5], well: [-1.35, 1.2], rows: { x: 1.8, z: 0.9, wide: 0.88, deep: 0.95 }, bucket: 0.72,
        steps: [{ z: -1.3, high: 0.7, sway: [0.2, 0.55, 0.8] }],
        path: [[-3.2, 4.4], [-2.5, 3.2], [-1.6, 2.3], [-0.4, 2], [1.4, 2.4], [3.4, 2.5], [5.4, 1.6], [8, 1.2], [11, 1.2]],
        plants: [
            { art: 'farm/sunflowers', x: -5.6, z: -0.7, height: 2 }, { art: 'farm/beans', x: 5.7, z: -0.5, height: 1.5 }, { art: 'farm/sunflowers', x: 7.7, z: -0.2, height: 1.7 }, { art: 'encounter/bush', x: -7.4, z: -0.4, height: 1.3 },
            { art: 'encounter/grass', x: -2.7, z: -0.9, height: 0.36 }, { art: 'encounter/flowers', x: 0.6, z: -0.8, height: 0.5 }, { art: 'encounter/grass', x: 3.6, z: -0.8, height: 0.4 }, { art: 'farm/fallen-2', x: 2.2, z: -0.88, height: 0.32 },
            { art: 'encounter/flowers', x: -5.4, z: 2.6, height: 0.5 }, { art: 'garden/plant-2', x: -6.4, z: 1.7, height: 0.9 }, { art: 'encounter/grass', x: 4.2, z: 3.4, height: 0.36 }, { art: 'encounter/flowers', x: 6.8, z: 2.9, height: 0.5 },
        ],
    },
};
