// The places where a dragon is met, as cards at real depths. Lengths are the world's own units: the dragon is about 2
// high, the floor is y = 0, the child looks straight along -z; with the child the dragon stands at 0, 0, 0.
// The painting behind it all (art and floor line in scenes.js) lies on the floor and on a far wall.

export const STAGE = {
    eye: [0, 1.75, 8],
    lean: 0.055, // how far the eye moves to a side, as a share of what the screen shows
    wall: -13, // z of the far wall
    tallest: 5, // so much of the wall's side is always painted, above the dragon's feet
    lowest: -2.2, // and so much of it below them
    far: [0.7, 0, -7.5], // where a dragon looks back from after it has run off
};

/**
 * The light of the hour (map/life.js, daytime) on a meeting: red, green and blue the paintings are multiplied
 * with, and as a fourth number how much of their own colour they lose, from 0 to 1.
 * The dragon keeps more of it than its place, so it is always easy to see. motes: what floats glows in this colour instead.
 * A place can have its own `light` for an hour (PLACES).
 */
export const LIGHTS = {
    day: { place: [1, 1, 1], dragon: [1, 1, 1], motes: null },
    dusk: { place: [1, 0.8, 0.72], dragon: [1, 0.93, 0.87], motes: null },
    night: { place: [0.44, 0.54, 0.84, 0.3], dragon: [0.84, 0.88, 1], motes: '#ffe28c' },
};

