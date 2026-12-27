// The garden's things as they stand in the endless land (src/land/garden.js): the garden's own pictures (public/art/garden/things/<id>-<look>.webp, where their
// foot lies in them: data/gardenArt.js) in their true size beside the dragon. Each is paid from the one purse and gives all of it back when it is taken away.
import { STEPS } from './garden.js';
import { SIZES } from './sizes.js';

const looksOf = (id) => STEPS.find((step) => step.id === id).looks.map((look) => look.id);
const thing = (id, name, tall, boxes, price, more = {}) => [id, { name, tall, boxes, price, looks: looksOf(id), ...more }];

/** A lantern is SIZES.lantern high; the garden's picture shows it hanging on a post that is so many times as high. */
const POST = 3.45;

/**
 * name: read out. tall: metres from the ground to its top, from data/sizes.js.
 * boxes: the room it takes, in cells (half a metre) from its first column and its foot: [from, up, wide, high]. Those with `up` 0 stand: every column of
 * theirs needs ground under it, all at one height. Nothing else is in that room, and what is free between its boxes stays free (a dragon walks through the arch).
 * price: out of the purse (care/materials.js). small: it may stand on a floor the child built; plant: it grows in earth only.
 * glows: so many cells far it shines in the evening and at night; shines: where its light is, in shares of its picture.
 * plank: it is laid out of planks, end to end, over a ditch: { long: cells one plank is long, least, most: planks of one, thick: metres }. Its boxes are those of
 * the shortest one, a longer one is as wide as it was laid (thing.wide); price is that of one plank; tall: its rail. It is put together out of painted pieces
 * (BRIDGE_ART), in the garden's looks: the garden's own picture shows a bridge from the front, where its fence hides the planks and whoever walks on them.
 */
export const LAND_THINGS = Object.fromEntries([
    thing('lantern', 'Laterne', SIZES.lantern * POST, [[0, 0, 1, 3], [1, 1, 1, 1]], { wood: 2, crystal: 1 }, { small: true, glows: 2.6, shines: [0.78, 0.36] }),
    thing('bench', 'Bank', SIZES.bench, [[0, 0, 2, 1]], { wood: 4 }, { small: true }),
    thing('basket', 'Korb', SIZES.basket, [[0, 0, 1, 1]], { fibre: 3 }, { small: true }),
    thing('nest', 'Nest', SIZES.nest, [[0, 0, 2, 1]], { fibre: 4 }, { small: true }),
    thing('flowers', 'Blumen', SIZES.flowers, [[0, 0, 2, 1]], { fibre: 2 }, { plant: true }),
    thing('bush', 'Blütenbusch', SIZES.bush, [[0, 0, 2, 2]], { fibre: 3, wood: 1 }, { plant: true }),
    thing('berrybush', 'Beerenstrauch', SIZES.berrybush, [[0, 0, 5, 2]], { fibre: 4, wood: 2 }, { plant: true }),
    thing('reeds', 'Schilf', SIZES.reeds, [[0, 0, 2, 3]], { fibre: 3 }, { plant: true }),
    thing('tree', 'Baum', SIZES.tree, [[0, 0, 2, 4], [-4, 3, 10, 7]], { wood: 8, fibre: 4 }, { plant: true }),
    thing('fence', 'Zaun', SIZES.fence, [[0, 0, 6, 2]], { wood: 5 }, { small: true }),
    thing('arch', 'Rosenbogen', SIZES.arch, [[0, 0, 1, 5], [4, 0, 1, 5], [1, 3, 3, 2]], { wood: 4, fibre: 4 }),
    thing('fountain', 'Springbrunnen', SIZES.fountain, [[0, 0, 3, 3]], { stone: 8, crystal: 1 }),
    thing('flag', 'Fahne', SIZES.flag, [[0, 0, 1, 5], [1, 3, 1, 2]], { wood: 2, fibre: 1 }, { small: true }),
    thing('house', 'Häuschen', SIZES.house, [[0, 0, 7, 7]], { wood: 12, stone: 6, fibre: 4 }),
    thing('bridge', 'Steg', SIZES.fence, [[0, 0, 4, 2]], { wood: 2 }, { plank: { long: 2, least: 2, most: 4, thick: SIZES.plankThick } }),
]);

