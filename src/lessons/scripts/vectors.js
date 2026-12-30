// Lessons for class 12: from point to point in space. A script draws its own numbers and gives the steps in which a dragon shows it (plan.js: round). Pure.
import { MINUS } from '../../tasks/notation.js';
import { integer, pick } from '../../tasks/chance.js';

const signed = (number) => String(number).replace('-', MINUS), inBrackets = (number) => (number < 0 ? `(${signed(number)})` : `${number}`), signs = [MINUS];
const triple = (list) => `(${list.map(signed).join('|')})`, less = (a, b) => `${signed(a)} ${MINUS} ${inBrackets(b)} = _`;
const CORNER = `D = A + C ${MINUS} B`.replaceAll(' ', '\u00a0'); // on one line

/** From A to B is B minus A, back again it is the other way round; halfway lies the middle. */
export function targetMinusStart(random) {
    const a = [integer(random, 1, 5), integer(random, -3, -1), integer(random, 5, 8)], way = [2 * integer(random, 1, 3), integer(random, 2, 5), -integer(random, 2, 4)], b = a.map((one, n) => one + way[n]), back = triple(way.map((one) => -one)), both = triple(a.map((one, n) => one + b[n])), points = `A${triple(a)}, B${triple(b)}`;
    return {
        key: points,
        given: points,
        steps: [
            { say: 'Welcher Vektor führt von A nach B? Rechne Ziel minus Start. Zuerst die erste Zahl.', line: less(b[0], a[0]), answer: way[0], help: 'Das Ziel ist B. Zieh davon ab, wo du losgehst.' },
            { say: 'Jetzt die zweite. Achte auf das Minus von A.', line: less(b[1], a[1]), answer: signed(way[1]), signs, help: 'Minus und minus hintereinander wird plus.' },
            { say: 'Und die dritte. Dort geht es rückwärts.', line: less(b[2], a[2]), answer: signed(way[2]), signs, help: 'Das Ziel ist kleiner als der Start. Was heißt das für das Vorzeichen?' },
            { say: `Von A nach B sind es ${triple(way)}. Und wie kommst du von B zurück nach A?`, line: 'von B nach A: _', answer: back, wrong: [triple(way), both], help: 'Derselbe Weg, nur andersherum. Was wird aus den Vorzeichen?', once: true },
            { say: 'Auf halbem Weg liegt die Mitte. Wie heißt ihre erste Zahl?', line: `(${a[0]} + ${b[0]}) : 2 = _`, answer: (a[0] + b[0]) / 2, help: 'Zähl beide Zahlen zusammen, dann halbiere.' },
        ],
        alone: { given: points, line: 'Vektor von A nach B: _', answer: triple(way), wrong: [back, both], help: 'Ziel minus Start, Stelle für Stelle.' },
    };
}

/** The fourth corner: from A it goes on as it went from B to C. */
export function sameWayAgain(random) {
    const a = [integer(random, 1, 4), integer(random, 0, 3), integer(random, 0, 3)], b = [a[0] + integer(random, 2, 4), a[1] + integer(random, 0, 2), a[2] + pick(random, [0, 1])], c = [b[0] + integer(random, 1, 3), b[1] + integer(random, 3, 5), b[2] + integer(random, 1, 4)];
    const way = c.map((one, n) => one - b[n]), d = a.map((one, n) => one + way[n]), given = `Parallelogramm ABCD:\nA${triple(a)}, B${triple(b)}, C${triple(c)}`;
    return {
        key: given,
        given,
        steps: [
            { say: 'Die Ecke D fehlt noch. Von A nach D geht es genauso weit und in dieselbe Richtung wie …', line: 'von A nach D wie _', answer: 'von B nach C', wrong: ['von A nach B', 'von C nach A'], help: 'Zeichne es auf: Die Buchstaben gehen der Reihe nach um die Figur.', once: true },
            { say: 'Rechne diesen Weg von B nach C: Ziel minus Start. Zuerst die erste Zahl.', line: less(c[0], b[0]), answer: way[0], help: 'Das Ziel ist C.' },
            { say: 'Geh ihn von A aus. Dann hast du die erste Zahl von D.', line: `${a[0]} + ${way[0]} = _`, answer: d[0], help: 'Start plus Weg.' },
            { say: `Beides zusammen heißt: ${CORNER}. So geht die zweite Zahl auf einmal.`, line: `${a[1]} + ${c[1]} ${MINUS} ${b[1]} = _`, answer: d[1], help: 'Einfach von links nach rechts.' },
        ],
        alone: { given, line: `D = (${d[0]}|${d[1]}|_)`, answer: d[2], help: `${CORNER}, hier mit den dritten Zahlen.` },
    };
}
