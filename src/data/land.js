// The endless land behind the garden (src/land/): the earth cut open and seen from the side. What it is made of, what lies in it, and what the child builds.
// A cell is half a metre: a young dragon (1 m, data/sizes.js) is two cells high.

/** px of a cell on the screen: a cell is what is tapped. */
export const CELL_PX = 48;

/** Rows are counted downwards from the level of the garden's lawn (row 0 is the first cell under it). */
export const LAND = {
    up: 24, // so many cells above the lawn's level can be built on
    down: 40, // below this row lies rock that nobody digs
    earth: [3, 6], // cells of earth under the lawn, least and most; below it clay
    depths: [{ long: 4.3, share: 0.6 }, { long: 9.7, share: 0.4 }], // the earth is deeper and shallower in two slow waves (columns; share of the way from half a cell over the least to half a cell under the most)
    hills: [{ long: 9, high: 2.2 }, { long: 23, high: 1.3 }], // the lawn rises and falls in two slow waves, cells
    level: 5, // so many columns to both sides of the gate the lawn is level, like the garden's
    chunk: 32, // columns kept together in the store
};

/** The painted places whose colours lie on the dragon (data/surroundings.js): on the lawn the garden's meadow, under it a cave of earth. */
export const SEEN_IN = { above: 'meadow', below: 'cave-forest' };

/** The natural ground is drawn as clods (land/clods.js). push: how far the point of a cell lies from its middle at most, in cells: with more than this two cells
 *  above or beside one another share an edge too short for a dug way, and those that meet at a corner one too long. */
export const CLODS = { push: 0.22 };

/** What lies in the ground in lumps: a box of the land holds at most one, with a cell of earth around it, so two never touch. */
export const LUMPS = {
    box: [6, 5], // columns, rows
    cells: [3, 8], // of one lump, least and most
    // from which row on (under the lawn's level) a kind is found, how often a box holds it (the first that fits wins), and what it is to src/clear/heap.js (data/rubble.js)
    kinds: [
        { look: 'root', from: 1, to: 7, share: 0.22, rubble: 'log' },
        { look: 'fibre', from: 1, to: 9, share: 0.16, rubble: 'reeds' },
        { look: 'vein', from: 16, to: 40, share: 0.05, rubble: 'crystal' }, // crystal is the scarce one: about as many veins as roots, and they lie deep
        { look: 'rock', from: 5, to: 40, share: 0.5, rubble: ['boulder-3', 'boulder-1', 'boulder-2'], larger: [5, 7] }, // from so many cells on it is the next larger kind
    ],
};

/** What is held in the hand and set into the land: `price` is paid from the purse (care/materials.js) and comes back whole when the piece is taken down. */
export const PIECES = {
    earth: { name: 'Erde', price: {} },
    stone: { name: 'Mauerstein', price: { stone: 1 } },
    plank: { name: 'Brett', price: { wood: 1 } },
    thatch: { name: 'Strohdach', price: { fibre: 1 } },
    ladder: { name: 'Leiter', price: { wood: 1 }, open: true }, // open: a dragon walks through it, and it is no ground
    lamp: { name: 'Kristalllampe', price: { crystal: 1 }, open: true, glows: 2.6 }, // glows: so many cells far it shines in the evening and at night
};
export const HELD = ['hand', 'shovel']; // always in the row at the lower edge, first
/** What else lies in the row, a page at a time: pieces of PIECES and the garden's things (data/landThings.js). The last place of the row turns the page. */
export const HELD_PAGES = [
    ['earth', 'stone', 'plank', 'thatch', 'ladder'],
    ['lamp', 'lantern', 'bench', 'basket', 'nest'],
    ['flowers', 'bush', 'berrybush', 'reeds', 'tree'],
    ['fence', 'arch', 'fountain', 'flag', 'house'], ['bridge'],
];
export const HELD_NAMES = { hand: 'Handschuh: das Land verschieben', spyglass: 'Fernrohr: das Land von weitem ansehen', shovel: 'Schaufel: graben und abbauen', turn: 'Blättern: andere Dinge' };
/** The step back that only shows: the glove's place holds a spyglass too. near: how large the land is seen with it; ms: the flight there and back;
 *  pinch: two fingers that come so much nearer to one another (or as much apart) do the same. Seen from far there is always land in the window:
 *  lawn: the lawn's level lies no lower than this share of the free height (down to the row of things); rock: the rock nobody digs fills no more than this share of it. */
