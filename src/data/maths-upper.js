// Content for the maths tasks from grade 7 up (src/tasks/maths-upper.js), written for this game.

// What one throw of a die can show: the event as the player reads it, and the faces that count.
export const DIE_EVENTS = [
    { text: 'eine 6', faces: [6] },
    { text: 'eine gerade Zahl', faces: [2, 4, 6] },
    { text: 'eine ungerade Zahl', faces: [1, 3, 5] },
    { text: 'mehr als 4', faces: [5, 6] },
    { text: 'weniger als 3', faces: [1, 2] },
    { text: 'mindestens 3', faces: [3, 4, 5, 6] },
    { text: 'höchstens 5', faces: [1, 2, 3, 4, 5] },
    { text: 'eine 1 oder eine 2', faces: [1, 2] },
    { text: 'eine Primzahl', faces: [2, 3, 5] },
    { text: 'keine 6', faces: [1, 2, 3, 4, 5] },
    { text: 'ein Vielfaches von 3', faces: [3, 6] },
];

// Balls in a bag: the colour of one, and of many.
export const URN_COLOURS = [
    { one: 'rot', many: 'rote' },
    { one: 'blau', many: 'blaue' },
    { one: 'grün', many: 'grüne' },
    { one: 'gelb', many: 'gelbe' },
];

// Right triangles with whole sides: the two legs, then the hypotenuse.
export const TRIPLES = [[3, 4, 5], [5, 12, 13], [6, 8, 10], [8, 15, 17], [9, 12, 15], [12, 16, 20], [7, 24, 25], [20, 21, 29], [10, 24, 26], [15, 20, 25]];

// A root written as a power: base, the exponent as the player reads it, its denominator, the root.
export const ROOT_POWERS = [
    [16, '½', 2, 4], [25, '½', 2, 5], [36, '½', 2, 6], [49, '½', 2, 7], [64, '½', 2, 8], [81, '½', 2, 9], [100, '½', 2, 10],
    [8, '⅓', 3, 2], [27, '⅓', 3, 3], [64, '⅓', 3, 4], [125, '⅓', 3, 5], [1000, '⅓', 3, 10],
];

// sin and cos where the value is 0, ±0,5 or ±1: function, angle in degrees, the value in halves.
export const ANGLE_VALUES = [
    ['sin', 0, 0], ['sin', 30, 1], ['sin', 90, 2], ['sin', 150, 1], ['sin', 180, 0], ['sin', 210, -1], ['sin', 270, -2], ['sin', 330, -1], ['sin', 360, 0],
    ['cos', 0, 2], ['cos', 60, 1], ['cos', 90, 0], ['cos', 120, -1], ['cos', 180, -2], ['cos', 240, -1], ['cos', 270, 0], ['cos', 300, 1], ['cos', 360, 2],
];
