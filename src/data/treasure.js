// "Schatzkarte": what a child of each grade is asked, and every word the game says.
// The board is a grid of crossings, y upwards. A band holds from its grade until a later one begins.
//   kind 'way'   – steps from a start along the lines. size: crossings across and up; legs: how many parts a way may have;
//                  most: steps of one leg at most; marks: landmarks on the plan a way starts at (0: every way starts at the
//                  flag, which stands where the last treasure lay).
//   kind 'point' – a point (x|y) between two axes that carry the numbers from..to.
//   lines        – share of the clues that give the point by something to be worked out instead of naming it (0..1), one of `asks` by chance (src/games/treasure/graphs.js, `line`: clues.js).
//                  line: a line and an x; mirror: a point and where it is mirrored; cross: where two lines meet; curve: a parabola and an x; peak: its vertex; even: a graph with a symmetry;
//                  turn: a highest or lowest point; bend: a point of inflection; corner: the fourth one of a parallelogram; halfway: the middle between two points.
//   reads        – clues of a round that go the other way: the treasure is marked on the map and the child names its point
//                  (both ways belong to the "Koordinatendarstellung von Punkten"). Never the first clue of a round. Three,
//                  so that six treasures need both ways: who sets every point right but always makes the same mistake
//                  when reading (or the other way round) finds five. Guessing among the three answers can still help.
//   steps        – how the number of steps is written from the second clue on, one of these by chance: { whole } – what is missing
//                  to it (100 − 97), { by } – a task of dividing by one of these (24 : 8). One that waits for a topic is left out until then.
//   needs        – a topic the class must have had (src/tasks/topics.js); until then the band before it stays.
// Grundschule has no coordinates (LehrplanPLUS M1/2, M3/4): there the game asks ways only.
import { MINUS, whole } from '../tasks/notation.js';

// Of the exercise book: the chapter a treasure dug up at the right place counts for. A way whose steps are tasks: by the task of its first leg
// (whole: what is missing to a number, by: a division); a way with plain steps is counting, no chapter. A point read or found, and a point on a line.
export const TREASURE_CHAPTERS = { whole: 'math:minus', by: 'math:divide', point: 'math:gridPoint', read: 'math:gridPoint', line: 'math:functionValue',
    mirror: 'math:mirroredPoint', cross: 'math:equationPair', curve: 'math:quadraticValue', peak: 'math:vertex', even: 'math:symmetry', turn: 'math:turning', bend: 'math:inflection',
    corner: 'math:betweenPoints', halfway: 'math:betweenPoints' };
/** What is not asked before the class has had it, though its band has begun. */
export const TREASURE_NEEDS = { cross: 'math:equationPair', peak: 'math:vertex', bend: 'math:inflection' };

