// The places where a dragon is met, as cards at real depths. Lengths are the world's own units: the dragon is about 2
// high, the floor is y = 0, the child looks straight along -z; with the child the dragon stands at 0, 0, 0.
// The painting behind it all (art and floor line in scenes.js) lies on the floor and on a far wall.

import { DUSKS, DUSK_THINGS, NIGHTS } from './light.js';

export const STAGE = {
    eye: [0, 1.75, 8],
    lean: { flat: 0.055, deep: 0.11 }, // how far the eye moves to a side, as a share of what the screen shows; farther where the painting has depth of its own
    wall: -13, // z of the far wall
    tallest: 5, // so much of the wall's side is always painted, above the dragon's feet
    lowest: -2.2, // and so much of it below them
    far: [0.25, 0, -7.5], // where a dragon looks back from after it has run off; where no stone lies for it, x is the middle between the two hides (gapMiddle in encounter/room.js)
};

// hides: two things to hide behind (left, right). stones: what lies there to stand on. cards: what else stands there. flat: what stands there only while the painting has no depth of
// its own (public/art/deep/). tufts: things run out into the ground in tufts, as in grass, but for those that are wet: they stand in water; else softly. wide: it has a painting for wide windows, too (public/art/deep/<place>-wide*).
// art: picture in public/art/, x and z of its foot, height. below: how much of it, as a share, lies lower than the floor. side: -1 or 1 instead of x – it stands at that edge of the screen.
const tuft = (side, art = 'encounter/grass', height = 0.8) => ({ art, side, z: 2.2, height });
// On a wide screen the painting goes on mirrored. seam: -1 or 1 instead of x – it stands on the left or right line where that begins and hides
// the doubles; on a phone held upright only its outer part looks in at the edge.
const seam = (side, art, z, height) => ({ art, seam: side, z, height });
// It stands nearer to the child than the dragon's toes and covers them a little: the dragon is in the place, not in front of it.
const byFeet = (x, art = 'encounter/grass', height = 0.3) => ({ art, x, z: 0.22, height });
// far: the depth it runs off to, where something is painted at the one of STAGE.
// sees: in thick fog one sees at least so far in the upright painting, where near trunks would else stand before a blank wall (encounter/light.js).
// footing: the ground carries nothing; what the dragon wishes for stands on flat stones of its own (scene3d/props.js), like the first of `stones`.
// leaps: spots of the dragon's (encounter/roam.js) it does not come to on foot, for there is water, glowing rock or air before them: it leaps there, and from there. With `footing` it leaps everywhere.
// To stand on: the painting of a flat stone, laid down as a real one (scene3d/slab.js). x, z: the middle of its upper side; wide: at its front
// edge; top: so much of the painting's height, from above, shows the upper side.
const stone = (x, z) => ({ art: 'encounter/stone-flat', x, z, wide: 1.7, top: 0.7 });
// sun: where the painter's light comes from, [right, up, towards the child]; when the hour has another one, the painted things are lit anew by their
// shape (public/art/deep/<place>-*-shape). forms: how much of that, how strong and how small the shine on what is smooth.
// glows: what shines near by and lights the place and all that stands in it, three at most: { at: [x, y, z], color, strength, reach }.
// drift: what lies up against the foot of those things (at): sand the wind has blown there, or the water they stand in. high, wide: as shares of them; aside: so much of their
// width it lies towards the left. dark: the tone of all shadows on the ground, where the usual one
// does not suit its colour (scene3d/shadow.js).
// shade: a card stands in the shade of the place: so much of the red, green and blue light reaches it.
const WATERLINE = { art: 'encounter/waterline', at: ['encounter/rock', 'encounter/rock-snow', 'encounter/stone-flat'], high: 0.32, wide: 1.25, aside: 0 }; // the same rock with snow on it stands in the same water
const WOODS = [0.62, 0.68, 0.7], GLADE = [0.86, 0.82, 0.68]; // GLADE: where the sun comes in between the trunks
// tone: the same as long as no snow lies there, which would take on that colour: things of the forest, grass between the walls of the town as dull as the leaves on them, bush and grass of the mountain as warm as its slopes.
const ALLEY = [0.92, 0.78, 0.88], SLOPE = [1.06, 0.95, 0.74], SPRUCE = [0.8, 0.8, 0.62];
const SNOW_BUSH = 'adventure/snow-bush'; // the berry bush with snow on it; its picture is a square with sky above, so it is taller for the same bush
/** The things with berries on them: touched, they are the basket (encounter/bush.js). */
export const BEARS_BERRIES = ['encounter/berry-bush', 'encounter/berry-tub', 'encounter/berry-tub-snow', SNOW_BUSH];
/** What stands there instead while snow lies; null: it has withered or is harvested. taller: how much higher its picture is. On all the rest snow is laid (kit/snow.js). */
export const IN_SNOW = {
    ...Object.fromEntries(['encounter/flowers', 'encounter/poppies', 'encounter/barley-low', 'garden/plant-1', 'garden/plant-2', 'garden/plant-3', 'garden/plant-4'].map((art) => [art, null])),
    'encounter/bush': { art: 'encounter/bush-snow' }, 'encounter/berry-bush': { art: SNOW_BUSH, taller: 1.34 }, 'encounter/barley': { art: SNOW_BUSH, taller: 1.2 },
    'encounter/berry-tub': { art: 'encounter/berry-tub-snow' }, 'encounter/well': { art: 'encounter/well-snow', taller: 338 / 330 }, 'encounter/haystack': { art: 'encounter/haystack-snow', taller: 283 / 275 }, 'encounter/rock': { art: 'encounter/rock-snow', taller: 299 / 285 }, 'encounter/rock-2': { art: 'adventure/snow-rock-2' }, 'encounter/rock-3': { art: 'adventure/snow-rock-3' },
    'sprites/tree-fir': { art: 'adventure/snow-fir' }, 'sprites/tree-spruce': { art: 'adventure/snow-fir-2' }, 'sprites/tree-oak': { art: 'sprites/tree-oak-bare' },
};
export const REEDS = ['encounter/reeds', 'encounter/reeds-2', 'garden/things/reeds-green'], STRAW = ['encounter/grass', ...REEDS]; // straw-coloured then, with a little snow at the foot; reeds are so without snow, too, and half of it in autumn
/** After summer, without snow: grass where something was in blossom, a bush where the corn stood (its picture has a poppy in it). */
export const PAST_BLOOM = { ...Object.fromEntries(Object.keys(IN_SNOW).filter((art) => !IN_SNOW[art]).map((art) => [art, 'encounter/grass'])), 'encounter/barley': 'encounter/bush' };
/** In a winter without snow: a tree without its leaves (scripts/bare-oak.py). */
export const LEAFLESS = { 'sprites/tree-oak': 'sprites/tree-oak-bare' };
/** Paintings with blossoms in them: from autumn on the picture of the same name and `-bare` lies over those (encounter/blossoms.js, scripts/after-bloom.py, after-lilies.py). */
export const BARE = [...['meadow-wide', 'meadow-valley-wide', 'meadow-trees-wide', 'meadow-peaks-wide', 'mountain-wide', 'river-wide', 'town-wide', 'town', 'field-wide', 'field', 'water-wide'].map((name) => `deep/${name}-behind`), 'deep/water-near', 'deep/water-wide-near', 'sort/meadow', 'sort/meadow-wide'];
/** Paintings with trees that stand bare in winter: where in them the picture of the same name and `-boughs` lies then, [left, top, width, height] in points of the painting (scripts/build-meadows.py writes and tells it). */
export const BOUGHS = { 'deep/meadow-trees-wide-behind': [784, 408, 928, 256] };
const NEAREST = [[76, 1164, 34], [142, 1192, 32], [66, 1247, 38], [165, 1239, 30], [525, 1206, 32], [657, 1186, 29], [714, 1161, 34], [619, 1241, 36], [696, 1258, 38]];
/** Blossoms that are cut out for themselves in a near layer, circles in points of the picture [x, y, how far]: they are taken out, the meadow goes on behind them. What is in BARE, too, has something else in the same circles: pads and stems where water lilies were. */
export const PICKED = {
    'deep/meadow-near': NEAREST, 'deep/river-near': NEAREST,
    'deep/water-near': [[60, 1096, 74], [163, 1006, 64], [130, 1064, 24], [57, 872, 18], [6, 1002, 20], [218, 914, 30], [594, 944, 46], [532, 1000, 36], [650, 1098, 78]],
    'deep/water-wide-near': [[1149, 1088, 66], [1248, 998, 54], [798, 980, 24], [976, 1002, 16], [1034, 1001, 19], [1141, 872, 17], [1086, 1008, 12], [2606, 1065, 26]],
};
export const PAINTED_SUN = [-0.45, 0.6, 0.66], FORMS = { deep: 0.8, sheen: 0.04, gloss: 10 };
export const PLACES = {
    forest: {
        wide: true,
        tufts: true,
        sees: 95,
        light: { night: NIGHTS.wood },
        hides: [{ art: 'encounter/bush', x: -1.2, z: -1.7, height: 1.55, tone: WOODS }, { art: 'encounter/rock', x: 1.25, z: -3, height: 1.75, tone: GLADE }],
        cards: [{ ...tuft(-1), shade: WOODS }, tuft(1, 'garden/plant-3', 1.2), { ...byFeet(-0.5, 'encounter/grass', 0.36), shade: WOODS }, { ...byFeet(0.16, 'encounter/rock-2', 0.17), tone: WOODS }],
        flat: [seam(-1, 'sprites/bush-tall', 0.6, 1.3), seam(-1, 'encounter/rock-3', 2.6, 0.75), seam(1, 'sprites/bush-wide', 0.2, 1.2), seam(1, 'garden/plant-3', 2.4, 1.2), { art: 'sprites/tree-oak', x: -2.6, z: -6.5, height: 6 }, { art: 'sprites/tree-fir', x: 2.5, z: -5.6, height: 6.4 }, { art: 'sprites/tree-linden', x: 4.6, z: -8, height: 6 }, { art: 'sprites/tree-spruce', x: -5, z: -7.5, height: 6 }],
    },
    meadow: {
        wide: true,
        tufts: true,
        hides: [{ art: 'encounter/haystack', x: -1.4, z: -1.6, height: 1.8 }, { art: 'encounter/berry-bush', x: 1.5, z: -4.6, height: 1.3 }],
        cards: [tuft(-1, 'garden/plant-2', 1.2), tuft(1, 'encounter/flowers'), byFeet(-0.44, 'encounter/flowers', 0.34), byFeet(0.18, 'encounter/grass', 0.28)],
        flat: [{ art: 'sprites/tree-apple', x: 2.7, z: -6.5, height: 5.4 }, { art: 'sprites/tree-blossom', x: -4.4, z: -8, height: 5.4 }],
    },
    'meadow-valley': { // the edge of a meadow over a wooded valley, two ruts lead over it (scripts/build-meadows.py)
        wide: true,
        tufts: true,
        hides: [{ art: 'encounter/berry-bush', x: -1.5, z: -2.2, height: 1.3 }, { art: 'encounter/rock', x: 1.5, z: -3.6, height: 1.45 }],
        cards: [
            tuft(-1, 'garden/plant-2', 1.1), tuft(1, 'encounter/poppies', 0.75), byFeet(-0.44, 'encounter/grass', 0.28), byFeet(0.2, 'encounter/grass', 0.2),
            { art: 'sprites/tree-oak', x: -6.7, z: -8.4, height: 6.2 }, { art: 'sprites/bush-wide', x: 6.9, z: -9.6, height: 1.7 }, { art: 'garden/things/fence-wood', x: 5.4, z: -7.4, height: 0.8 }, // beside what a window held upright sees
        ],
        flat: [],
    },
    'meadow-trees': { // a path past a great tree, a rise on the other side
        wide: true,
        tufts: true,
        hides: [{ art: 'encounter/haystack', x: 1.6, z: -3.2, height: 1.75 }, { art: 'encounter/berry-bush', x: -1.55, z: -2.3, height: 1.3 }],
        cards: [
            tuft(-1, 'encounter/flowers', 0.8), tuft(1, 'garden/plant-3', 1.15), byFeet(-0.46, 'encounter/grass', 0.24), byFeet(0.22, 'encounter/flowers', 0.26),
            { art: 'garden/things/bench-wood', x: -6.1, z: -7.2, height: 1 }, { art: 'farm/hive', x: 5.9, z: -7.4, height: 1.25 }, { art: 'sprites/bush-tall', x: 7.6, z: -9, height: 1.9 },
        ],
        flat: [],
    },
    'meadow-peaks': { // under the mountains, two ruts lead over a rise
        wide: true,
        tufts: true,
        hides: [{ art: 'encounter/rock', x: -1.5, z: -3.4, height: 1.55 }, { art: 'encounter/berry-bush', x: 1.6, z: -2.4, height: 1.25 }],
        cards: [
            tuft(-1, 'garden/plant-1', 1.2), tuft(1, 'encounter/grass', 0.9), byFeet(-0.42, 'encounter/rock-2', 0.16), byFeet(0.24, 'encounter/grass', 0.24),
            { art: 'sprites/tree-spruce', x: 6.6, z: -7.8, height: 6.4, tone: SPRUCE }, { art: 'sprites/tree-fir', x: 3.5, z: -9.6, height: 1.9, tone: SPRUCE }, { art: 'encounter/rock-3', x: -5.8, z: -8.2, height: 1.5 },
        ],
        flat: [],
    },
    field: { // a track that winds between ripe barley and stubble (scripts/build-field.py): the painting's field goes on in what stands there
        wide: true,
        tufts: true,
        hides: [{ art: 'encounter/barley', x: -1.4, z: -1.6, height: 1.5 }, { art: 'encounter/haystack', x: 1.7, z: -5, height: 1.3 }],
        cards: [tuft(-1, 'encounter/barley-low', 0.85), tuft(1, 'encounter/rock-3', 0.4), byFeet(-0.44, 'encounter/grass', 0.28), byFeet(0.2, 'encounter/grass', 0.2)],
        flat: [seam(-1, 'encounter/barley', 0.6, 1.3), seam(1, 'encounter/barley', 0.4, 1.4)],
    },
    river: { // a tongue of land in the bend of a river (scripts/build-river-bank.py): the water lies behind the dragon, a flat stone in it
        wide: true,
        tufts: true,
        hides: [{ art: 'encounter/reeds', x: -1.45, z: -1.5, height: 1.9 }, { art: 'encounter/rock', x: 1.45, z: -3.2, height: 1.35, wet: true }], // the reeds on the land, the rock at its edge
        stones: [stone(STAGE.far[0], STAGE.far[2])],
        leaps: ['hide1', 'far'], // the rock and the flat stone stand in the water
        drift: WATERLINE,
        cards: [tuft(-1), tuft(1, 'garden/plant-3', 1.1), byFeet(-0.44, 'encounter/grass', 0.26), byFeet(0.18, 'encounter/flowers', 0.3)],
        flat: [seam(-1, 'encounter/reeds', 0.8, 1.2), seam(1, 'encounter/rock-2', 0.4, 0.7), { art: 'sprites/tree-poplar', x: 3, z: -7, height: 6 }],
    },
    water: {
        forms: { deep: 0.8, sheen: 0.4, gloss: 9 },
        wide: true,
        drift: WATERLINE,
        hides: [{ art: 'encounter/reeds', x: -1.2, z: -2.2, height: 2.1 }, { art: 'encounter/rock', x: 1.25, z: -2.8, height: 1.75 }],
        stones: [stone(0, 0), stone(STAGE.far[0], STAGE.far[2])],
        footing: true,
        cards: [tuft(-1, 'encounter/reeds', 1.2), tuft(1, 'encounter/reeds-2', 1), { art: 'garden/things/reeds-green', x: -1, z: 1.55, height: 0.5 }], // reeds in the water before the stone's left end
        flat: [seam(-1, 'encounter/reeds', 0.8, 1.5), seam(-1, 'encounter/reeds-2', 2.8, 1.1), { art: 'sprites/tree-poplar', x: -3.2, z: -7, height: 6 }],
    },
    ice: {
        light: { dusk: DUSKS.snow, night: NIGHTS.white, there: { dusk: DUSK_THINGS.snow } },
        dark: '48 74 116', // blue, as the shadows painted on the snow
        forms: { deep: 0.8, sheen: 0.4, gloss: 9 },
        wide: true,
        hides: [{ art: 'adventure/snow-bush', x: -1.15, z: -2.4, height: 1.6 }, { art: 'adventure/snow-rock', x: 1.25, z: -3, height: 1.6 }], // no larger: there is just room for both between the walls of ice
        cards: [tuft(1, 'adventure/snow-rock-2', 0.44), byFeet(-0.46, 'adventure/snow-rock-3', 0.3), byFeet(0.2, 'adventure/snow-rock-2', 0.16)],
        flat: [seam(-1, 'adventure/snow-rock-3', 0.6, 1.3), seam(1, 'adventure/snow-bush', 0.4, 1.3), seam(1, 'adventure/snow-rock-2', 2.5, 0.7), { art: 'adventure/snow-fir', x: 2.7, z: -6, height: 5.6 }, { art: 'adventure/snow-fir', x: -3.4, z: -8, height: 5.6 }],
    },
    fire: {
        wide: true,
        light: { night: NIGHTS.lava, there: { night: { dragon: [0.96, 0.78, 0.8], thrown: 1 } } }, // the glow lies on the dragon, too
        // the lake of lava behind, and glowing cracks to both sides
        glows: [{ at: [0.4, 0.9, -4.5], color: [1, 0.4, 0.1], strength: 1.1, reach: 4.5 }, { at: [-2.4, 0.1, 0.6], color: [1, 0.32, 0.08], strength: 0.7, reach: 2.2 }, { at: [2.6, 0.1, 0.8], color: [1, 0.32, 0.08], strength: 0.7, reach: 2.2 }],
        hides: [{ art: 'encounter/rock-fire', x: -1.2, z: -2.4, height: 1.45 }, { art: 'encounter/spikes-fire-slim', x: 1.25, z: -3, height: 2 }], // narrow: upright the rocks of the painting reach far in
        leaps: ['far'], // over the glowing pool
        cards: [tuft(1, 'encounter/rock-fire-2', 0.42), byFeet(-0.46, 'encounter/rock-fire-3', 0.26), byFeet(0.2, 'encounter/rock-fire-2', 0.15)],
        flat: [seam(-1, 'encounter/spikes-fire', -0.4, 1.4), seam(-1, 'encounter/rock-fire-3', 1.8, 1), seam(1, 'encounter/rock-fire', 0.4, 1.1), seam(1, 'encounter/spikes-fire', 2.2, 0.9), { art: 'encounter/spikes-fire', x: -3, z: -6.5, height: 2.8 }],
    },
    desert: {
        wide: true,
        light: { dusk: DUSKS.sand, night: NIGHTS.sand, there: { dusk: DUSK_THINGS.sand, night: { dragon: [0.58, 0.72, 0.94, 0.3], mates: [0.52, 0.64, 0.86, 0.4] } } }, // the sand is nearly grey then: a yellow dragon with all of its colour looked pasted on
        hides: [{ art: 'encounter/sand', x: -1.2, z: -2.4, height: 1.6 }, { art: 'encounter/rock-sand', x: 1.25, z: -3, height: 1.75 }],
        drift: { art: 'encounter/sand', at: ['encounter/rock-sand', 'encounter/rock-sand-2', 'encounter/rock-sand-3'], high: 0.27, wide: 1.55, aside: 0.12 },
        dark: '52 20 14',
        cards: [tuft(-1, 'encounter/rock-sand-2', 0.42), byFeet(-0.46, 'encounter/rock-sand-2', 0.15), byFeet(0.16, 'encounter/rock-sand-3', 0.26)],
        flat: [seam(1, 'encounter/rock-sand-3', 1.6, 0.9), { art: 'encounter/cactus', x: 1.75, z: -6.5, height: 4 }],
    },
    mountain: {
        wide: true,
        tufts: true,
        hides: [{ art: 'encounter/rock', x: -1.2, z: -2.4, height: 1.75 }, { art: 'encounter/bush', x: 1.25, z: -3, height: 1.6, tone: SLOPE }],
        cards: [tuft(-1, 'encounter/rock-2', 0.42), { ...tuft(1), tone: SLOPE }, byFeet(-0.46, 'encounter/rock-3', 0.22), { ...byFeet(0.18, 'encounter/grass', 0.3), tone: SLOPE }],
        flat: [seam(-1, 'encounter/rock-2', 0.8, 0.8), seam(-1, 'encounter/grass', 2.5, 0.9), seam(1, 'encounter/grass', 0.4, 1), seam(1, 'sprites/bush-wide', 2.3, 0.85), { art: 'sprites/tree-spruce', x: -2.8, z: -6.5, height: 6 }, { art: 'sprites/tree-fir', x: 3, z: -7, height: 6 }],
    },
    sky: {
        light: { night: NIGHTS.white },
        dark: '92 104 160', // as the shaded side of the clouds
        hides: [{ art: 'encounter/cloud-high', x: -1.2, z: -2.4, height: 1.5 }, { art: 'encounter/cloud-wide', x: 1.25, z: -3, height: 1.3 }],
        leaps: ['hide0', 'hide1', 'far'], // from cloud to cloud
        cards: [seam(-1, 'encounter/cloud-high', 0.6, 1.2), seam(1, 'encounter/cloud-wide', 0.4, 1.1), seam(1, 'encounter/cloud-high', 2.4, 0.9), tuft(1, 'encounter/cloud-wide', 0.7)],
        flat: [{ art: 'encounter/cloud-high', x: -3.2, z: -6.5, height: 3.4 }, { art: 'encounter/cloud-wide', x: 3.2, z: -7.5, height: 3 }],
    },
    town: {
        wide: true,
        ground: 'paved', // what the painting's floor is: on paving no bush, tree or tall plant stands (encounter/room.js)
        lamps: 'encounter/lamps-town', // light that shines on the painting from dusk on, and with -wide on the wide one (scripts/paint-lamps.py)
        far: -5.2, // before the fountain in the middle of the square
        hides: [{ art: 'encounter/well', x: -1.45, z: -3.1, height: 2.8 }, { art: 'encounter/berry-tub', x: 1.25, z: -2.8, height: 2.1 }],
        cards: [tuft(1, 'encounter/flowers'), { ...byFeet(-0.46, 'encounter/grass', 0.13), tone: ALLEY }],
        flat: [{ art: 'sprites/tree-linden', x: 3, z: -7, height: 5.4 }, { art: 'sprites/fence', x: -3, z: -5, height: 1.5 }],
    },
};

/** What the dragon says; {n}: how many tasks there are to solve, {name}: the child's (storage/players-value.js). */
export const MEETING_LINES = {
    hello: 'Hallo {you}! Löse {n} Aufgaben, dann komme ich mit!',
    back: 'Ich habe so viel entdeckt{name}! Löse {n} Aufgaben, dann komme ich heim.',
    hides: 'Psst! Wer versteckt sich da?',
    found: 'Hihi, du hast mich gefunden!',
    ask: 'Weißt du das?',
    later: 'Gut, später! Was machen wir jetzt?',
    fed: 'Mmh, lecker! Danke!',
    best: 'Oh, das mag ich am liebsten! Danke!',
    played: 'Das hat Spaß gemacht!',
};
