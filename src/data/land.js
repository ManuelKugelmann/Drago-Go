// The endless land behind the garden (src/land/): the earth cut open and seen from the side. What it is made of, what lies in it, and what the child builds.
// A cell is half a metre: a young dragon (1 m, data/sizes.js) is two cells high.

export const CELL_M = 0.5;
/** Rows are counted downwards from the level of the garden's lawn (row 0 is the first cell under it). */
export const LAND = {
    up: 24, // so many cells above the lawn's level can be built on
    down: 40, // below this row lies rock that nobody digs
    earth: [3, 6], // cells of earth under the lawn, least and most; below it clay
    hills: [{ long: 9, high: 2.2 }, { long: 23, high: 1.3 }], // the lawn rises and falls in two slow waves, cells
    level: 5, // so many columns to both sides of the gate the lawn is level, like the garden's
    chunk: 32, // columns kept together in the store
};

/** What lies in the ground in lumps: a box of the land holds at most one, with a cell of earth around it, so two never touch. */
export const LUMPS = {
    box: [6, 5], // columns, rows
    cells: [3, 8], // of one lump, least and most
    // from which row on (under the lawn's level) a kind is found, how often a box holds it (the first that fits wins), and what it is to src/clear/heap.js (data/rubble.js)
    kinds: [
        { look: 'root', from: 1, to: 7, share: 0.22, rubble: 'log' },
        { look: 'fibre', from: 1, to: 9, share: 0.16, rubble: 'reeds' },
        { look: 'vein', from: 16, to: 40, share: 0.2, rubble: 'crystal' },
        { look: 'rock', from: 5, to: 40, share: 0.5, rubble: ['boulder-3', 'boulder-1', 'boulder-2'], larger: [5, 7] }, // from so many cells on it is the next larger kind
    ],
};

/** What is held in the hand and set into the land: `price` is paid from the purse (care/materials.js) and comes back whole when the piece is taken down. */
export const PIECES = {
    earth: { name: 'Erde', price: {} },
    stone: { name: 'Mauerstein', price: { stone: 1 } },
    plank: { name: 'Brett', price: { wood: 1 } },
    ladder: { name: 'Leiter', price: { wood: 1 }, open: true }, // open: a dragon walks through it, and it is no ground
};
export const HELD = ['hand', 'shovel', ...Object.keys(PIECES)]; // the row at the lower edge, in this order
export const HELD_NAMES = { hand: 'Hand: das Land verschieben', shovel: 'Schaufel: graben und abbauen' };

/** From so many pieces on a drag is a sum that the dragon asks for. */
export const SUM_FROM = 6;

export const LAND_WORDS = {
    name: 'Drachenland',
    back: 'Zurück',
    sum: (wide, high) => (high === 1 || wide === 1 ? `${Math.max(wide, high)} in einer Reihe. Wie viele sind das?` : `${wide} breit und ${high} hoch. Wie viele sind das?`),
    count: 'Zähl mit!',
    poor: 'Dafür fehlt noch etwas im Beutel.',
    loose: 'Das hängt in der Luft. Fang am Boden an!',
    deep: 'Tiefer geht es nicht.',
    hello: 'Hier darfst du graben und bauen!',
};
