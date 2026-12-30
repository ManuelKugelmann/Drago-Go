// What the dragons of a valley in the hollow world wish for (src/map/works.js): one large thing in each valley, built in steps by the child and its dragon. What stands there stays.
// By the id of the valley (data/hollowWorld.js). at: metres east and north of the middle of the valley; name, wish, where: said on the map, the last one to a child that comes into the valley; stands: when all of it is there; scene: where the dragon asks (data/scenes.js).
// ground: what is there from the start; steps: what is built, one after the other: part: its pictures; whom: for what something is missing; price: of what is gathered (care/materials.js); hello: the dragon before its questions;
// done: when it stands; sums: which of data/workSums.js are asked there.
// instead: its picture shows the whole thing as it is then, and takes the place of all before it; what is not there yet is seen faintly as it will be in the end.
// lights: what glows there when it is dark outside, { x, y, r }: shares of the picture.
// Pictures: { art: public/art/<art>.webp, x: the middle, y: the foot, wide: shares of the whole picture }. Those in public/art/works/ fit over the tree at its own place and size (scripts/join-treehouse.py).
const whole = (id, step) => [{ art: `works/${id}-${step}`, x: 0.5, y: 0.93, wide: 0.86 }];
/** The three pictures of one thing, from its first step to its last: each shows all that stands by then, so it takes the place of the one before. */
const grown = (id, steps) => steps.map((step, i) => ({ instead: true, part: whole(id, i + 1), ...step }));

export const WORKS = {
    forest: {
        name: 'Baumhaus', at: [302, -214], scene: 'forest',
        wish: 'Die Walddrachen wünschen sich ein Baumhaus!', where: 'Kommst du zum großen Baum?',
        stands: 'Das Baumhaus steht! Hier treffen sich jetzt gern Walddrachen.',
        ground: [{ art: 'garden/things/tree-green', x: 0.5, y: 0.93, wide: 0.94 }],
        steps: [
            { part: [{ art: 'works/forest-ladder', x: 0.5, y: 0.93, wide: 0.94 }], whom: 'die Leiter', price: { wood: 6 }, sums: 'ladder', hello: 'Wir bauen die Leiter! Was brauchen wir alles?', done: 'Die Leiter steht! Jetzt fehlt noch das Haus.' },
            { part: [{ art: 'works/forest-house', x: 0.5, y: 0.93, wide: 0.94 }], whom: 'das Haus', price: { wood: 8, fibre: 4 }, sums: 'house', lights: [{ x: 0.407, y: 0.428, r: 0.055 }, { x: 0.593, y: 0.428, r: 0.055 }], hello: 'Jetzt kommt das Haus dran! Rechnest du mit?', done: 'Das Haus ist fertig! Jetzt fehlen noch Lampe und Fahne.' },
            {
                part: [{ art: 'works/forest-lamp', x: 0.5, y: 0.93, wide: 0.94 }],
                lights: [{ x: 0.664, y: 0.615, r: 0.12 }],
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
