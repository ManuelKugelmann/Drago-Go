// "Rechenhöhle" (src/games/maze): the signs in the tunnels, by grade.
// steps: how many signs hang in each of the eight tunnels of a round, one after the other.
// lowest, highest: the numbers a chain stays between. kinds: how often a sign adds, takes away, multiplies, divides, squares, takes the square root or the logarithm to the base 2
//        (the last two only where a whole number comes out, which is seldom: hence their large numbers).
// plus, minus: the numbers on such signs. rows: what is multiplied with and divided by.
// needs: topics of the running year (src/data/topics.js) this row stands on; while the class has not had one of them,
//        `without` is laid over the row.
// Ranges follow LehrplanPLUS (see curriculum.js): 1 to 20; 2 to 100 with the rows of 2, 5 and 10; 3 and 4 all rows and larger
// numbers; 5 numbers below zero and squares; 7 factors below zero; 9 square roots; 10 logarithms. What is carried in the head stays small on purpose:
// the chain is the difficulty, not the single step.
const range = (from, to, step = 1) => Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, index) => from + index * step);

const HIGHER = {
    steps: [2, 2, 3, 3, 2, 3, 3, 3], lowest: -100, highest: 200,
    plus: [...range(2, 25), 40], minus: [...range(2, 30), 40, 60], rows: [...range(2, 10), ...range(-9, -2)],
};

export const MAZE_BY_GRADE = [
    { from: 1, steps: [1, 1, 1, 2, 1, 2, 2, 2], lowest: 1, highest: 20, kinds: { plus: 1, minus: 1 }, plus: range(1, 9), minus: range(1, 9), without: { 'math:range': { highest: 10 }, 'math:overTen': { highest: 10 } } },
    {
        from: 2, steps: [1, 2, 2, 2, 2, 2, 2, 3], lowest: 2, highest: 100, kinds: { plus: 2, minus: 2, times: 3, divide: 1 },
        plus: [...range(2, 9), 10, 20, 30], minus: [...range(2, 9), 10, 20, 30], rows: [2, 5, 10],
        without: { 'math:range': { highest: 20, plus: range(1, 9), minus: range(1, 9) }, 'math:times': { kinds: { times: 0 } }, 'math:divide': { kinds: { divide: 0 } } },
    },
    {
        from: 3, steps: [2, 2, 2, 2, 3, 3, 3, 3], lowest: 2, highest: 200, kinds: { plus: 2, minus: 2, times: 4, divide: 3 },
        plus: [...range(3, 15), 20, 30, 50, 100], minus: [...range(3, 15), 20, 30, 50, 100], rows: range(2, 10),
        without: { 'math:range': { highest: 100, plus: [...range(3, 9), 10, 20, 30], minus: [...range(3, 9), 10, 20, 30] } },
    },
    {
        from: 4, steps: [2, 2, 2, 3, 2, 3, 3, 3], lowest: 2, highest: 1000, kinds: { plus: 2, minus: 2, times: 4, divide: 3 },
        plus: [...range(6, 25), 50, 100, 150, 200], minus: [...range(6, 25), 50, 100, 150, 200], rows: [...range(2, 10), 20, 100],
    },
    {
        from: 5, steps: [2, 2, 2, 3, 2, 3, 3, 3], lowest: -60, highest: 200, kinds: { plus: 3, minus: 4, times: 3, divide: 2, square: 1 },
        plus: [...range(6, 25), 40], minus: [...range(6, 30), 40, 60], rows: range(2, 10),
        without: { 'math:negativeSums': { lowest: 2 }, 'math:power': { kinds: { square: 0 } } },
    },
    {
        from: 7, steps: [2, 2, 3, 3, 2, 3, 3, 3], lowest: -100, highest: 200, kinds: { plus: 3, minus: 3, times: 4, divide: 3, square: 1 },
        plus: [...range(6, 25), 40], minus: [...range(6, 30), 40, 60], rows: [...range(2, 10), ...range(-9, -2)],
        without: { 'math:negativeTimes': { rows: range(2, 10) } },
    },
    { from: 9, ...HIGHER, kinds: { plus: 3, minus: 3, times: 3, divide: 2, square: 2, root: 30 }, without: { 'math:squareRoot': { kinds: { root: 0 } } } },
    { from: 10, ...HIGHER, kinds: { plus: 3, minus: 3, times: 3, divide: 2, square: 2, root: 20, log: 30 }, without: { 'math:logValue': { kinds: { log: 0 } } } },
];

