// The endless land behind the garden (src/land/): the earth cut open and seen from the side. What it is made of, what lies in it, and what the child builds.
// A cell is half a metre: a young dragon (1 m, data/sizes.js) is two cells high.
import { backdropOf } from './backdrops.js';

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

/** The shovel (land/carve.js) and what it leaves (land/field.js). blade: half its width, cells: so a way that is dug is one cell wide at least, wherever it goes along; roomy: a cell that is gone counts as room for the dragon when so much of it is open; uneven: how much wider and narrower it is
 *  in places, a share, uneasy: how often that changes, times a cell. fine: points of the net along a cell; far: cells, so far from an edge its points know how far. */
export const DIG = { blade: 0.75, roomy: 0.8, uneven: 0.09, uneasy: 0.9, fine: 4, far: 0.375 };

/** How holes look (land/hollows.js). crumb: smaller ones and smaller rests of ground in them are not drawn, cells. shade: the ground's own shape on the wall behind it, one over the other; edge: the hole's shape on the
 *  ground round it: [px to the right, px further down, colour]. Further down it lies on the floors, further up on what hangs over.
 *  beyond: the shade on the lawn that is seen over an open hole, so that it lies behind it; lip: the shade under its edge, on the wall: [px further down, colour]. */
export const HOLLOW = {
    crumb: 0.12,
    shade: [[3, 4, 'rgb(12 6 3 / 0.3)'], [5, 9, 'rgb(12 6 3 / 0.2)'], [7, 15, 'rgb(12 6 3 / 0.15)'], [9, 23, 'rgb(12 6 3 / 0.1)'], [-3, -2, 'rgb(12 6 3 / 0.16)']],
    edge: [[-2, -11, 'rgb(36 20 10 / 0.1)'], [-1, -6, 'rgb(36 20 10 / 0.16)'], [-1, -2, 'rgb(36 20 10 / 0.45)'], [1, 13, 'rgb(244 206 150 / 0.07)'], [1, 7, 'rgb(244 206 150 / 0.1)'], [1, 3, 'rgb(250 216 164 / 0.26)']],
    beyond: [[-14, 'rgb(22 30 16 / 0.07)'], [-11, 'rgb(22 30 16 / 0.08)'], [-8, 'rgb(22 30 16 / 0.1)'], [-5, 'rgb(22 30 16 / 0.12)'], [-3, 'rgb(22 30 16 / 0.12)'], [-1, 'rgb(22 24 12 / 0.14)']],
    lip: [[3, 'rgb(12 6 3 / 0.4)'], [8, 'rgb(12 6 3 / 0.22)'], [15, 'rgb(12 6 3 / 0.14)'], [24, 'rgb(12 6 3 / 0.1)']],
};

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
    stone: { name: 'Mauer', price: { stone: 1 } },
    plank: { name: 'Brett', price: { wood: 1 } },
    thatch: { name: 'Strohdach', price: { fibre: 1 } },
    ladder: { name: 'Leiter', price: { wood: 1 }, open: true }, // open: a dragon walks through it, and it is no ground
    lamp: { name: 'Kristalllampe', price: { crystal: 1 }, open: true, glows: 2.6 }, // glows: so many cells far it shines in the evening and at night
};
/**
 * Beams from point to point, beside what is built in cells (land/beams.js): one runs from the middle of one cell's floor to the middle of another's.
 * price: as the row of things shows it: a piece of wood for every `each` cells that were begun; most: cells one is long at the most; wide: cells it is thick.
 * Whether all that hangs together holds is tried out (games/builder/truss.js): settle: seconds under its own weight and the dragon's; sag: cells a joint may give way and still hold.
 * grip: so far from the middle of a cell the shovel taps a beam may lie and is taken, cells. asks: from which class on the dragon asks each of its sums (land/beam-sums.js), from: pieces of wood from which one is asked about.
 */
