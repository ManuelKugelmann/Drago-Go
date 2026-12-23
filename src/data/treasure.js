// "Schatzkarte": what a child of each grade is asked, and every word the game says.
// The board is a grid of crossings, y upwards. A band holds from its grade until a later one begins.
//   kind 'way'   – steps from a start along the lines. size: crossings across and up; legs: how many parts a way may have;
//                  most: steps of one leg at most; marks: landmarks on the plan a way starts at (0: every way starts at the
//                  flag, which stands where the last treasure lay).
//   kind 'point' – a point (x|y) between two axes that carry the numbers from..to.
//   lines        – share of the clues that name a line and an x instead of the point (0..1).
//   reads        – clues of a round that go the other way: the treasure is marked on the map and the child names its point
//                  (both ways belong to the "Koordinatendarstellung von Punkten"). Never the first clue of a round. Three,
//                  so that six treasures need both ways: who sets every point right but always makes the same mistake
//                  when reading (or the other way round) finds five. Guessing among the three answers can still help.
//   needs        – a topic the class must have had (src/tasks/topics.js); until then the band before it stays.
// Grundschule has no coordinates (LehrplanPLUS M1/2, M3/4): there the game asks ways only.
export const TREASURE_BANDS = [
    { fromGrade: 1, kind: 'way', size: 5, legs: [2], most: 3, marks: 0, source: 'LehrplanPLUS Grundschule M1/2 2.1: Lagebegriffe, Wege nach Anweisung verfolgen' },
    { fromGrade: 2, kind: 'way', size: 5, legs: [2], most: 4, marks: 0, source: 'LehrplanPLUS Grundschule M1/2 2.1: Lagebegriffe, Wege nach Anweisung verfolgen' },
    { fromGrade: 3, kind: 'way', size: 6, legs: [2, 2, 3], most: 4, marks: 3, source: 'LehrplanPLUS Grundschule M3/4 2.1: Lagepläne zur Orientierung nutzen' },
    { fromGrade: 4, kind: 'way', size: 6, legs: [2, 3], most: 5, marks: 3, source: 'LehrplanPLUS Grundschule M3/4 2.1: Lagepläne zur Orientierung nutzen' },
    { fromGrade: 5, kind: 'point', from: 0, to: 6, lines: 0, reads: 3, source: 'LehrplanPLUS Gymnasium M5 2: Koordinatendarstellung von Punkten' },
    { fromGrade: 5, needs: 'math:negativeSums', kind: 'point', from: -3, to: 3, lines: 0, reads: 3, source: 'LehrplanPLUS Gymnasium M5 1.1 (ganze Zahlen) und M5 2 (Koordinatensystem)' },
    { fromGrade: 8, needs: 'math:functionValue', kind: 'point', from: -3, to: 3, lines: 0.5, reads: 3, source: 'LehrplanPLUS Gymnasium M8 2: y = m · x + t als Gerade, Punkte darauf' },
];

/** Landmarks of the plan. `at` reads after "Start". */
export const TREASURE_MARKS = [
    { id: 'tree', at: 'beim Apfelbaum' },
    { id: 'rock', at: 'beim Felsen' },
    { id: 'hut', at: 'bei der Hütte' },
    { id: 'well', at: 'beim Brunnen' },
    { id: 'signpost', at: 'beim Wegweiser' },
];
export const TREASURE_FLAG = { id: 'flag', at: 'bei der Fahne' };

const MINUS = '−';
const number = (value) => (value < 0 ? `${MINUS}${-value}` : `${value}`);
const across = (x) => (x === 0 ? 'gar nicht zur Seite' : `${Math.abs(x)} nach ${x > 0 ? 'rechts' : 'links'}`);
const upwards = (y) => (y === 0 ? 'gar nicht nach oben' : `${Math.abs(y)} nach ${y > 0 ? 'oben' : 'unten'}`);

export const TREASURE_TEXT = {
    // what the dragon says while a round runs fits two rows on the narrowest phone (about 54 letters): the map keeps its room
    first: (needed, clues) => `Wo liegt der Schatz? Schaffst du ${needed} von ${clues}?`,
    next: (number, clues) => `Schatz ${number} von ${clues}: Wo liegt er?`,
    read: (number, clues) => `Schatz ${number} von ${clues}: Lies ab, wo das Kreuz ist.`,
    dig: 'Hier graben!',
    teach: 'Tippe die Stelle auf der Karte an.',
    teachDig: 'Passt die Stelle? Dann grabe!',
    teachRead: 'Tippe an, was zum Kreuz passt.',
    found: ['Gefunden!', 'Ein Schatz!', 'Genau da!'],
    missed: 'Hier liegt nichts. So geht der Weg.',
    swapped: 'Fast! Erst zur Seite, dann nach oben.',
    mirrored: 'Fast! Das war die andere Richtung.',
    sign: 'Fast! Achte auf das Minuszeichen.',
    lost: (right, clues, name, needed) => `${right} von ${clues} Schätzen gefunden. ${name} sucht gern noch einmal mit dir. Schaffst du ${needed}?`,
    start: (at) => `Start ${at}`,
    leg: (steps, direction) => `${steps === 1 ? '1 Schritt' : `${steps} Schritte`} nach ${{ right: 'rechts', left: 'links', up: 'oben', down: 'unten' }[direction]}`,
    point: (x, y) => `(${number(x)}|${number(y)})`,
    pointAsk: 'Der Schatz liegt bei',
    pointOpen: '(?|?)', // on the slip while the child reads the point off the map
    pointWhy: (x, y) => `Erst ${across(x)}, dann ${upwards(y)}.`,
    line: (m, t) => `y = ${m === 1 ? '' : m === -1 ? MINUS : `${number(m)} · `}x${t === 0 ? '' : ` ${t < 0 ? MINUS : '+'} ${Math.abs(t)}`}`,
    lineAsk: 'Der Schatz liegt auf', // short: the slip keeps one row for it on the narrowest phone
    lineAt: (x) => `bei x = ${number(x)}`,
    lineWhy: (m, t, x, y) => `y = ${number(m)} · ${x < 0 ? `(${number(x)})` : x}${t === 0 ? '' : ` ${t < 0 ? MINUS : '+'} ${Math.abs(t)}`} = ${number(y)}. Der Schatz liegt bei (${number(x)}|${number(y)}).`,
};
