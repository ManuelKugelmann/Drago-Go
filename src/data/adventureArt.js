// Painted pictures for the adventure levels, by file name in public/art/ (without the ending).
// Only files that exist are listed here; whatever is not listed, or does not load, is drawn in code
// (src/adventure/ground.js, things.js). Sources and licences: CREDITS.md.

// Ground textures, 512 x 512, seamless; one picture covers GROUND_TILES x GROUND_TILES tiles.
// By theme, then by how the ground lies: wall (closes the level in), wet, low, high.
export const GROUND_TILES = 4;
export const GROUND_ART = {
    cave: { wall: 'adventure/ground-cave-wall', wet: 'adventure/ground-cave-water', low: 'adventure/ground-cave-low', high: 'adventure/ground-cave-floor' },
};

// What stands on a tile: square pictures with the foot at the bottom centre. By theme, then tree | rock | crystal
// (`rocks: 'crystal'` in src/data/islands.js). Several names: the tile picks one, always the same.
// size: width of the picture in tiles.
export const STANDING_ART = {
    cave: {
        tree: { names: ['adventure/cave-stalagmite'], size: 1.25 },
        crystal: { names: ['adventure/cave-crystal-blue', 'adventure/cave-crystal-violet'], size: 1.3 },
    },
    island: {
        tree: { names: ['sprites/tree-oak', 'sprites/tree-linden'], size: 1.3 },
        rock: { names: ['sprites/rock'], size: 0.95 },
    },
    forest: {
        tree: { names: ['sprites/tree-fir', 'sprites/tree-spruce'], size: 1.3 },
        rock: { names: ['sprites/rock'], size: 0.95 },
    },
};

// The things of a level, by kind and state. `cave` holds what looks different underground.
export const THING_ART = {
    chest: { open: 'adventure/chest-open', closed: 'adventure/chest-closed' },
    gate: { open: 'adventure/gate-open', closed: 'adventure/gate-closed' },
    secret: { open: 'adventure/secret-bed', closed: 'adventure/secret-crystal' },
    shrine: { closed: 'adventure/shrine' },
    bridge: { closed: 'adventure/bridge' },
    boulder: { closed: 'adventure/boulder' },
    cave: {
        bush: { open: 'adventure/cave-bush-empty', closed: 'adventure/cave-bush' },
        exit: { open: 'adventure/cave-exit-open', closed: 'adventure/cave-exit-closed' },
    },
};
