// What the wooden signs and the things to tap take on from the place they stand in: a meeting place (meetings.js) or a cavern (worlds.js).
// tone: the light there on them, [red, green, blue], as the painter saw it by day; the light of the hour comes on top.
// glows: the ground gives that light itself, by night, too. feet: what grows or lies before the
// pegs of a sign, left and right (public/art/), each with its height in the sign's own letters. Nothing: the ground carries no such thing.
const GRASS = ['encounter/grass', 1.9], LESS = ['encounter/grass', 1.3], POPPIES = ['encounter/poppies', 1.5];
export const GROUNDS = {
    forest: { tone: [0.84, 0.9, 0.76], feet: [GRASS, ['encounter/rock', 0.9]] },
    meadow: { tone: [0.97, 1, 0.92], feet: [GRASS, POPPIES] },
    field: { tone: [1, 0.97, 0.88], feet: [POPPIES, LESS] },
    river: { tone: [0.95, 1, 0.93], feet: [GRASS, ['things/stone-6', 0.8]] },
    water: { tone: [0.86, 0.97, 0.95], feet: [['encounter/lily-pad', 1], ['encounter/lily-flower', 1.2]] },
    ice: { tone: [0.88, 0.96, 1.04], feet: [['adventure/snow-drift', 0.9], ['adventure/snow-rock-2', 0.7]] },
    fire: { tone: [0.9, 0.7, 0.62], glows: true, feet: [['encounter/rock-fire-3', 1.2], ['encounter/rock-fire-2', 0.7]] },
    desert: { tone: [1, 0.93, 0.82], feet: [['encounter/sand', 1.1], ['encounter/rock-sand-2', 0.7]] },
    mountain: { tone: [0.93, 0.97, 0.96], feet: [GRASS, ['encounter/rock-2', 0.7]] },
    sky: { tone: [0.95, 0.96, 1.05], feet: [['encounter/cloud-wide', 1.5], ['encounter/cloud-wide', 1.1]] },
    town: { tone: [1, 0.96, 0.92], feet: [LESS, null] },
    // the caverns, by their painting: all are lit softly from above, and a path of earth or stone leads through them
    'cave-fire': { tone: [0.98, 0.82, 0.72], glows: true, feet: [['encounter/rock-fire', 1.2], ['encounter/rock-fire', 0.8]] },
    'cave-water': { tone: [0.93, 0.98, 0.94], feet: [GRASS, ['encounter/rock', 0.9]] },
    'cave-forest': { tone: [0.93, 0.95, 0.85], feet: [GRASS, ['encounter/rock', 0.9]] },
    'cave-mountain': { tone: [0.95, 0.94, 0.96], feet: [LESS, ['encounter/rock', 0.9]] },
    'world-nests': { tone: [0.97, 0.96, 0.88], feet: [GRASS, ['encounter/rock', 0.9]] },
    'cave-play': { tone: [1, 0.97, 0.86], feet: [GRASS, ['encounter/flowers', 1.4]] },
    'cave-pantry': { tone: [1, 0.92, 0.82], feet: [] },
    'deep/library-behind': { tone: [0.98, 0.9, 0.82], feet: [] },
};

/** id: a meeting place, or the painting of a cavern; one without a line of its own is like the land of its name ('cave-ice'). */
export const groundOf = (id) => GROUNDS[id] ?? GROUNDS[String(id).replace(/^cave-/, '')] ?? { tone: [1, 1, 1], feet: [] };
