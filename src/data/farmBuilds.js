// What a child can build on the farm out of what it has gathered (care/materials.js); rules: care/builds.js, where they stand: farm/layout.js.
// whom: as the dragon says it when something is missing; art: public/art/<art>.webp; high: units of the hill (a dragon is 1.9); at: x, z of its foot behind the beds, where there is room; price: what it takes; helps: the crops of which every harvest gives one more;
// asks: the list of data/nature.js its questions come from, before it is built and later as often as the child touches it; line: said when it stands.
export const BUILDS = {
    hive: { name: 'Bienenkorb', whom: 'Für den Bienenkorb', art: 'farm/hive', high: 1.3, at: [1.1, -5.4], price: { wood: 2, fibre: 3 }, helps: ['flowers', 'currants', 'strawberry', 'pumpkin'], asks: 'bees', line: 'Die Bienen ziehen ein! Jetzt gibt es mehr Honig, Beeren und Kürbisse.' },
    glass: { name: 'Gewächshaus', whom: 'Für das Gewächshaus', art: 'farm/glass', high: 2, at: [-2.4, -5.6], price: { stone: 2, crystal: 2, wood: 1 }, helps: ['chili', 'cactus', 'tomato'], asks: 'glass', line: 'Schön warm! Das mögen Chili und Kaktus. Jetzt gibt es mehr davon.' },
    compost: { name: 'Kompost', whom: 'Für den Kompost', art: 'farm/compost', high: 1.05, at: [-0.35, -5.45], price: { stone: 3, wood: 2 }, helps: ['cress', 'flax', 'hazel', 'carrot', 'potato', 'wheat'], asks: 'soil', line: 'Daraus wird gute Erde! Das mögen Kresse, Lein und Hasel.' },
};

/** Who has too little of a material is told where it comes from. */
export const SOURCES = {
    stone: 'Steine liegen in den Höhlen.',
    wood: 'Holz gibt es, wo Baumstämme liegen.',
    crystal: 'Kristalle findest du in den Höhlen.',
    fibre: 'Fasern gibt es vom Lein.',
};
