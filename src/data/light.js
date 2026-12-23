// Evening and night on the painted places: where a dragon is met, and the garden.

/**
 * The light of the hour (map/life.js, daytime) on a painted place: red, green and blue the paintings are multiplied
 * with, and as a fourth number how much of their own colour they lose, from 0 to 1.
 * The dragon keeps more of it than its place, so it is always easy to see. motes: what floats glows in this colour instead.
 * A meeting place can have its own `light` for an hour (PLACES in meetings.js).
 */
export const LIGHTS = {
    day: { place: [1, 1, 1], dragon: [1, 1, 1], motes: null },
    dusk: { place: [1, 0.8, 0.72], dragon: [1, 0.93, 0.87], motes: null },
    night: { place: [0.44, 0.54, 0.84, 0.3], dragon: [0.84, 0.88, 1], motes: '#ffe28c' },
};
