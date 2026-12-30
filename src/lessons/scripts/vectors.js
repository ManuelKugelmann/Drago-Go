// Lessons for classes 12 and 13: from point to point in space, and along a line. A script draws its own numbers and gives the steps in which a dragon shows it (plan.js: round). Pure.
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

const LOW = ['₁', '₂', '₃'];
/** A line and a plane: all three rows go into it, r comes out. */
export function rowsIntoThePlane(random) {
    const a = [integer(random, 1, 3), integer(random, 4, 6), integer(random, 0, 5)], u = [integer(random, 2, 4), integer(random, 2, 3), integer(random, 1, 4)], r = integer(random, 2, 5), start = a[0] + a[1] + a[2], steps = u[0] + u[1] + u[2], right = start + r * steps;
    const given = `g: X = ${triple(a)} + r · ${triple(u)}\nE: x${LOW[0]} + x${LOW[1]} + x${LOW[2]} = ${right}`;
    return {
        key: given,
        given,
        steps: [
            { say: `Wo trifft g die Ebene? Schreib g als drei Zeilen. Die erste heißt x${LOW[0]} = ${a[0]} + ${u[0]}r. Und die zweite?`, line: `x${LOW[1]} = _`, answer: `${a[1]} + ${u[1]}r`, wrong: [`${u[1]} + ${a[1]}r`, `${a[1] + u[1]}r`], help: 'Der Start steht allein, die Richtung steht vor dem r.' },
            { say: 'Setz alle drei Zeilen in E ein. Zähl zuerst die Zahlen ohne r zusammen.', line: `${a.join(' + ')} = _`, answer: start, help: 'Das sind die Zahlen vom Startpunkt.' },
            { say: 'Und wie viele r sind es?', line: `${u.join('r + ')}r = _`, answer: `${steps}r`, wrong: [`${steps + 1}r`, `${steps - 2}r`], help: 'Zähl die Zahlen vor dem r zusammen.' },
            { say: 'Das ist eine Gleichung für r. Löse sie.', line: `${start} + ${steps}r = ${right}\nr = _`, answer: r, help: `Erst ${MINUS} ${start} auf beiden Seiten, dann : ${steps}.` },
            { say: `Geh vom Start aus ${r} mal in die Richtung. Wie heißt die erste Zahl vom Schnittpunkt?`, line: `${a[0]} + ${r} · ${u[0]} = _`, answer: a[0] + r * u[0], help: 'Mal kommt vor Plus.' },
        ],
        alone: { given, line: 'g trifft E bei r = _', answer: r, help: 'Setz die drei Zeilen von g in E ein und löse nach r auf.' },
    };
}

/** Two lines: first their directions, then whether they have a point in common. */
export function directionThenPoint(random) {
    const u = [1, integer(random, 2, 4), -integer(random, 1, 3)], k = integer(random, 2, 4), same = u.map((one) => k * one), other = [same[0], same[1], -same[2]], alike = integer(random, 0, 1) === 1;
    return {
        key: `${u},${k}`,
        steps: [
            { say: 'Wie liegen zwei Geraden zueinander? Vergleiche zuerst ihre Richtungen.', line: `_ · ${triple(u)} = ${triple(same)}`, answer: k, help: 'Womit nimmst du jede der drei Zahlen mal?' },
            { say: 'Ein Vielfaches: Sie laufen in dieselbe Richtung. Haben sie keinen Punkt gemeinsam, sind sie …', line: 'kein gemeinsamer Punkt: _', answer: 'echt parallel', wrong: ['identisch', 'windschief'], help: 'Wie zwei Schienen, die sich nie treffen.', once: true },
            { say: 'Und wenn ein Punkt von g auch auf h liegt?', line: 'ein gemeinsamer Punkt: _', answer: 'identisch', wrong: ['echt parallel', 'windschief'], help: 'Beide gehen durch diesen Punkt und von da in dieselbe Richtung.', once: true },
            { say: `Jetzt ${triple(u)} und ${triple(other)}: Passt eine Zahl für alle drei Stellen?`, line: 'ein Vielfaches: _', answer: 'nein', wrong: ['ja'], help: `Vorne wäre es ${k}. Stimmt das auch hinten, mit dem Vorzeichen?` },
            { say: 'Verschiedene Richtungen: Mit einem gemeinsamen Punkt schneiden sie sich. Ohne einen sind sie …', line: 'kein gemeinsamer Punkt: _', answer: 'windschief', wrong: ['echt parallel', 'identisch'], help: 'Sie laufen aneinander vorbei, eine über der anderen. So etwas gibt es nur im Raum.' },
        ],
        alone: { given: `Richtungen ${triple(u)}, ${triple(alike ? same : other)}`, line: 'kein gemeinsamer Punkt: _', answer: alike ? 'echt parallel' : 'windschief', wrong: [alike ? 'windschief' : 'echt parallel', 'identisch'], help: 'Ist die zweite Richtung ein Vielfaches der ersten, an allen drei Stellen?' },
    };
}