/**
 * The painted pieces a bridge is put together of (land/bridge-painted.js); without them it is drawn (land/bridge.js).
 * fence: the garden's fence (public/art/garden/things/fence-<look>.webp), in px of that picture: high: all of it, which is as high as a fence is tall;
 * posts: [x, wide] of its palings, from top down to foot; rails: [x, wide] of the places where only its two rails are seen; bars: [y, high] of those rails.
 * rail: the fence's look for each look of the bridge; where there is none in that colour, the white one is coloured.
 * board: the plank, cut out of the board of the kit (as in Brückenbauer), in px of that picture: its rim (across wide, down high) keeps its shape and takes
 * corner px of the land ([across, down]); between lies a band of its grain, `band` high, from one of the rows `bands`: no two planks side by side alike.
 */
export const BRIDGE_ART = {
    fence: { high: 153, top: 22, foot: 145, posts: [[94, 26], [155, 26], [212, 27], [382, 26], [443, 26], [500, 27]], rails: [[60, 32], [122, 31], [183, 27], [241, 28], [348, 32], [410, 31], [471, 27], [529, 28]], bars: [[45, 29], [93, 27]] },
    rail: { wood: 'wood', white: 'white', red: 'white' },
    board: { art: 'kit/board', size: 240, across: 30, down: 16, corner: [5, 3.5], band: 44, bands: [50, 118, 84, 152] },
};

/**
 * What is asked when things are set (land/garden-sums.js). single: one thing alone is asked about if it costs so many pieces and more; several at once always.
 * table: no factor is larger than the times tables go; most: the largest number of a sum, by grade (the last one for all grades after it); answers: at the most.
 */
export const THING_SUMS = { single: 10, table: 10, most: [20, 100, 1000], answers: 4 };
/** The materials as the purse reads them out (clear/purse.js), and how one asks for their number. */
export const MATERIAL_WORDS = {
    stone: { name: 'Steine', all: 'Wie viele Steine sind das?', left: 'Wie viele Steine bleiben?' },
    wood: { name: 'Holz', all: 'Wie viel Holz ist das?', left: 'Wie viel Holz bleibt?' },
    crystal: { name: 'Kristalle', all: 'Wie viele Kristalle sind das?', left: 'Wie viele Kristalle bleiben?' },
    fibre: { name: 'Fasern', all: 'Wie viele Fasern sind das?', left: 'Wie viele Fasern bleiben?' },
};
export const THING_WORDS = {
    fit: ({ span, each }) => `Der Platz ist ${span} breit, ein Stück ${each}. Wie viele passen?`,
    cost: ({ many, one, material }) => `${many} Stück, jedes kostet ${one} ${MATERIAL_WORDS[material].name}. ${MATERIAL_WORDS[material].all}`,
    left: ({ have, all, material }) => `Du hast ${have} ${MATERIAL_WORDS[material].name}. Das kostet ${all}. ${MATERIAL_WORDS[material].left}`,
    planks: ({ span, each }) => `Der Steg wird ${span} lang, ein Brett ist ${each} lang. Wie viele Bretter?`,
    boards: ({ many, one, material }) => `${many} Bretter, jedes kostet ${one} ${MATERIAL_WORDS[material].name}. ${MATERIAL_WORDS[material].all}`,
    sum: ({ parts }) => `${parts.slice(0, -1).join(', ')} und ${parts.at(-1)}. Wie viele Stücke zusammen?`,
};

/** Why a thing cannot stand where the child wants it (land/garden.js). */
export const CANNOT = {
    full: 'Hier ist kein Platz dafür.',
    uneven: 'Das braucht ebenen Boden.',
    floor: 'Das ist zu schwer für deinen Boden.',
    earth: 'Das wächst nur in Erde.',
    ditch: 'Ein Steg braucht einen Graben.',
    banks: 'Die Ufer sind nicht gleich hoch.',
    far: 'So weit reichen die Bretter nicht.',
};
