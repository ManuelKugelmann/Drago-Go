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
