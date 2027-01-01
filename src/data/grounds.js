// What the wooden signs and the things to tap take on from the place they stand in: a meeting place (meetings.js) or a cavern (worlds.js).
// tone: the light there on them, [red, green, blue], as the painter saw it by day; the light of the hour comes on top.
// glows: the ground gives that light itself, by night, too.
export const GROUNDS = {
    forest: { tone: [0.84, 0.9, 0.76] },
    meadow: { tone: [0.97, 1, 0.92] },
    'meadow-valley': { tone: [0.97, 1, 0.9] },
    'meadow-trees': { tone: [0.98, 1, 0.9] },
    'meadow-peaks': { tone: [0.95, 1, 0.92] },
    field: { tone: [1, 0.97, 0.88] },
    river: { tone: [0.95, 1, 0.93] },
    water: { tone: [0.86, 0.97, 0.95] },
    ice: { tone: [0.88, 0.96, 1.04] },
    fire: { tone: [0.9, 0.7, 0.62], glows: true },
    desert: { tone: [1, 0.93, 0.82] },
    mountain: { tone: [0.93, 0.97, 0.96] },
    sky: { tone: [0.95, 0.96, 1.05] },
    town: { tone: [1, 0.96, 0.92] },
    // the caverns, by their painting: all are lit softly from above, and a path of earth or stone leads through them
    'cave-fire': { tone: [0.98, 0.82, 0.72], glows: true },
    'cave-water': { tone: [0.93, 0.98, 0.94] },
    'cave-forest': { tone: [0.93, 0.95, 0.85] },
    'cave-mountain': { tone: [0.95, 0.94, 0.96] },
    'world-nests': { tone: [0.97, 0.96, 0.88] },
    'cave-play': { tone: [1, 0.97, 0.86] },
    'cave-pantry': { tone: [1, 0.92, 0.82] },
    'deep/library-behind': { tone: [0.98, 0.9, 0.82] },
};

/** id: a meeting place, or the painting of a cavern; one without a line of its own is like the land of its name ('cave-ice'). */
export const groundOf = (id) => GROUNDS[id] ?? GROUNDS[String(id).replace(/^cave-/, '')] ?? { tone: [1, 1, 1] };
