// The egg in the nests (rules in src/care/egg.js, the nest in src/hatch/). Owner, 2026-12-27: "Hatching. Eggs need ember." The numbers are a default.

/** embers until it hatches, in so many steps; drain: embers the void takes back in a day, never below the last step; friends: dragons that live with the child before the first egg is found;
 *  first, every: right answers until the first one and until each one after it; crystal, game: embers out of one crystal and for a round of Funkenfluss that is won; dig: crystals for a won Steinschatz;
 *  tooth: days the hatched one keeps its egg tooth. */
export const EGG = { embers: 12, steps: 3, drain: 1, friends: 2, first: 20, every: 60, crystal: 1, game: 3, dig: 2, tooth: 3 };

/** The colour of its shell, by the land it comes from: laid over the pale one, none of them bright. */
export const SHELLS = { fire: '#d6967e', ice: '#cee0ec', water: '#aaced0', desert: '#ecd0a0', forest: '#bec496', mountain: '#bab6b8', sky: '#b0b2d4' };

/** The light in its cavern, as the painting has it: where it comes from, and where the child looks from (x to the right, y up, z to the child), and how bright what it falls on, the sky's side and the ground's side of a thing are. */
export const EGG_LIGHT = { sun: [-0.62, 0.7, 0.2], eye: [-0.16, 0.3, 1], sunLight: [0.62, 0.56, 0.42], sky: [0.5, 0.52, 0.46], ground: [0.3, 0.26, 0.24] };

/** So many embers lost, and the void has crept as high over it as it can. */
export const DARKEST = 3;
/** Where it lies (owner, 2026-12-27: "Eggs in nests ?"): in its cavern in the nest of that number (homes of data/worlds.js). Spots as those of data/rubble.js: instead: who else would live in that nest,
 *  asks: where the dragon stands that asks, gives: where the crystal is laid whose ember goes into the egg, lands: where the hatchling hops to. */
export const EGG_PLACE = { room: 'nest', nest: 1, instead: { x: 0.4, tall: 0.07 }, asks: { x: 0.48, tall: 0.165 }, gives: { x: 0.63, tall: 0.235 }, lands: { x: 0.54, tall: 0.225 } };

export const EGG_TEXT = {
    name: 'Drachenei',
    lost: 'Die Leere hat Wärme mitgenommen. Holen wir sie zurück!',
    steps: ['', 'Schau, feine Adern! Es wächst.', 'Da, ein Schatten! Es bewegt sich!'],
    none: 'Kein Kristall mehr. Beim Graben findest du neue. Oder holen wir Glut?',
    game: 'Funkenfluss',
    later: 'Später',
    won: { dig: 'Juhu! Zwei Kristalle für uns!', ember: 'Juhu! Neue Glut für das Ei!' }, // after a game that brought something for it
    asleep: 'Psst! Alle schlafen, und das Ei träumt.',
    born: (name) => `Hallo! Ich bin ${name}. Darf ich bei dir bleiben?`,
};
