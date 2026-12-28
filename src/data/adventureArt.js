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
// (`rocks: 'crystal'` in src/data/islands.js). Several names: neighbours get different ones (src/adventure/stands.js).
// size: width of the picture in tiles.
export const STANDING_ART = {
    cave: {
        tree: { names: ['adventure/cave-stalagmite', 'adventure/cave-stalagmite-2', 'adventure/cave-stalagmite-3'], size: 1.25 },
        crystal: { names: ['adventure/cave-crystal-blue', 'adventure/cave-crystal-violet'], size: 1.3 },
    },
    island: {
        tree: { names: ['sprites/tree-oak', 'sprites/tree-linden', 'sprites/tree-blossom'], size: 1.3 },
        rock: { names: ['sprites/rock'], size: 0.95 },
    },
    forest: {
        tree: { names: ['sprites/tree-fir', 'sprites/tree-spruce'], size: 1.3 },
        rock: { names: ['sprites/rock'], size: 0.95 },
    },
    desert: {
        tree: { names: ['adventure/desert-palm', 'adventure/desert-palm-2', 'adventure/desert-palm-3'], size: 1.4 },
        rock: { names: ['encounter/rock-sand'], size: 0.95 },
    },
    snow: {
        tree: { names: ['adventure/snow-fir', 'adventure/snow-fir-2', 'adventure/snow-fir-3'], size: 1.1 }, // lower: in the summit level things stand right behind the firs
        rock: { names: ['adventure/snow-rock'], size: 0.95 },
    },
};

// Small things on free ground, nothing to tap (src/adventure/deep/small.js): by theme, then by how the ground lies (low, high).
// name: its picture; drawn: what stands there without it, 'tuft' | 'flowers' | 'pebble'; tall: [least, most] in tiles, all far smaller
// than anything that is tapped; often: its share among the kinds of that ground; toGround: how far its colours go towards the ground's;
// anywhere: it may stand beside a thing that is tapped (flowers look like a small berry bush there, a pebble like a part of a rock pile);
// dark: so much darker it is made: grass on grass of its own colour would not be seen.
const grass = { name: 'encounter/grass', drawn: 'tuft', tall: [0.26, 0.4], often: 6, toGround: 0.2, dark: 0.3, anywhere: true };
const flowers = { name: 'encounter/flowers', drawn: 'flowers', tall: [0.2, 0.25], often: 1, toGround: 0.2, dark: 0.1 };
const pebble = (name, toGround = 0.22) => ({ name, drawn: 'pebble', tall: [0.12, 0.22], often: 2, toGround });
export const SMALL_ART = {
    island: { high: [grass, flowers], low: [pebble('encounter/rock-sand')] },
    forest: { high: [grass, pebble('encounter/rock')], low: [pebble('encounter/rock')] },
    snow: { high: [pebble('adventure/snow-rock')], low: [pebble('adventure/snow-rock')] },
    desert: { high: [pebble('encounter/rock-sand')], low: [{ ...grass, dark: 0.1 }] }, // grass only by the water of the oasis; on that light green darker tufts are little blocks
    cave: { high: [pebble('encounter/rock', 0.35)], low: [pebble('encounter/rock', 0.35)] }, // its moss is too green for a cave, but taken further to the floor's colour it is not seen
};

// What lies on a thing belongs to the place: snow, moss, sand (scripts/weather-things.py).
const inPlace = (place) => {
    const art = (name) => `adventure/${place}-${name}`;
    return {
        chest: { open: [art('chest-open'), art('chest-iron-open')], closed: [art('chest-closed'), art('chest-iron-closed')] },
        gate: { open: art('gate-open'), closed: art('gate-closed') },
        shrine: { closed: art('shrine') },
        boulder: { closed: art('boulder') },
    };
};
// The stone guardian where no moss grows. half: one task solved, one to go
const guardianIn = (place) => ({ open: `adventure/${place}-guardian-awake`, half: `adventure/${place}-guardian-stirring`, closed: `adventure/${place}-guardian-asleep` });
const bowlIn = (place) => ({ open: `adventure/${place}-secret-bed`, closed: `adventure/${place}-secret-crystal` }); // snow or sand on its rim instead of moss (scripts/draw-crystal-bowl.py)
const three = (name) => [name, `${name}-2`, `${name}-3`]; // a bush alone, with a small one, one over two others

// The things of a level, by kind and state. `themes` holds what looks different in one theme. Several names: the builds of a thing,
// so that two of a kind in one window differ (src/adventure/builds.js); every state has as many.
// `power`: the spots for one kind of dragon, by that kind; a state without a picture is drawn in code
// (the glint on the water before the ice floe, the puddle after the ice block).
export const THING_ART = {
    chest: { open: ['adventure/chest-open', 'adventure/chest-iron-open'], closed: ['adventure/chest-closed', 'adventure/chest-iron-closed'] },
    gate: { open: 'adventure/gate-open', closed: 'adventure/gate-closed' },
    secret: { open: 'adventure/secret-bed', closed: 'adventure/secret-crystal' },
    shrine: { closed: 'adventure/shrine' },
    funkel: { closed: 'adventure/funkel' }, // the small star on it (adventure/funkel.js)
    bridge: { closed: 'adventure/bridge' },
    bush: { open: three('adventure/berry-bush-empty'), closed: three('adventure/berry-bush') }, // the map's own bush, in the tone of the places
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
            ...inPlace('cave'),
            bush: { open: three('adventure/cave-bush-empty'), closed: three('adventure/cave-bush') },
            exit: { open: 'adventure/cave-exit-open', closed: 'adventure/cave-exit-closed' },
            creature: { open: 'adventure/creature-glow-happy', closed: 'adventure/creature-glow' },
        },
        forest: {
            ...inPlace('forest'),
            creature: { open: 'adventure/creature-mushroom-happy', closed: 'adventure/creature-mushroom' },
        },
        desert: {
            ...inPlace('desert'),
            guardian: guardianIn('desert'),
            secret: bowlIn('desert'),
            bush: { open: ['adventure/desert-bush-empty', 'adventure/desert-bush-empty-2'], closed: ['adventure/desert-bush', 'adventure/desert-bush-2'] },
            creature: { open: 'adventure/creature-sand-happy', closed: 'adventure/creature-sand' },
        },
        snow: {
            ...inPlace('snow'),
            guardian: guardianIn('snow'),
            secret: bowlIn('snow'),
            bush: { open: three('adventure/snow-bush-empty'), closed: three('adventure/snow-bush') },
            creature: { open: 'adventure/creature-snow-happy', closed: 'adventure/creature-snow' },
        },
    },
};
