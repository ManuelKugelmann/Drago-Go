// Painted pictures for the adventure levels, by file name in public/art/ (without the ending).
// Only files that exist are listed here; whatever is not listed, or does not load, is drawn in code
// (src/adventure/ground.js, things.js). Sources and licences: CREDITS.md.

// Ground textures, 512 x 512, seamless; one picture covers GROUND_TILES x GROUND_TILES tiles.
// By theme, then by how the ground lies: wall (closes the level in), wet, low, high.
export const GROUND_TILES = 4;
export const GROUND_ART = {
    cave: { wall: 'adventure/ground-cave-wall', wet: 'adventure/ground-cave-water', low: 'adventure/ground-cave-low', high: 'adventure/ground-cave-floor' },
    island: { wet: 'adventure/ground-island-water', low: 'adventure/ground-island-low', high: 'adventure/ground-island-floor' },
    forest: { wall: 'adventure/ground-forest-wall', wet: 'adventure/ground-forest-water', low: 'adventure/ground-forest-low', high: 'adventure/ground-forest-floor' },
    desert: { wall: 'adventure/ground-desert-wall', wet: 'adventure/ground-desert-water', low: 'adventure/ground-desert-low', high: 'adventure/ground-desert-floor' },
    snow: { wet: 'adventure/ground-snow-water', low: 'adventure/ground-snow-low', high: 'adventure/ground-snow-floor' },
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
    desert: {
        tree: { names: ['adventure/desert-palm'], size: 1.4 },
        rock: { names: ['encounter/rock-sand'], size: 0.95 },
    },
    snow: {
        tree: { names: ['adventure/snow-fir'], size: 1.1 }, // lower: in the summit level things stand right behind the firs
        rock: { names: ['adventure/snow-rock'], size: 0.95 },
    },
};

// The things of a level, by kind and state. `themes` holds what looks different in one theme.
// `power`: the spots for one kind of dragon, by that kind; a state without a picture is drawn in code
// (the glint on the water before the ice floe, the puddle after the ice block).
export const THING_ART = {
    chest: { open: 'adventure/chest-open', closed: 'adventure/chest-closed' },
    gate: { open: 'adventure/gate-open', closed: 'adventure/gate-closed' },
    secret: { open: 'adventure/secret-bed', closed: 'adventure/secret-crystal' },
    shrine: { closed: 'adventure/shrine' },
    bridge: { closed: 'adventure/bridge' },
    bush: { open: 'adventure/berry-bush-empty', closed: 'adventure/berry-bush' },
    boulder: { closed: 'adventure/boulder' },
    guardian: { open: 'adventure/guardian-awake', half: 'adventure/guardian-stirring', closed: 'adventure/guardian-asleep' }, // half: one task solved, one to go
    creature: { open: 'adventure/creature-moss-happy', closed: 'adventure/creature-moss' },
    power: {
        ice: { open: 'adventure/spot-ice-floe' },
        water: { open: 'adventure/spot-stepping-stones' },
        fire: { closed: 'adventure/spot-ice-block' },
        forest: { closed: 'adventure/spot-leaf-tangle' },
        desert: { closed: 'adventure/spot-sand-heap' },
        sky: { open: 'adventure/spot-gap-done', closed: 'adventure/spot-gap' },
    },
    themes: {
        cave: {
            bush: { open: 'adventure/cave-bush-empty', closed: 'adventure/cave-bush' },
            exit: { open: 'adventure/cave-exit-open', closed: 'adventure/cave-exit-closed' },
            creature: { open: 'adventure/creature-glow-happy', closed: 'adventure/creature-glow' },
        },
        forest: {
            creature: { open: 'adventure/creature-mushroom-happy', closed: 'adventure/creature-mushroom' },
        },
        desert: {
            bush: { open: 'adventure/desert-bush-empty', closed: 'adventure/desert-bush' },
            creature: { open: 'adventure/creature-sand-happy', closed: 'adventure/creature-sand' },
        },
        snow: {
            bush: { open: 'adventure/snow-bush-empty', closed: 'adventure/snow-bush' },
            creature: { open: 'adventure/creature-snow-happy', closed: 'adventure/creature-snow' },
        },
    },
};
