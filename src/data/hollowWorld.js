// The hollow world: a land inside the earth, invented, that a child walks through by tapping. For the game it is a piece of the map like any other. It lies in the
// middle of the ocean, where nobody ever is, and comes with the game as a file of its own (scripts/area/invent.mjs makes it out of scripts/area/invent/hollow.mjs).
export const HOLLOW = {
    /** Its middle, and the gate in its southern wall where one comes in. */
    middle: { lat: 46.0427, lon: -32.0361 },
    start: { lat: 46.0327, lon: -32.0361 },
    file: 'map/hollow.bin',
    /** So far from the middle, metres: here the ground can be walked on; about here the walls begin; and here a place no longer counts as being in there. */
    walks: 1420, walls: 1500, ends: 60_000,
};
