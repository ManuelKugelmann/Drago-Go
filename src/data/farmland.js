// What grows and stands around the beds of the farm (src/farm/place.js), on the hill of data/schoolway.js. x, z of its foot; height; built: it does not grow.
export const FIELD_PLANTS = [
    { art: 'sprites/tree-apple', x: -2.6, z: -8.8, height: 4 }, { art: 'sprites/tree-poplar', x: 5.2, z: -9.6, height: 5.6 }, { art: 'sprites/tree-apple', x: 8.6, z: -8.8, height: 4.3 },
    { art: 'sprites/tree-oak', x: -8.4, z: -9, height: 5 }, { art: 'sprites/tree-fir', x: -12.5, z: -10, height: 6 }, { art: 'sprites/tree-spruce', x: 13.5, z: -10, height: 6 },
    { art: 'farm/well', x: 2.5, z: -5.6, height: 2.1, built: true }, { art: 'encounter/bush', x: -4.6, z: -5.4, height: 1.4 }, { art: 'encounter/barley', x: 5.6, z: -4.6, height: 1.3 }, { art: 'encounter/barley-low', x: 7.2, z: -4.2, height: 1 },
    { art: 'encounter/barley-low', x: -6.8, z: -3.4, height: 1 }, { art: 'encounter/haystack', x: -8.6, z: -2.4, height: 1.6, built: true }, { art: 'encounter/barley', x: 9, z: -2.6, height: 1.4 }, { art: 'encounter/poppies', x: 7.4, z: -1, height: 0.8 },
    { art: 'encounter/flowers', x: -0.7, z: -7.4, height: 0.5 }, { art: 'encounter/grass', x: 0.9, z: -7.2, height: 0.4 }, { art: 'garden/plant-2', x: -7.4, z: -1.2, height: 1 },
    { art: 'encounter/grass', x: -1.5, z: 3.1, height: 0.4 }, { art: 'encounter/grass', x: 0.2, z: 3.2, height: 0.34 }, { art: 'encounter/flowers', x: -7.6, z: 2.4, height: 0.6 }, { art: 'encounter/grass', x: 8.6, z: 2.2, height: 0.5 },
];
/** What stands there instead while snow lies; null: it is harvested or has withered. On all the rest snow is laid (kit/snow.js). */
const INSTEAD = { 'sprites/tree-apple': 'sprites/tree-oak', 'encounter/bush': 'encounter/bush-snow', 'sprites/tree-fir': 'adventure/snow-fir', 'sprites/tree-spruce': 'adventure/snow-fir-2', 'encounter/barley': null, 'encounter/barley-low': null, 'garden/plant-2': null, 'encounter/poppies': null, 'encounter/flowers': null, 'farm/sunflowers': null, 'farm/beans': null };
export const inWinter = (plants) => plants.filter(({ art }) => INSTEAD[art] !== null).map((plant) => (INSTEAD[plant.art] ? { ...plant, art: INSTEAD[plant.art], white: INSTEAD[plant.art].includes('snow') } : plant));
export const WINTER_PLANTS = inWinter(FIELD_PLANTS);