// hides: two things to hide behind (left, right). cards: what else stands there.
// art: picture in public/art/, x and z of its foot, height. below: how much of it, as a share, lies lower than the floor. side: -1 or 1 instead of x – it stands at that edge of the screen.
const tuft = (side, art = 'encounter/grass', height = 0.8) => ({ art, side, z: 2.2, height });
// On a wide screen the painting goes on mirrored. seam: -1 or 1 instead of x – it stands on the left or right line where that begins and hides
// the doubles; on a phone held upright only its outer part looks in at the edge.
const seam = (side, art, z, height) => ({ art, seam: side, z, height });
const stone = (x, z, height) => ({ art: 'encounter/stone-flat', x, z, height, below: 0.62 }); // to stand on
export const PLACES = {
    forest: {
        hides: [{ art: 'encounter/bush', x: -1.2, z: -2.4, height: 1.55 }, { art: 'encounter/rock', x: 1.25, z: -3, height: 1.75 }],
        cards: [seam(-1, 'encounter/bush', 0.6, 1.1), seam(-1, 'encounter/rock', 2.6, 0.75), seam(1, 'encounter/bush', 0.2, 1.3), seam(1, 'garden/plant-3', 2.4, 1.2), { art: 'sprites/tree-oak', x: -2.6, z: -6.5, height: 6 }, { art: 'sprites/tree-fir', x: 2.5, z: -5.6, height: 6.4 }, { art: 'sprites/tree-linden', x: 4.6, z: -8, height: 6 }, { art: 'sprites/tree-spruce', x: -5, z: -7.5, height: 6 }, tuft(-1), tuft(1, 'garden/plant-3', 1.2)],
    },
    meadow: {
        hides: [{ art: 'encounter/haystack', x: -1.2, z: -2.4, height: 1.75 }, { art: 'encounter/berry-bush', x: 1.25, z: -3, height: 1.65 }],
        cards: [{ art: 'sprites/tree-apple', x: 2.7, z: -6.5, height: 5.4 }, { art: 'sprites/tree-blossom', x: -4.4, z: -8, height: 5.4 }, tuft(-1, 'garden/plant-2', 1.2), tuft(1, 'encounter/flowers')],
    },
    water: {
        hides: [{ art: 'encounter/reeds', x: -1.2, z: -2.2, height: 2.1 }, { art: 'encounter/rock', x: 1.25, z: -2.8, height: 1.75 }],
        cards: [seam(-1, 'encounter/reeds', 0.8, 1.5), seam(-1, 'encounter/reeds', 2.8, 1.1), stone(0, -0.1, 0.75), stone(0.7, -7.6, 0.75), { art: 'sprites/tree-poplar', x: -3.2, z: -7, height: 6 }, tuft(-1, 'encounter/reeds', 1.2), tuft(1, 'encounter/reeds', 1)],
    },
    ice: {
        hides: [{ art: 'adventure/snow-bush', x: -1.15, z: -2.4, height: 1.9 }, { art: 'adventure/snow-rock', x: 1.25, z: -3, height: 1.9 }],
        cards: [seam(-1, 'adventure/snow-rock', 0.6, 1.2), seam(1, 'adventure/snow-bush', 0.4, 1.3), seam(1, 'adventure/snow-rock', 2.5, 0.8), { art: 'adventure/snow-fir', x: 2.7, z: -6, height: 5.6 }, { art: 'adventure/snow-fir', x: -3.4, z: -8, height: 5.6 }, tuft(1, 'adventure/snow-rock', 0.7)],
    },
    fire: {
        light: { night: [0.8, 0.66, 0.84] }, // the lava glows by itself
        hides: [{ art: 'encounter/rock-fire', x: -1.2, z: -2.4, height: 1.7 }, { art: 'encounter/spikes-fire', x: 1.25, z: -3, height: 2 }],
        cards: [seam(-1, 'encounter/spikes-fire', -0.4, 1.4), seam(-1, 'encounter/rock-fire', 1.8, 0.9), seam(1, 'encounter/rock-fire', 0.4, 1.1), seam(1, 'encounter/spikes-fire', 2.2, 0.9), { art: 'encounter/spikes-fire', x: -3, z: -6.5, height: 2.8 }, tuft(1, 'encounter/rock-fire', 0.6)],
    },
    desert: {
        light: { night: [0.42, 0.54, 0.96, 0.7] }, // sand has no blue of its own
        hides: [{ art: 'encounter/sand', x: -1.2, z: -2.4, height: 1.6 }, { art: 'encounter/rock-sand', x: 1.25, z: -3, height: 1.75 }],
        cards: [seam(1, 'encounter/rock-sand', 1.6, 0.8), { art: 'encounter/cactus', x: 1.75, z: -6.5, height: 4 }, tuft(-1, 'encounter/rock-sand', 0.6)],
    },
    mountain: {
        hides: [{ art: 'encounter/rock', x: -1.2, z: -2.4, height: 1.75 }, { art: 'encounter/bush', x: 1.25, z: -3, height: 1.6 }],
        cards: [seam(-1, 'encounter/rock', 0.8, 0.9), seam(-1, 'encounter/grass', 2.5, 0.9), seam(1, 'encounter/grass', 0.4, 1), seam(1, 'encounter/bush', 2.3, 0.9), { art: 'sprites/tree-spruce', x: -2.8, z: -6.5, height: 6 }, { art: 'sprites/tree-fir', x: 3, z: -7, height: 6 }, tuft(-1, 'encounter/rock', 0.6), tuft(1)],
    },
    town: {
        hides: [{ art: 'encounter/well', x: -1.25, z: -2.6, height: 2.1 }, { art: 'encounter/berry-bush', x: 1.25, z: -2.8, height: 1.6 }],
        cards: [{ art: 'sprites/tree-linden', x: 3, z: -7, height: 5.4 }, { art: 'sprites/fence', x: -3, z: -5, height: 1.5 }, tuft(1, 'encounter/flowers')],
    },
};

/** What the dragon says; {n}: how many tasks there are to solve. */
export const MEETING_LINES = {
    hello: 'Hallo! Löse {n} Aufgaben, dann komme ich mit!',
    back: 'Ich habe so viel entdeckt! Löse {n} Aufgaben, dann komme ich heim.',
    hides: 'Psst! Wer versteckt sich da?',
    found: 'Hihi, du hast mich gefunden!',
    runsOff: 'Richtig! Findest du mich?',
    ask: 'Weißt du das?',
    fed: 'Mmh, lecker! Danke!',
    played: 'Das hat Spaß gemacht!',
};