// What each cave looks like: the light in it (it comes from the things that are `lit`), and the painted things that stand in it (public/art/, at: where they stand on the
// sheet of src/games/maze/layout.js, beside the trail). foot: what lies at the foot of the rock beside and between the openings, from left to right.
export const CAVES = [
    { glow: '#93b7dc', things: [{ art: 'adventure/cave-crystal-blue', at: [318, 474], size: 78, lit: true }, { art: 'adventure/cave-stalagmite', at: [24, 300], size: 74 }, { art: 'adventure/cave-stalagmite-3', at: [336, 262], size: 60 }], foot: ['plants/fern', 'things/stone-4', 'encounter/rock-2', 'plants/fern-2', 'things/stone-2', 'encounter/rock'] },
    { glow: '#ab98cf', things: [{ art: 'adventure/cave-crystal-violet', at: [30, 268], size: 58, lit: true }, { art: 'adventure/cave-crystal-violet', at: [326, 474], size: 70, lit: true }, { art: 'adventure/cave-stalagmite-2', at: [334, 290], size: 66 }], foot: ['encounter/rock', 'plants/fern-2', 'things/stone-6', 'encounter/rock-2', 'plants/fern', 'things/stone-3'] },
    { glow: '#8cc3b1', things: [{ art: 'adventure/cave-bush', at: [322, 474], size: 84, lit: true }, { art: 'adventure/cave-bush', at: [28, 252], size: 46, lit: true }, { art: 'encounter/rock-3', at: [336, 274], size: 48 }], foot: ['plants/fern', 'encounter/rock-2', 'plants/fern-2', 'things/stone-1', 'encounter/rock', 'things/stone-5'] },
    { glow: '#f0c283', things: [{ art: 'things/lantern', at: [330, 306], size: 52, lit: true }, { art: 'adventure/boulder', at: [322, 472], size: 66 }, { art: 'adventure/cave-stalagmite-3', at: [24, 296], size: 70 }], foot: ['things/stone-2', 'plants/fern', 'things/stone-5', 'encounter/rock-2', 'plants/fern-2', 'things/stone-1'] },
    { glow: '#dcb8b4', things: [{ art: 'adventure/secret-crystal', at: [320, 472], size: 70, lit: true }, { art: 'adventure/cave-stalagmite', at: [338, 268], size: 62 }, { art: 'adventure/cave-stalagmite-2', at: [22, 304], size: 76 }], foot: ['encounter/rock-2', 'plants/fern-2', 'things/stone-3', 'plants/fern', 'encounter/rock', 'things/stone-6'] },
];

// The caverns that lie behind the openings, seen through them (public/art/base/view-cave-*.webp, and heap-*.webp for a dead end), from left to right.
// In every cave the row begins with another one, so nobody finds the way by the picture.
const BEHIND = ['forest', 'fire', 'ice', 'desert', 'water', 'mountain'];
/** The light that falls out of each of them on the ground of the hall (red green blue). */
export const SHINE = { forest: '206 214 140', fire: '246 158 88', ice: '158 204 236', desert: '240 204 132', water: '132 208 206', mountain: '200 178 232' };
export const seenBehind = (cave, many) => Array.from({ length: many }, (_, door) => BEHIND[(cave * 5 + door) % BEHIND.length]);

export const MAZE_TEXT = {
    goal: (needed, all) => `Schaffst du ${needed} von ${all}?`,
    start: 'Welche Höhle ist richtig?',
    count: (now, all) => `Höhle ${now} von ${all}`,
    right: ['Genau, hier geht es weiter!', 'Richtig! Eine Lampe mehr!', 'Stimmt! Weiter hinein!'],
    dead: ['Eine Sackgasse! Schau mal:', 'Hier geht es nicht weiter. Schau mal:'],
    then: (number) => `Wir tragen die ${number}. Tippe die helle Höhle an!`,
    won: (right, all) => `Durch die ganze Höhle! ${right} von ${all} Lampen leuchten.`,
    lost: (right, all, name, needed) => `${right} von ${all} Lampen leuchten. ${name} geht gern noch einmal mit dir hinein. Schaffst du ${needed}?`,
    lostShort: (right, all, needed) => `${right} von ${all} Lampen leuchten. Schaffst du ${needed}?`, // where the bubble is small
};
