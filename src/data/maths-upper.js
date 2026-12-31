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
export const TRIPLES = [[3, 4, 5], [5, 12, 13], [6, 8, 10], [8, 15, 17], [9, 12, 15], [12, 16, 20], [7, 24, 25], [20, 21, 29], [10, 24, 26], [15, 20, 25], [12, 35, 37], [18, 24, 30], [16, 30, 34], [21, 28, 35], [15, 36, 39], [24, 32, 40], [30, 40, 50]];

// A root written as a power: base, the exponent as the player reads it, its denominator, the root; then how often the root is taken times itself, if more than once.
export const ROOT_POWERS = [
    [16, '½', 2, 4], [25, '½', 2, 5], [36, '½', 2, 6], [49, '½', 2, 7], [64, '½', 2, 8], [81, '½', 2, 9], [100, '½', 2, 10],
    [121, '½', 2, 11], [144, '½', 2, 12], [169, '½', 2, 13], [196, '½', 2, 14], [225, '½', 2, 15], [400, '½', 2, 20], [900, '½', 2, 30],
    [8, '⅓', 3, 2], [27, '⅓', 3, 3], [64, '⅓', 3, 4], [125, '⅓', 3, 5], [216, '⅓', 3, 6], [343, '⅓', 3, 7], [512, '⅓', 3, 8], [729, '⅓', 3, 9], [1000, '⅓', 3, 10], [32, '⅕', 5, 2], [243, '⅕', 5, 3],
    [16, '¼', 4, 2], [81, '¼', 4, 3], [256, '¼', 4, 4], [625, '¼', 4, 5], [10000, '¼', 4, 10],
    [8, '⅔', 3, 2, 2], [27, '⅔', 3, 3, 2], [64, '⅔', 3, 4, 2], [125, '⅔', 3, 5, 2], [216, '⅔', 3, 6, 2], [1000, '⅔', 3, 10, 2], [16, '¾', 4, 2, 3], [81, '¾', 4, 3, 3], [10000, '¾', 4, 10, 3],
];

// sin and cos where the value is 0, ±0,5 or ±1: function, angle in degrees, the value in halves.
export const ANGLE_VALUES = [
    ['sin', 0, 0], ['sin', 30, 1], ['sin', 90, 2], ['sin', 150, 1], ['sin', 180, 0], ['sin', 210, -1], ['sin', 270, -2], ['sin', 330, -1], ['sin', 360, 0],
    ['cos', 0, 2], ['cos', 60, 1], ['cos', 90, 0], ['cos', 120, -1], ['cos', 180, -2], ['cos', 240, -1], ['cos', 270, 0], ['cos', 300, 1], ['cos', 360, 2],
];
// Where something happens n times, each time with the probability p: how often on average? most: how large p may be there, in per cent
export const EXPECTED = [
    { most: 50, says: (n, p) => `Ein Glücksrad gewinnt mit p = ${p}.  Gewinne im Mittel bei ${n} Drehungen` },
    { most: 20, says: (n, p) => `Ein Teil ist mit p = ${p} fehlerhaft.  Fehler im Mittel bei ${n} Teilen` },
    { most: 100, says: (n, p) => `Ein Samen keimt mit p = ${p}.  Keimlinge im Mittel aus ${n} Samen` },
    { most: 100, says: (n, p) => `Ein Wurf trifft mit p = ${p}.  Treffer im Mittel bei ${n} Würfen` },
];
// sin and cos at 30°, 45° and 60° and their mirror images: function, angle, the number under the root of ½√2 or ½√3, its sign.
export const ROOT_ANGLES = [
    ['sin', 45, 2, 1], ['sin', 135, 2, 1], ['sin', 225, 2, -1], ['sin', 315, 2, -1], ['cos', 45, 2, 1], ['cos', 135, 2, -1], ['cos', 225, 2, -1], ['cos', 315, 2, 1],
    ['sin', 60, 3, 1], ['sin', 120, 3, 1], ['sin', 240, 3, -1], ['sin', 300, 3, -1], ['cos', 30, 3, 1], ['cos', 150, 3, -1], ['cos', 210, 3, -1], ['cos', 330, 3, 1],
];
// tan where it is 0, 1 or −1: angle in degrees, the value, what is to be seen of y and x on the unit circle there.
export const TANGENT_VALUES = [
    [0, 0, 'ist y gleich 0'], [180, 0, 'ist y gleich 0'], [45, 1, 'sind y und x gleich groß'], [225, 1, 'sind y und x gleich, beide negativ'],
    [135, -1, 'sind sie gleich groß, aber x ist negativ'], [315, -1, 'sind sie gleich groß, aber y ist negativ'],
];
// Where right triangles are met: what is said with the two known sides, which side is asked. most: how long the longest may be there, in metres
export const TRIANGLE_PLACES = [
    { says: (a, b) => `Rechteck: ${a}\u00a0cm breit, ${b}\u00a0cm hoch. Wie viele cm misst die Diagonale?`, asks: 'c' },
    { says: (a, b) => `Eine Leiter lehnt ${b}\u00a0m hoch, unten ${a}\u00a0m von der Wand weg. Länge in m?`, asks: 'c', most: 13 },
    { says: (a, _, c) => `Ein Papierdrachen an ${c}\u00a0m Schnur, ${a}\u00a0m weit weg: Wie viele m hoch?`, asks: 'b' },
];
