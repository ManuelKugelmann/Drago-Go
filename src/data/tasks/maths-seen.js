// What is said about the drawings a maths task shows (tasks/maths-seen.js).
// SHAPES: name of the drawing (tasks/seen-drawing.js) | from: the class | what it is called | two it is mistaken for, never one it is as well (a square is a rectangle, too, a cube is a cuboid) | why.
export const SHAPES = [
    { name: 'circle', from: 0, forms: ['Kreis', 'Quadrat', 'Dreieck'], why: 'Er ist rund und hat keine Ecke: Das ist ein Kreis.' },
    { name: 'triangle', from: 0, forms: ['Dreieck', 'Rechteck', 'Quadrat'], why: 'Es hat drei Ecken und drei Seiten: Das ist ein Dreieck.' },
    { name: 'square', from: 0, forms: ['Quadrat', 'Dreieck', 'Kreis'], why: 'Vier gleiche Ecken und vier gleich lange Seiten: Das ist ein Quadrat.' },
    { name: 'rectangle', from: 0, forms: ['Rechteck', 'Quadrat', 'Dreieck'], why: 'Vier gleiche Ecken, aber zwei lange und zwei kurze Seiten: Das ist ein Rechteck.' },
    { name: 'cube', body: true, from: 1, forms: ['Würfel', 'Kugel', 'Quadrat'], why: 'Alle Flächen sind gleich große Quadrate: Das ist ein Würfel.' },
    { name: 'ball', body: true, from: 1, forms: ['Kugel', 'Kreis', 'Kegel'], why: 'Sie hat keine Ecke und rollt in alle Richtungen: Das ist eine Kugel.' },
    { name: 'box', body: true, from: 2, forms: ['Quader', 'Würfel', 'Pyramide'], why: 'Er ist wie ein Schuhkarton, länger als hoch: Das ist ein Quader.' },
    { name: 'cylinder', body: true, from: 2, forms: ['Zylinder', 'Kegel', 'Kugel'], why: 'Oben und unten ist ein Kreis, wie bei einer Dose: Das ist ein Zylinder.' },
    { name: 'cone', body: true, from: 2, forms: ['Kegel', 'Pyramide', 'Zylinder'], why: 'Unten ist ein Kreis, oben eine Spitze: Das ist ein Kegel.' },
    { name: 'pyramid', body: true, from: 2, forms: ['Pyramide', 'Kegel', 'Quader'], why: 'Unten ist ein Viereck, und Dreiecke treffen sich oben in einer Spitze: Das ist eine Pyramide.' },
];

/** Money in the hand, by class: pieces in cents, how many of them, and up to how much; coins: euro and cent together. */
export const PURSES = [
    { from: 0, piles: [{ pieces: [100, 200, 500], many: [2, 3], most: 1000 }] },
    { from: 1, piles: [{ pieces: [100, 200, 500, 1000], many: [3, 4], most: 2000 }] },
    { from: 2, piles: [{ pieces: [100, 200, 500, 1000, 2000, 5000], many: [3, 5], most: 10000 }, { pieces: [1, 2, 5, 10, 20, 50], many: [3, 5], most: 100 }] },
    { from: 3, both: true, piles: [{ pieces: [100, 200, 500, 1000, 2000], many: [2, 3], most: 5000 }, { pieces: [1, 2, 5, 10, 20, 50], many: [2, 3], most: 99 }] },
];

/** What the dragons in a tally list or a chart like: short words, all in the plural. */
export const COUNTED = ['Äpfel', 'Birnen', 'Nüsse', 'Beeren', 'Pilze', 'Kirschen'];

/** What a pattern repeats, by class; each letter becomes one of three shapes. */
export const UNITS = [{ from: 0, unit: 'ab' }, { from: 0, unit: 'aab' }, { from: 0, unit: 'abb' }, { from: 1, unit: 'abc' }, { from: 2, unit: 'aabb' }, { from: 2, unit: 'abcb' }, { from: 2, unit: 'aabc' }];

