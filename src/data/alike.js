// The same thing in several pictures (public/art/): src/kit/varied.js puts now this, now that one into a scene, so that the same one is not seen side by side.
// [picture, height beside that of the first one, at which both look equally large: some have air above them]. The first one stands for all of them in the data of a scene.
const rocks = (name) => [[name, 1], [`${name}-2`, 0.72], [`${name}-3`, 1.16]]; // round, low and broad, high and narrow
const leafy = (name) => [[name, 1], ['sprites/tree-beech', 1.08], ['sprites/tree-elm', 1.04]]; // round; airy with a slim trunk; high
const SETS = [
    rocks('encounter/rock'), rocks('encounter/rock-sand'), rocks('encounter/rock-fire'), rocks('adventure/snow-rock'),
    [['adventure/snow-fir', 1], ['adventure/snow-fir-2', 1.1], ['adventure/snow-fir-3', 1.1]],
    leafy('sprites/tree-oak'), leafy('sprites/tree-linden'),
    [['encounter/reeds', 1], ['encounter/reeds-2', 1], ['garden/things/reeds-green', 0.8]],
    [['encounter/bush', 1], ['sprites/bush-wide', 0.95], ['sprites/bush-tall', 1.2], ['adventure/berry-bush-empty', 1.24]],
    [['adventure/snow-bush', 1], ['adventure/snow-bush-empty', 1]],
    [['encounter/grass', 1], ['sprites/grass-tall', 1.12], ['sprites/grass-seed', 1.1]],
    [['encounter/flowers', 1], ['sprites/flowers-blue', 1.2], ['sprites/flowers-poppy', 1.2]],
    [['encounter/poppies', 1], ['sprites/flowers-poppy', 1.36]],
];
export const ALIKE = new Map(SETS.map((set) => [set[0][0], set]));
