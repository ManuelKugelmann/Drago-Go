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
    lake: {
        name: 'Leuchtturm', at: [-8, -248], scene: 'meadow',
        wish: 'Im Seetal wünschen sich alle einen Leuchtturm!', where: 'Kommst du ans Ufer?',
        stands: 'Der Leuchtturm steht! Jetzt findet jeder nach Hause.', ground: [],
        steps: grown('lake', [
            { whom: 'den Sockel', price: { stone: 6 }, sums: 'wall', hello: 'Zuerst kommt der Sockel. Wie viele Steine brauchen wir?', done: 'Der Sockel hält! Jetzt bauen wir den Turm.' },
            { whom: 'den Turm', price: { stone: 8, wood: 3 }, sums: 'wall', hello: 'Jetzt wächst der Turm! Rechnest du mit?', done: 'Der Turm ist hoch genug! Jetzt fehlt noch das Licht.' },
            { whom: 'das Licht', price: { crystal: 4, wood: 3 }, sums: 'lamp', lights: [{ x: 0.5, y: 0.186, r: 0.12 }], hello: 'Noch das Licht ganz oben! Hilfst du mir?', done: 'Das Licht brennt! Man sieht es auf dem ganzen See.' },
        ]),
    },
    ice: {
        name: 'Eisrutsche', at: [-104, -136], scene: 'ice',
        wish: 'Die Eisdrachen wünschen sich eine Rutsche!', where: 'Kommst du aufs Eis?',
        stands: 'Die Rutsche steht! Hier rutschen jetzt alle um die Wette.', ground: [],
        steps: grown('ice', [
            { whom: 'die Leiter', price: { wood: 6 }, sums: 'ladder', hello: 'Zuerst die Leiter, sonst kommt keiner hinauf!', done: 'Die Leiter steht! Jetzt kommt die Rutsche.' },
            { whom: 'die Rutsche', price: { crystal: 5, wood: 4 }, sums: 'slide', hello: 'Jetzt die Rutsche! Rechnest du mit?', done: 'Hui, ist die glatt! Jetzt fehlen noch die Lichter.' },
            { whom: 'die Lichter', price: { crystal: 3, fibre: 2 }, sums: 'lamp', lights: [[0.227, 0.214], [0.384, 0.202], [0.526, 0.235], [0.842, 0.249]].map(([x, y]) => ({ x, y, r: 0.06 })), hello: 'Mit Lichtern rutschen wir auch am Abend!', done: 'Die Lichter leuchten!' },
        ]),
    },
    mountain: {
        name: 'Sternwarte', at: [88, 40], scene: 'mountain',
        wish: 'Die Bergdrachen wünschen sich eine Sternwarte!', where: 'Kommst du auf den Berg?',
        stands: 'Die Sternwarte steht! Von hier sieht man bis zur anderen Seite.', ground: [],
        steps: grown('mountain', [
            { whom: 'die Mauer', price: { stone: 8 }, sums: 'wall', hello: 'Zuerst die runde Mauer. Wie viele Steine brauchen wir?', done: 'Die Mauer steht! Jetzt kommt das Dach.' },
            { whom: 'das Dach', price: { wood: 6, fibre: 3 }, sums: 'house', hello: 'Jetzt das runde Dach! Rechnest du mit?', done: 'Das Dach ist drauf! Jetzt fehlt noch das Fernrohr.' },
            { whom: 'das Fernrohr', price: { crystal: 4, wood: 2 }, sums: 'far', hello: 'Noch das Fernrohr! Was sehen wir wohl alles?', done: 'Schau mal durch! So nah war alles noch nie.' },
        ]),
    },
    desert: {
        name: 'Sonnenuhr', at: [-216, -104], scene: 'desert',
        wish: 'Die Wüstendrachen wünschen sich eine Sonnenuhr!', where: 'Kommst du in den Sand?',
        stands: 'Die Sonnenuhr geht! Ihr Schatten zeigt die Zeit.', ground: [],
        steps: grown('desert', [
            { whom: 'den Boden', price: { stone: 6 }, sums: 'floor', hello: 'Zuerst der runde Boden. Wie viele Platten brauchen wir?', done: 'Der Boden liegt! Jetzt kommen die Stunden.' },
            { whom: 'die Stundensteine', price: { stone: 5, crystal: 2 }, sums: 'clock', hello: 'Für jede Stunde ein Stein! Rechnest du mit?', done: 'Alle Stunden stehen! Jetzt fehlt noch der Zeiger.' },
            { whom: 'den Zeiger', price: { wood: 5, crystal: 2 }, sums: 'clock', hello: 'Noch der Zeiger! Er wirft den Schatten.', done: 'Der Schatten wandert!' },
        ]),
    },
    sky: {
        name: 'Windmühle', at: [152, -168], scene: 'meadow',
        wish: 'Die Winddrachen wünschen sich eine Windmühle!', where: 'Kommst du auf die Wiese?',
        stands: 'Die Windmühle steht! Bei jedem Wind mahlt sie Mehl.', ground: [],
        steps: grown('sky', [
            { whom: 'die Mauer', price: { stone: 7, wood: 2 }, sums: 'wall', hello: 'Zuerst die Mauer. Wie viele Steine brauchen wir?', done: 'Die Mauer steht! Jetzt kommen Dach und Flügel.' },
            { whom: 'die Flügel', price: { wood: 8 }, sums: 'house', hello: 'Jetzt Dach und Flügel! Rechnest du mit?', done: 'Die Flügel hängen! Jetzt fehlt noch der Stoff.' },
            { whom: 'die Segel', price: { fibre: 6 }, sums: 'sail', hello: 'Noch Stoff auf die Flügel, dann fängt sie den Wind!', done: 'Der Wind packt zu! Alles ist fest.' },
        ]),
    },
    fire: {
        name: 'Schmiede', at: [8, 120], scene: 'fire',
        wish: 'Die Feuerdrachen wünschen sich eine Schmiede!', where: 'Kommst du zur Glut?',
        stands: 'Die Schmiede steht! Hier glüht jetzt immer etwas.', ground: [],
        steps: grown('fire', [
            { whom: 'die Mauern', price: { stone: 8 }, sums: 'wall', hello: 'Zuerst die Mauern. Wie viele Steine brauchen wir?', done: 'Die Mauern stehen! Jetzt kommt das Dach.' },
            { whom: 'das Dach', price: { wood: 7, fibre: 3 }, sums: 'house', hello: 'Jetzt das Dach! Rechnest du mit?', done: 'Das Dach ist dicht! Jetzt fehlt noch das Feuer.' },
            { whom: 'das Feuer', price: { wood: 3, crystal: 4 }, sums: 'forge', lights: [{ x: 0.492, y: 0.79, r: 0.14 }], hello: 'Noch das Feuer im Herd! Hilfst du mir?', done: 'Es glüht! Vorsicht, warm.' },
        ]),
    },
    water: {
        name: 'Segelboot', at: [-392, 440], scene: 'water',
        wish: 'Die Wasserdrachen wünschen sich ein Segelboot!', where: 'Kommst du an den Strand?',
        stands: 'Das Boot ist fertig! Bald fährt es zu den Inseln.', ground: [],
        steps: grown('water', [
            { whom: 'den Rumpf', price: { wood: 8 }, sums: 'hull', hello: 'Zuerst der Rumpf. Wie viele Bretter brauchen wir?', done: 'Der Rumpf ist dicht! Jetzt kommt der Mast.' },
            { whom: 'den Mast', price: { wood: 4, stone: 2 }, sums: 'ladder', hello: 'Jetzt der Mast, der muss gut stehen!', done: 'Der Mast steht! Jetzt fehlt noch das Segel.' },
            { whom: 'das Segel', price: { fibre: 6, crystal: 1 }, sums: 'sail', lights: [{ x: 0.695, y: 0.492, r: 0.06 }], hello: 'Noch das Segel! Hilfst du mir beim Nähen?', done: 'Das Segel ist oben!' },
        ]),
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
