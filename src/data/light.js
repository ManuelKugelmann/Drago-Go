// Evening and night on the painted places: where a dragon is met, the garden, the home, the adventure's island and its places.

/** The light on the dragons on the hill of the goals: there it is evening at every hour, after the sun has gone. */
export const AFTERGLOW = [0.76, 0.72, 0.86];

/**
 * The light of the hour (map/life.js, daytime) on a painted place: red, green and blue the paintings are multiplied
 * with, and as a fourth number how much of their own colour they lose, from 0 to 1. The night is as deep as the painted one of the start screen (start-night):
 * brighter or bluer, and a painted day sky turns violet.
 * The dragon keeps more of it than its place, so it is always easy to see; so do the things in front that are to be tapped (things):
 * by night about as bright as the place at dusk, but cool. mates: dragons that sleep, and those that are only there in the garden: deeper in the dark than
 * the one that speaks. signs: how bright the wooden signs hang in it, what is written on them can be read at every hour. motes: what floats glows in this colour instead.
 * A meeting place or a cavern can have its own `light` for an hour (PLACES in meetings.js, WORLDS in worlds.js; NIGHTS below). sun: where the light comes from, [right, up, towards the child].
 * magic: how much the sun inside the hollow world shines by itself (parallax/valleySun.js): it never goes down, by night it is what the moon is outside.
 * thrown: how much of its colours a place throws back on the dragon (surroundings.js): by night only what glows by itself does.
 */
export const LIGHTS = {
    day: { place: [1, 1, 1, 0], dragon: [1, 1, 1], things: [1, 1, 1], mates: [1, 1, 1], signs: 1, motes: null, sun: [-0.45, 0.6, 0.66], magic: 0, thrown: 1 },
    dusk: { place: [1, 0.89, 0.75, 0.14], dragon: [1, 0.96, 0.89], things: [1, 0.92, 0.8, 0.08], mates: [1, 0.93, 0.82, 0.08], signs: 0.88, motes: null, sun: [0.86, 0.22, 0.36], magic: 0, thrown: 0.8 }, // a low golden sun; more red and white snow turns pink
    night: { place: [0.34, 0.46, 0.68, 0.3], dragon: [0.66, 0.74, 0.96], things: [0.74, 0.82, 1, 0.12], mates: [0.56, 0.64, 0.88, 0.18], signs: 0.7, motes: '#ffe28c', sun: [0.62, 0.6, 0.3], magic: 0.8, thrown: 0.2 },
};

/** Nights of their own: sand has no blue of its own, white takes all of it, lava glows by itself, and a dark wood would turn black. For meetings.js and worlds.js. */
export const NIGHTS = { sand: [0.33, 0.48, 0.69, 0.75], white: [0.36, 0.44, 0.58, 0.45], lava: [0.8, 0.66, 0.84], wood: [0.58, 0.72, 0.84, 0.3] };
/** Snow in golden light looks like sand: at dusk it is a cool rose. So is what is there (things, mates): a blue dragon in golden light turns green. Over the sand, which is golden by itself, that light makes the sky olive: there it is a little rosier. */
export const DUSKS = { snow: [0.9, 0.82, 0.9, 0.12], sand: [1, 0.86, 0.81, 0.16] };
export const DUSK_THINGS = {
    sand: { things: [1, 0.9, 0.84, 0.08] },
    snow: { dragon: [1, 0.96, 0.98], things: [0.98, 0.92, 0.96, 0.06], mates: [0.96, 0.88, 0.94, 0.08] },
    cool: { dragon: [0.95, 0.98, 0.98], things: [0.9, 0.95, 0.96, 0.08], mates: [0.82, 0.9, 0.92, 0.1] }, // inside the earth, by water, moss and crystal
    ice: { dragon: [0.96, 0.97, 1], things: [0.96, 0.9, 0.98, 0.12], mates: [0.98, 1, 1.06, 0.1] }, // in ice below the earth, where no evening sun comes: with the rose of the snow blue dragons turned brown, with the cool light green
};

/**
 * The light in the adventure places (adventure/light.js), again as what the picture is multiplied with. dark: everywhere;
 * pool: around the dragon, `reach` in tiles. A cave has its own dimness at every hour. Every sign has to stay readable.
 * hall: a cave that is painted as a whole has its half-light in the painting already. glows: what shines by itself, by the kind of thing.
 */
export const ADVENTURE_LIGHTS = {
    dusk: { dark: [1, 0.89, 0.75], pool: { reach: 3, color: [1, 0.95, 0.86] } },
    snowDusk: { dark: DUSKS.snow.slice(0, 3), pool: { reach: 3, color: [1, 0.96, 0.98] } }, // or an island of snow would be one of sand
    night: { dark: [0.5, 0.6, 0.76], pool: { reach: 3.4, color: [1, 0.95, 0.82] } },
    cave: { dark: [0.62, 0.62, 0.84], pool: { reach: 3.4, color: [1, 0.96, 0.86] } },
    hall: { dark: [0.92, 0.92, 0.98], pool: { reach: 3.4, color: [1, 0.98, 0.94] } },
    glows: {
        shrine: { reach: 2.2, color: [1, 0.94, 0.72] }, // Funkel sits there
        crystal: { reach: 1.9, color: [0.86, 0.86, 1] },
        secret: { reach: 1.5, color: [0.84, 0.96, 1] },
    },
};