export const FAR = { near: 0.5, ms: 320, pinch: 0.75, lawn: 0.8, rock: 0.33 };
/** A piece that is dragged to the rim of the window pulls the land along: from `edge` px before the rim, at up to `pace` px a second. */
export const PULL = { edge: 44, pace: 420 };
/** The painted pictures of things (public/art/); without them they are drawn by code (land/things.js). */
export const PICTURES = { hand: 'land/glove', spyglass: 'land/spyglass', shovel: 'land/shovel', lamp: 'land/lamp', ladder: 'land/ladder' };
/** What stands in a single cell of the land, a whole cell wide: a piece of ladder that goes on, its upper end, the lamp. */
export const STANDING = { ladder: 'land/ladder-goes-on', ladderEnd: 'land/ladder-ends', lamp: 'land/lamp' };

/** A wall of so many pieces and more, at least two wide and two high, is a sum that the dragon asks for, from this grade on; before it the wall is counted together.
 *  A wall wider or higher than SUM_MOST is beyond the times tables: it is built without a question. */
export const SUM_FROM = 6, SUM_GRADE = 2, SUM_MOST = 10;
/** What is asked about a wall, in turn, so the same wall is never the same question twice in a row. */
export const SUM_KINDS = ['all', 'rows', 'each'];

/**
 * How everything is drawn: fill: its colour, rim: the darker tone at its free edges, marks: small spots of this colour in it where it has no painted tile.
 * tile: a painting that repeats without a seam (public/art/), drawn `wide` px wide and toned to `fill` (land/tiles.js); plain: it keeps its own colours.
 * back: the wall of earth that stays where something was dug away, the soil at about half its light; lawn: the green on top, in the tones of the garden's lawn (garden/lawn.webp), blades: of its grass.
 */
export const LOOKS = {
    back: { fill: '#46331f', tile: { art: 'land/earth', wide: 800 } },
    deep: { fill: '#4d4a52', rim: '#3b3840', marks: '#5d5a63', tile: { art: 'dig/granite', wide: 300 } },
    clay: { fill: '#a06f4b', rim: '#7d5234', marks: '#b98a63', tile: { art: 'dig/sandstone', wide: 340 } },
    earth: { fill: '#7b593a', rim: '#5a3f28', marks: '#8f6c4b', tile: { art: 'land/earth', wide: 800, plain: true } }, // a large tile: the same root comes back only after many cells
    lawn: { fill: '#90a86d', rim: '#748e5e', blades: ['#66804f', '#748e5e', '#7d9763', '#90a86d', '#a0b47e'] },
    rock: { fill: '#a39c8e', rim: '#6f695f', marks: '#bdb6a8', tile: { art: 'dig/gravel', wide: 220 } },
    root: { fill: '#8d6a45', rim: '#5a4029', marks: '#a5825b', tile: { art: 'land/root', wide: 220, plain: true } },
    vein: { fill: '#c3c6dc', rim: '#8184a8', marks: '#eceefa', tile: { art: 'land/vein', wide: 200, plain: true } }, // its crystals stay lighter than the rock around them
    fibre: { fill: '#8c9a4e', rim: '#56642c', marks: '#a9b76a', tile: { art: 'land/fibre', wide: 220, plain: true } },
    stone: { fill: '#aaa396', rim: '#746d62', marks: '#8f887c', joint: '#6a6156' }, // hewn stones, one a cell, drawn: a painted wall has courses of its own, which are no cells
    plank: { fill: '#b88a56', rim: '#7d5a34', marks: '#9c7143', joint: '#6e4a28', tile: { art: 'land/plank', wide: 192, plain: true } }, // eight boards, half a cell each: their joints fall on the cells
    thatch: { fill: '#d2b25c', rim: '#96782f', marks: '#b3913f', joint: '#8a6c2a', tile: { art: 'land/thatch', wide: 220, plain: true } },
    ladder: { fill: '#9c7143', rim: '#6b4a26' },
    lamp: { fill: '#dfe3fb', rim: '#8184a8', glow: '#ffe9a6' },
    ghost: { dig: '#fff6d8', set: '#ffffff' },
};
/**
 * What is built is a net of four-sided pieces, one for a cell, no two alike, so that "4 rows of 6" can be counted: between two of them the joint shows
 * (LOOKS[kind].joint). gap: how much of a cell's side the joint takes at each side; tints: the tones a piece may have over its material, by its place
 * in the net (one piece in so many and one keeps the material's own); edge: px of light along its upper and left side and of shade along the others,
 * and hatch: so many short strokes on it, both where no painting gives it a body.
 */
