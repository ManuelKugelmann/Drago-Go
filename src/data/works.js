// What the dragons of a valley in the hollow world wish for (src/map/works.js): one large thing in each valley, built in steps by the child and its dragon. What stands there stays.
// By the id of the valley (data/hollowWorld.js). at: metres east and north of the middle of the valley; name, wish, where: said on the map, the last one to a child that comes into the valley; stands: when all of it is there; scene: where the dragon asks (data/scenes.js).
// ground: what is there from the start; steps: what is built, one after the other: part: its pictures; whom: for what something is missing; price: of what is gathered (care/materials.js); hello: the dragon before its questions;
// done: when it stands; sums: which of data/workSums.js are asked there.
// lights: what glows there when it is dark outside, { x, y, r }: shares of the picture.
// Pictures: { art: public/art/<art>.webp, x: the middle, y: the foot, wide: shares of the whole picture, cut: [left, top, wide, high] shares of the painting }
export const WORKS = {
    forest: {
        name: 'Baumhaus', at: [302, -214], scene: 'forest',
        wish: 'Die Walddrachen wünschen sich ein Baumhaus!', where: 'Kommst du zum großen Baum?',
        stands: 'Das Baumhaus steht! Hier treffen sich jetzt gern Walddrachen.',
        ground: [{ art: 'garden/things/tree-green', x: 0.5, y: 0.93, wide: 0.94 }],
        steps: [
            { part: [{ art: 'garden/things/ladder-wood', x: 0.41, y: 0.94, wide: 0.096 }], whom: 'die Leiter', price: { wood: 6 }, sums: 'ladder', hello: 'Wir bauen die Leiter! Was brauchen wir alles?', done: 'Die Leiter steht! Jetzt fehlt noch das Haus.' },
            { part: [{ art: 'garden/things/house-green', x: 0.5, y: 0.56, wide: 0.44 }], whom: 'das Haus', price: { wood: 8, fibre: 4 }, sums: 'house', lights: [{ x: 0.403, y: 0.429, r: 0.055 }, { x: 0.598, y: 0.429, r: 0.055 }], hello: 'Jetzt kommt das Haus dran! Rechnest du mit?', done: 'Das Haus ist fertig! Jetzt fehlen noch Lampe und Fahne.' },
            {
                part: [{ art: 'garden/things/flag-star', x: 0.66, y: 0.185, wide: 0.075 }, { art: 'garden/things/lantern-yellow', x: 0.31, y: 0.55, wide: 0.085, cut: [0.53, 0.1, 0.27, 0.52] }],
                lights: [{ x: 0.336, y: 0.458, r: 0.12 }],
                whom: 'Lampe und Fahne', price: { crystal: 3, fibre: 2 }, sums: 'lamp', hello: 'Noch Lampe und Fahne! Hilfst du mir dabei?', done: 'Die Lampe leuchtet, und die Fahne weht!',
            },
        ],
    },
};

/** Questions in a step: the first ones reckon what is being built, the others are of the dragon's own subject. */
export const WORK_TASKS = { all: 5, sums: 3 };
export const WORK_WORDS = {
    praise: ['Passt genau!', 'Das hält!', 'Richtig, weiter geht es!'],
    alone: 'Such dir erst einen Drachen. Dann baut ihr zusammen!',
    materials: { stone: ['ein Stein', 'Steine'], wood: ['ein Stück Holz', 'Stück Holz'], crystal: ['ein Kristall', 'Kristalle'], fibre: ['ein Bündel Gras', 'Bündel Gras'] },
    missing: (whom, what, one) => `Für ${whom} ${one ? 'fehlt' : 'fehlen'} noch ${what}.`,
    sources: (what, where) => `${what} findet ihr ${where}.`,
    sourceNames: { stone: 'Steine', wood: 'Holz', crystal: 'Kristalle', fibre: 'Gras' },
};