/** Shapes that can be folded so that both halves fit; turns: the lines, in degrees from the upright one; why there are so many. */
export const FOLDS = [
    { name: 'square', turns: [0, 45, 90, 135], why: 'Längs und quer sind es 2, von Ecke zu Ecke noch 2: 2 + 2 = 4.' },
    { name: 'rectangle', turns: [0, 90], why: 'Längs und quer: Das sind 2. Von Ecke zu Ecke gefaltet passen die Hälften nicht aufeinander.' },
    { name: 'triangle', turns: [0, 60, 120], why: 'Von jeder Ecke zur Mitte der Seite gegenüber: Das sind 3.' },
    { name: 'hexagon', turns: [0, 30, 60, 90, 120, 150], why: '3 gehen durch die Ecken und 3 durch die Mitten der Seiten: 3 + 3 = 6.' },
    { name: 'star', turns: [0, 36, 72, 108, 144], why: 'Durch jede der 5 Zacken geht eine: Das sind 5.' },
    { name: 'arrow', turns: [90], why: 'Nur längs durch die Spitze gefaltet passen beide Hälften aufeinander: Das ist 1.' },
    { name: 'heart', turns: [0], why: 'Nur von oben nach unten gefaltet passen beide Hälften aufeinander: Das ist 1.' },
];

/** Rows of matches (tasks/plane-drawing.js): how many the first picture has, and how many more each next one. */
export const STICKS = [{ form: 'squares', first: 4, more: 3 }, { form: 'triangles', first: 3, more: 2 }, { form: 'houses', first: 6, more: 5 }, { form: 'double', first: 7, more: 5 }];

/** All eleven nets of the cube, row by row (tasks/maths-space.js), and some that look like one but bring two squares to the same side. */
export const NETS = ['#.../####/#...', '#.../####/.#..', '#.../####/..#.', '#.../####/...#', '.#../####/.#..', '.#../####/..#.', '###../..###', '##../.###/.#..', '##../.###/..#.', '##../.###/...#', '##../.##./..##'];
export const NOT_NETS = ['#..../#####', '.#.../#####', '..#../#####', '#.#./####', '#..#/####', '#../###/#.#', '###./#.##', '##.../.####'];

/** By the quarters of a wave a curve is ahead of sin(x): its sign, its name, what is to be seen at x = 0. */
const STARTS = [['', 'sin', 'geht es aus der Mitte hinauf'], ['', 'cos', 'ist sie ganz oben'], ['−', 'sin', 'geht es aus der Mitte hinunter'], ['−', 'cos', 'ist sie ganz unten']];
const HEIGHTS = [[1, 0], [1, 1], [1, 2], [1, -1], [1, -2], [2, 0], [2, 1], [2, -1], [3, 0]]; // how high, how far moved up: never further than 3 from the axis; one that goes so far is never fast, too: it would leave no room for the numbers beside it
const LONGEST_TERM = 15; // letters, for a choice
const signed = (number) => `${number < 0 ? '−' : ''}${Math.abs(number)}`;
/** Sine curves (tasks/maths-curves.js); numbers: how high, how fast, moved up, quarters of a wave ahead. */
export const WAVES = STARTS.flatMap(([sign, name, there], ahead) => HEIGHTS.flatMap(([high, up]) => (high + Math.abs(up) > 2 ? [1] : [1, 2]).map((fast) => ({
    term: `${sign}${high > 1 ? `${high} · ` : ''}${name}(${fast > 1 ? `${fast} · ` : ''}x)${up ? ` ${up < 0 ? '−' : '+'} ${Math.abs(up)}` : ''}`,
    numbers: [high, fast, up, ahead],
    why: `Sie schwingt zwischen ${signed(up - high)} und ${signed(up + high)}, eine Welle ist ${fast > 1 ? 'nur π' : '2π'} lang, und bei x = 0 ${there}`,
})))).filter(({ term }) => term.length <= LONGEST_TERM);