export const BLOCKS = {
    stone: { gap: 0.035, tints: ['rgb(86 98 114 / 0.2)', 'rgb(176 130 82 / 0.17)', 'rgb(44 34 26 / 0.13)'], edge: 2.5, hatch: 2 }, // greyer, warmer, a little darker
    plank: { gap: 0.022, tints: ['rgb(40 30 22 / 0.06)', 'rgb(255 250 240 / 0.06)'] },
    thatch: { gap: 0.018, tints: ['rgb(40 30 22 / 0.05)', 'rgb(255 250 240 / 0.05)'] },
};

/**
 * Behind the land: the garden's sky, its two rows of trees and its lawn with the wall. slow: how much of the land's way a row goes along; tall: cells;
 * foot: cells its lower edge lies under the lawn's level; squeeze: of its width, so the two rows never repeat together.
 * lawn: a strip of the garden's wall and lawn that repeats; behind: the row whose feet it covers; edge: the share of its height above its wall;
 * over: cells the wall's top stands over that row's foot; below it its lowest colour goes on, as grass: the light and dark of a tile in that colour,
 * wide: px, strong: how much of its light and dark is left, snow: how much while snow lies, fades: px under the strip over which it comes.
 * snow: how the trees and the lawn stand in snow: so much of their colour is left, and so much of the veil lies over them. In winter (kit/winter.js) the rows and the lawn are what their `winter` says:
 * pictures painted in snow (the wall with a cap of snow, so with more air over it), under the light of the hour only.
 */
export const BEHIND = {
    sky: { art: 'garden/sky', winter: { art: 'garden/snow/sky' } },
    far: { art: 'garden/trees-far', winter: { art: 'garden/snow/trees-far' }, slow: 0.1, tall: 4.2, foot: 0.4, squeeze: 0.8 },
    near: { art: 'garden/trees', winter: { art: 'garden/snow/trees' }, slow: 0.22, tall: 6, foot: 1.2 },
    rows: ['far', 'near'],
    lawn: { art: 'land/garden-wall', behind: 'near', slow: 0.22, tall: 3.4, edge: 0.0125, over: 2.3, winter: { art: 'land/garden-wall-snow', tall: 3.57, edge: 0.0595 }, grass: { art: 'map/ground/meadow', wide: 320, strong: 0.5, snow: 0.15, fades: 80 } },
    snow: { colour: 0.3, veil: 'rgb(228 235 246)', share: 0.35 },
};
/** How deep the ground gets darker, and by how much at most. */
export const DEPTH = { rows: 40, dark: 0.34 };
/** Sky and the ground under the two rows, by the hour (map/life.js): [top, bottom], far, near; what is seen where the pictures are missing. */
export const SKIES = {
    day: { sky: ['#8fcdf0', '#e4f4e6'], hills: ['#a9cdb0', '#8fb98a'] },
    dusk: { sky: ['#6f7fb8', '#f6c79a'], hills: ['#a48a8c', '#86806a'] },
    night: { sky: ['#141d3c', '#39456e'], hills: ['#2a3757', '#26384a'] },
};

export const LAND_WORDS = {
    name: 'Drachenland',
    place: 'Das Land. Hier gräbst und baust du.',
    back: 'Zurück',
    sums: {
        all: ({ wide, high }) => `${wide} breit und ${high} hoch. Wie viele sind das?`,
        rows: ({ wide, many }) => `${many} Stück, ${wide} in jeder Reihe. Wie viele Reihen?`,
        each: ({ high, many }) => `${many} Stück in ${high} Reihen. Wie viele in jeder Reihe?`,
    },
    count: 'Zähl mit!',
    counted: (wide, high) => (high > 5 ? `${high} mal ${wide} = ${wide * high}` : `${Array(high).fill(wide).join(' + ')} = ${wide * high}`),
    poor: 'Dafür fehlt noch etwas im Beutel.',
    loose: 'Das hängt in der Luft. Fang am Boden an!',
    stands: 'Darauf steht noch etwas.',
    deep: 'Tiefer geht es nicht.',
};