export const BEAMS = { name: 'Balken', price: { wood: 1 }, most: 6, each: 2, wide: 0.2, settle: 2, sag: 0.12, grip: 0.75, asks: { wood: 2, rest: 3, slant: 9 }, from: 2 };
export const HELD = ['hand', 'shovel']; // always in the row at the lower edge, first
/** What else lies in the row, a page at a time: pieces of PIECES and the garden's things (data/landThings.js). The last place of the row turns the page. */
export const HELD_PAGES = [
    ['earth', 'stone', 'plank', 'thatch', 'ladder'],
    ['beam', 'bridge'],
    ['lamp', 'lantern', 'bench', 'basket', 'nest'],
    ['flowers', 'bush', 'berrybush', 'reeds', 'tree'],
    ['fence', 'arch', 'fountain', 'flag', 'house'],
];
export const HELD_NAMES = { hand: 'Handschuh: das Land verschieben', spyglass: 'Fernrohr: das Land von weitem ansehen', shovel: 'Schaufel: graben und abbauen', beam: 'Balken: von Punkt zu Punkt ziehen', turn: 'Blättern: andere Dinge' };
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
    root: { fill: '#8d6a45', rim: '#5a4029', marks: '#a5825b', fringe: 'roots', strands: ['#785b40', '#8f6f4d', '#a07e5a', '#b08c65'], tile: { art: 'land/root', wide: 220, plain: true } },
    vein: { fill: '#c3c6dc', rim: '#8184a8', marks: '#eceefa', tile: { art: 'land/vein', wide: 200, plain: true } }, // its crystals stay lighter than the rock around them
    fibre: { fill: '#8c9a4e', rim: '#3d4a24', marks: '#a9b76a', fringe: 'grass', strands: ['#4d6130', '#5f7539', '#758a45', '#8b9b52', '#93874a'], tile: { art: 'land/fibre', wide: 220, plain: true } },
    stone: { fill: '#aaa396', rim: '#746d62', marks: '#8f887c', joint: '#4d443b', tile: { art: 'land/wall', wide: 300, plain: true } }, // masonry: the painting is the face of its stones, the joints are drawn by the land (land/built/masonry.js)
    plank: { fill: '#b88a56', rim: '#5c3a1f', marks: '#9c7143', joint: '#4c2f1a', tile: { art: 'land/plank', wide: 192, plain: true } }, // eight boards, half a cell each: their joints fall on the cells
    thatch: { fill: '#d2b25c', rim: '#7a5526', marks: '#b3913f', joint: '#5a4018', tile: { art: 'land/thatch', wide: 220, plain: true } },
    ladder: { fill: '#9c7143', rim: '#6b4a26' },
    lamp: { fill: '#dfe3fb', rim: '#8184a8', glow: '#ffe9a6' },
    ghost: { dig: '#fff6d8', set: '#ffffff' },
};
/**
 * What is built looks as people build it (src/land/built/), and one building is one piece: stone is masonry, two courses to a cell, whose stones run on over the cells'
 * edges; boards run on, too, between posts and beams; straw is one roof with a ridge. light, shade: how strong the strokes of both are on a piece; tints: the tones a piece may have over
 * its material (one piece in so many and one keeps the material's own).
 */
export const BLOCKS = {
    stone: { light: 0.34, shade: 0.26, tints: ['rgb(86 98 114 / 0.2)', 'rgb(176 130 82 / 0.17)', 'rgb(44 34 26 / 0.13)'] }, // greyer, warmer, a little darker
    plank: { light: 0.3, shade: 0.2, tints: ['rgb(60 32 14 / 0.2)', 'rgb(255 236 196 / 0.18)', 'rgb(120 104 84 / 0.2)'] },
    thatch: { light: 0.3, shade: 0.3, tints: [] }, // one roof, one tone
};

/**
 * Behind the land: the valley that lies behind the garden (data/backdrops.js), the garden's two rows of trees and its lawn with the wall. slow: how much of the land's way a row goes along; tall: cells;
 * foot: cells its lower edge lies under the lawn's level; squeeze: of its width, so the two rows never repeat together.
 * through: so much of the sun's own light by night: it stands behind the trees here, and all of it would be white patches in the gaps between them.
 * lawn: a strip of the garden's wall and lawn that repeats; behind: the row whose feet it covers; edge: the share of its height above its wall;
 * over: cells the wall's top stands over that row's foot; below it its lowest colour goes on, as grass: the light and dark of a tile in that colour,
 * wide: px, strong: how much of its light and dark is left, fades: px under the strip over which it comes.
 */
export const BEHIND = {
    sky: { art: backdropOf('land').far, sun: backdropOf('land').sun, through: 0.4 },
    far: { art: 'garden/trees-far', slow: 0.1, tall: 4.2, foot: 0.4, squeeze: 0.8 },
    near: { art: 'garden/trees', slow: 0.22, tall: 6, foot: 1.2 },
    rows: ['far', 'near'],
    lawn: { art: 'land/garden-wall', behind: 'near', slow: 0.22, tall: 3.55, edge: 0.054, over: 2.3, grass: { art: 'map/ground/meadow', wide: 320, strong: 0.5, fades: 80 } },
};
/** How deep the ground gets darker, and by how much at most. */
export const DEPTH = { rows: 40, dark: 0.34 };
/** Sky and the ground under the two rows, by the hour (map/life.js): [top, bottom], far, near; what is seen where the pictures are missing. */
export const SKIES = {
    day: { sky: ['#dfe6cd', '#f4f0d8'], hills: ['#a9cdb0', '#8fb98a'] },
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
/** Why a beam cannot lie where the child drew it (land/beams.js), and what the dragon asks about one (land/beam-sums.js). */
export const BEAM_WORDS = {
    drag: 'Zieh den Balken von einem Punkt zum anderen.',
    far: 'So lang ist kein Balken.',
    twice: 'Da liegt schon ein Balken.',
    through: 'Da ist etwas im Weg.',
    loose: 'Ein Balken braucht Halt: am Boden, auf einer Mauer oder an einem Balken.',
    falls: 'Das hält nicht. Stütz es ab!',
    sums: {
        wood: ({ long, each }) => `Der Balken wird ${long} lang. Ein Holz reicht für ${each}. Wie viel Holz brauchst du?`,
        slant: ({ across, up }) => `Der Balken geht ${across} zur Seite und ${up} nach oben. Wie lang wird er?`,
    },
};
