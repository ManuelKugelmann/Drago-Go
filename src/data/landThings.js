// The garden's things as they stand in the endless land (src/land/garden.js): the garden's own pictures (public/art/garden/things/<id>-<look>.webp, where their
// foot lies in them: data/gardenArt.js) in their true size beside the dragon. Each is paid from the one purse and gives all of it back when it is taken away.
import { STEPS } from './garden.js';
import { SIZES } from './sizes.js';

const looksOf = (id) => STEPS.find((step) => step.id === id).looks.map((look) => look.id);
const thing = (id, name, tall, boxes, price, more = {}) => [id, { name, tall, boxes, price, looks: looksOf(id), ...more }];

/** A lantern is SIZES.lantern high; the garden's picture shows it hanging on a post that is so many times as high. */
const POST = 3.45;

/**
 * name: read out. tall: metres from the ground to its top, from data/sizes.js; where that list has no entry yet the number stands here.
 * boxes: the room it takes, in cells (half a metre) from its first column and its foot: [from, up, wide, high]. Those with `up` 0 stand: every column of
 * theirs needs ground under it, all at one height. Nothing else is in that room, and what is free between its boxes stays free (a dragon walks through the arch).
 * price: out of the purse (care/materials.js). small: it may stand on a floor the child built; plant: it grows in earth only.
 * glows: so many cells far it shines in the evening and at night; shines: where its light is, in shares of its picture.
 */
export const LAND_THINGS = Object.fromEntries([
    thing('lantern', 'Laterne', SIZES.lantern * POST, [[0, 0, 1, 3], [1, 1, 1, 1]], { wood: 2, crystal: 1 }, { small: true, glows: 2.6, shines: [0.78, 0.36] }),
    thing('bench', 'Bank', SIZES.bench, [[0, 0, 2, 1]], { wood: 4 }, { small: true }),
    thing('basket', 'Korb', SIZES.basket, [[0, 0, 1, 1]], { fibre: 3 }, { small: true }),
    thing('nest', 'Nest', SIZES.nest, [[0, 0, 2, 1]], { fibre: 4 }, { small: true }),
    thing('flowers', 'Blumen', 0.45, [[0, 0, 4, 1]], { fibre: 2 }, { plant: true }),
    thing('bush', 'Blütenbusch', SIZES.bush, [[0, 0, 2, 2]], { fibre: 3, wood: 1 }, { plant: true }),
    thing('berrybush', 'Beerenstrauch', 0.7, [[0, 0, 5, 2]], { fibre: 4, wood: 2 }, { plant: true }),
    thing('reeds', 'Schilf', 0.9, [[0, 0, 2, 2]], { fibre: 3 }, { plant: true }),
    thing('tree', 'Baum', SIZES.tree, [[0, 0, 2, 4], [-4, 3, 10, 7]], { wood: 8, fibre: 4 }, { plant: true }),
    thing('fence', 'Zaun', 0.6, [[0, 0, 5, 2]], { wood: 5 }, { small: true }),
    thing('arch', 'Rosenbogen', SIZES.arch, [[0, 0, 1, 5], [4, 0, 1, 5], [1, 3, 3, 2]], { wood: 4, fibre: 4 }),
    thing('fountain', 'Springbrunnen', 0.8, [[0, 0, 2, 2]], { stone: 8, crystal: 1 }),
    thing('flag', 'Fahne', 1.3, [[0, 0, 1, 3], [1, 2, 1, 1]], { wood: 2, fibre: 1 }, { small: true }),
    thing('house', 'Häuschen', SIZES.house, [[0, 0, 8, 7]], { wood: 12, stone: 6, fibre: 4 }),
]);

/** Why a thing cannot stand where the child wants it (land/garden.js). */
export const CANNOT = {
    full: 'Hier ist kein Platz dafür.',
    uneven: 'Das braucht ebenen Boden.',
    floor: 'Das ist zu schwer für deinen Boden.',
    earth: 'Das wächst nur in Erde.',
};
