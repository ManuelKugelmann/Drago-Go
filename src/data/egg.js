// The egg in the nests (rules in src/care/egg.js, the nest in src/hatch/). Owner, 2026-12-27: "Hatching. Eggs need ember." The numbers are a default.

/** embers until it hatches, in so many steps; drain: embers the void takes back in a day, never below the last step; friends: dragons that live with the child before the first egg is found;
 *  first, every: right answers until the first one and until each one after it; crystal, game: embers out of one crystal and for a round of Funkenfluss that is won; dig: crystals for a won Steinschatz. */
export const EGG = { embers: 12, steps: 3, drain: 1, friends: 2, first: 20, every: 60, crystal: 1, game: 3, dig: 2 };

/** The colour of its shell, by the land it comes from: laid over the pale one, none of them bright. */
export const SHELLS = { fire: '#d6967e', ice: '#cee0ec', water: '#aaced0', desert: '#ecd0a0', forest: '#bec496', mountain: '#bab6b8', sky: '#b0b2d4' };

/** So many embers lost, and the void has crept as high over it as it can. */
export const DARKEST = 3;
/** Where it lies in its cavern: a spot as those of data/rubble.js. */
export const EGG_PLACE = { room: 'nest', x: 0.5, tall: 0.2 };

export const EGG_TEXT = {
    name: 'Drachenei',
    lost: 'Die Leere hat Wärme mitgenommen. Holen wir sie zurück!',
    steps: ['', 'Da, ein Knacks in der Schale!', 'Noch ein Riss. Es bewegt sich!'],
    none: 'Kein Kristall mehr. Beim Graben findest du neue. Oder holen wir Glut?',
    game: 'Funkenfluss',
    later: 'Später',
    won: { dig: 'Juhu! Zwei Kristalle für uns!', ember: 'Juhu! Neue Glut für das Ei!' }, // after a game that brought something for it
    asleep: 'Psst! Alle schlafen, und das Ei träumt.',
    born: (name) => `Hallo! Ich bin ${name}. Darf ich bei dir bleiben?`,
};