export const TREASURE_BANDS = [
    { fromGrade: 1, kind: 'way', size: 5, legs: [2], most: 3, marks: 0, steps: [{ whole: 10 }], source: 'LehrplanPLUS Grundschule M1/2 2.1: Lagebegriffe, Wege nach Anweisung verfolgen' },
    { fromGrade: 2, kind: 'way', size: 5, legs: [2], most: 4, marks: 0, steps: [{ whole: 10 }, { whole: 20 }, { whole: 100, needs: 'math:range' }, { by: [2, 5, 10], needs: 'math:divide' }, { by: [2, 5, 10], needs: 'math:divide' }], source: 'LehrplanPLUS Grundschule M1/2 2.1: Lagebegriffe, Wege nach Anweisung verfolgen' },
    { fromGrade: 3, kind: 'way', size: 6, legs: [2, 2, 3], most: 4, marks: 3, steps: [{ whole: 100 }, { by: [3, 4, 6, 7, 8, 9], needs: 'math:divide' }, { by: [3, 4, 6, 7, 8, 9], needs: 'math:divide' }], source: 'LehrplanPLUS Grundschule M3/4 2.1: Lagepläne zur Orientierung nutzen' },
    { fromGrade: 4, kind: 'way', size: 6, legs: [2, 3], most: 5, marks: 3, steps: [{ whole: 1000 }, { by: [3, 4, 6, 7, 8, 9] }, { by: [6, 7, 8, 9] }], source: 'LehrplanPLUS Grundschule M3/4 2.1: Lagepläne zur Orientierung nutzen' },
    { fromGrade: 5, kind: 'point', from: 0, to: 6, lines: 0, reads: 3, source: 'LehrplanPLUS Gymnasium M5 2: Koordinatendarstellung von Punkten' },
    { fromGrade: 5, needs: 'math:negativeSums', kind: 'point', from: -3, to: 3, lines: 0, reads: 3, source: 'LehrplanPLUS Gymnasium M5 1.1 (ganze Zahlen) und M5 2 (Koordinatensystem)' },
    { fromGrade: 7, needs: 'math:mirroredPoint', kind: 'point', from: -3, to: 3, lines: 0.5, asks: ['mirror'], reads: 3, source: 'LehrplanPLUS Gymnasium M7: Achsen- und Punktspiegelung' },
    { fromGrade: 8, needs: 'math:functionValue', kind: 'point', from: -3, to: 3, lines: 0.5, asks: ['line', 'cross'], reads: 3, source: 'LehrplanPLUS Gymnasium M8 2: y = m · x + t als Gerade, Punkte darauf, Schnittpunkt zweier Geraden' },
    { fromGrade: 9, needs: 'math:quadraticValue', kind: 'point', from: -3, to: 3, lines: 1, asks: ['curve', 'peak', 'cross'], reads: 0, source: 'LehrplanPLUS Gymnasium M9: quadratische Funktionen, Scheitel der Parabel' },
    { fromGrade: 10, needs: 'math:symmetry', kind: 'point', from: -3, to: 3, lines: 1, asks: ['even', 'curve', 'peak', 'cross'], reads: 0, source: 'LehrplanPLUS Gymnasium M10: ganzrationale Funktionen, Symmetrie des Graphen' },
    { fromGrade: 11, needs: 'math:turning', kind: 'point', from: -3, to: 3, lines: 1, asks: ['turn', 'turn', 'bend', 'even', 'peak'], reads: 0, source: 'LehrplanPLUS Gymnasium M11: Extrem- und Wendepunkte' },
    { fromGrade: 12, needs: 'math:betweenPoints', kind: 'point', from: -3, to: 3, lines: 1, asks: ['corner', 'halfway', 'turn', 'bend'], reads: 0, source: 'LehrplanPLUS Gymnasium M12: Vektoren im Koordinatensystem' },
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

/** The right side of an equation: [[1, 'x²'], [-3, 'x'], [2, '']] -> x² − 3 · x + 2 */
const terms = (list) => list.filter(([many]) => many).map(([many, of], i) => `${many < 0 ? (i ? ` ${MINUS} ` : MINUS) : i ? ' + ' : ''}${of ? `${Math.abs(many) === 1 ? '' : `${Math.abs(many)} · `}${of}` : Math.abs(many)}`).join('') || '0';
const inBrackets = (x) => (x < 0 ? `(${MINUS}${-x})` : `${x}`);
const TO = { right: 'rechts', left: 'links', up: 'oben', down: 'unten' };
const number = (value) => (value < 0 ? `${MINUS}${-value}` : `${value}`);
const across = (x) => (x === 0 ? 'gar nicht zur Seite' : `${Math.abs(x)} nach ${x > 0 ? 'rechts' : 'links'}`);
const upwards = (y) => (y === 0 ? 'gar nicht nach oben' : `${Math.abs(y)} nach ${y > 0 ? 'oben' : 'unten'}`);

export const TREASURE_TEXT = {
    // what the dragon says while a round runs fits two rows on the narrowest phone (about 54 letters): the map keeps its room
    first: (needed, clues) => `Wo liegt der Schatz? Schaffst du ${needed} von ${clues}?`,
    next: (number, clues) => `Schatz ${number} von ${clues}: Wo liegt er?`,
    read: (number, clues) => `Schatz ${number} von ${clues}: Lies ab, wo das Kreuz ist.`,
    dig: 'Hier graben!',
    found: ['Gefunden!', 'Ein Schatz!', 'Genau da!'],
    missed: 'Hier liegt nichts. So geht der Weg.',
    miscounted: 'Schau, so viele Schritte sind es.',
    swapped: 'Fast! Erst zur Seite, dann nach oben.',
    mirrored: 'Fast! Das war die andere Richtung.',
    sign: 'Fast! Achte auf das Minuszeichen.',
    lost: (right, clues, name, needed) => `${right} von ${clues} Schätzen gefunden. ${name} sucht gern noch einmal mit dir. Schaffst du ${needed}?`,
    start: (at) => `Start ${at}`,
    leg: (steps, direction) => `${steps === 1 ? '1 Schritt' : `${steps} Schritte`} nach ${TO[direction]}`,
    legTask: (task, direction) => `${task} nach ${TO[direction]}`,
    legSolved: (task, steps, direction) => `${task} = ${steps} nach ${TO[direction]}`,
    missing: (all, steps) => `${whole(all)}\u00a0${MINUS}\u00a0${whole(all - steps)}`, // with no-break spaces; from a thousand on with the gap of the task sheet
    shared: (by, steps) => `${by * steps}\u00a0:\u00a0${by}`,
    point: (x, y) => `(${number(x)}|${number(y)})`,
    pointAsk: 'Der Schatz liegt bei',
    pointOpen: '(?|?)', // on the slip while the child reads the point off the map
    pointWhy: (x, y) => `Erst ${across(x)}, dann ${upwards(y)}.`,
    line: (m, t) => `y = ${m === 1 ? '' : m === -1 ? MINUS : `${number(m)} · `}x${t === 0 ? '' : ` ${t < 0 ? MINUS : '+'} ${Math.abs(t)}`}`,
    graph: (list) => `y = ${terms(list)}`,
    mirrorAsk: 'Der Schatz ist der Spiegelpunkt von',
    mirrorAt: { x: 'an der x-Achse', y: 'an der y-Achse', both: 'am Ursprung' },
    mirrorWhy: { x: (at) => `An der x-Achse dreht sich das Vorzeichen von y um: ${at}.`, y: (at) => `An der y-Achse dreht sich das Vorzeichen von x um: ${at}.`, both: (at) => `Am Ursprung drehen sich beide Vorzeichen um: ${at}.` },
    crossAsk: 'Der Schatz liegt im Schnittpunkt von',
    crossWhy: (one, two, x, y) => `${terms(one)} = ${terms(two)} gilt für x = ${number(x)}. Dann ist y = ${number(y)}.`,
    curveWhy: ([a, b, c], x, y) => `y = ${a < 0 ? MINUS : ''}${inBrackets(x)}²${b ? ` ${b < 0 ? MINUS : '+'} ${Math.abs(b) === 1 ? '' : `${Math.abs(b)} · `}${inBrackets(x)}` : ''}${c ? ` ${c < 0 ? MINUS : '+'} ${Math.abs(c)}` : ''} = ${number(y)}. Der Schatz liegt bei (${number(x)}|${number(y)}).`,
    peakAsk: 'Der Schatz liegt im Scheitel von',
    peak: (a, x, y) => `y = ${a === 1 ? '' : a === -1 ? MINUS : `${number(a)} · `}(x ${x < 0 ? '+' : MINUS} ${Math.abs(x)})²${y ? ` ${y < 0 ? MINUS : '+'} ${Math.abs(y)}` : ''}`,
    peakWhy: (x, y) => `Die Klammer ist 0 für x = ${number(x)}. Dort liegt der Scheitel: (${number(x)}|${number(y)}).`,
    evenAsk: { y: 'Graph, symmetrisch zur y-Achse:', both: 'Graph, symmetrisch zum Ursprung:' },
    even: (x, y) => `f(${number(x)}) = ${number(y)}`,
    evenAt: (x) => `Schatz bei x = ${number(x)}`,
    evenWhy: { y: (x, y) => `Zur y-Achse: f(${MINUS}x) = f(x), also f(${number(x)}) = ${number(y)}.`, both: (x, y) => `Zum Ursprung: f(${MINUS}x) = ${MINUS}f(x), also f(${number(x)}) = ${number(y)}.` },
    turnAsk: { high: 'Der Schatz liegt im Hochpunkt von', low: 'Der Schatz liegt im Tiefpunkt von', bend: 'Der Schatz liegt im Wendepunkt von' },
    turnWhy: (slope, zeros, name, x, y) => `y′ = ${terms(slope)} = 0 für x = ${zeros.map(number).join(' und ')}. ${name === 'high' ? 'Hochpunkt' : 'Tiefpunkt'}: (${number(x)}|${number(y)}).`,
    bendWhy: (second, x, y) => `y″ = ${terms(second)} = 0 für x = ${number(x)}. Wendepunkt: (${number(x)}|${number(y)}).`,
    cornerAsk: 'Parallelogramm ABCD: Schatz bei D',
    named: (name, { x, y }) => `${name}(${number(x)}|${number(y)})`,
    cornerWhy: (a, b, c, d) => `D = A + C ${MINUS} B: x = ${number(a.x)} + ${inBrackets(c.x)} ${MINUS} ${inBrackets(b.x)} = ${number(d.x)}, y = ${number(a.y)} + ${inBrackets(c.y)} ${MINUS} ${inBrackets(b.y)} = ${number(d.y)}.`,
    halfwayAsk: 'Der Schatz liegt in der Mitte von',
    halfwayWhy: (a, b, m) => `x = (${number(a.x)} + ${inBrackets(b.x)}) : 2 = ${number(m.x)}, y = (${number(a.y)} + ${inBrackets(b.y)}) : 2 = ${number(m.y)}.`,
    lineAsk: 'Der Schatz liegt auf', // short: the slip keeps one row for it on the narrowest phone
    lineAt: (x) => `bei x = ${number(x)}`,
    lineWhy: (m, t, x, y) => `y = ${number(m)} · ${x < 0 ? `(${number(x)})` : x}${t === 0 ? '' : ` ${t < 0 ? MINUS : '+'} ${Math.abs(t)}`} = ${number(y)}. Der Schatz liegt bei (${number(x)}|${number(y)}).`,
};
