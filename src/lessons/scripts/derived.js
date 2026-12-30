// Lessons about getting a sum out of one that is known already: from the core rows (times 1, 2, 5, 10) and the squares to all others, dividing as the way back, and near a round number (LehrplanPLUS GS Mathematik 1/2, 1.2: "Kernaufgaben
// ... zur Lösung weiterer Aufgaben", 9 · 8 = 10 · 8 − 1 · 8). The ways are the ones the dragon tells after a miss, too (tasks/why.js). A script draws its own numbers and gives the steps in which a dragon shows it (plan.js: round). Pure.
import { MINUS } from '../../tasks/notation.js';
import { integer, pick } from '../../tasks/chance.js';

const rows = (of, groups, says, rest = {}) => ({ figure: { kind: 'rows', of, groups, says, ...rest } });
const jumps = (from, steps, asked) => ({ figure: { kind: 'line', from, jumps: steps, asked } });
const again = (number) => `Verdopple die ${number}. Was herauskommt, verdoppelst du noch einmal.`;
const berries = (row) => `Zähl eine Reihe von links nach rechts${row > 5 ? '. Nach der fünften Beere ist eine kleine Lücke' : ''}.`;

/** 8 · 2 is 2 · 8, seen from the side. */
export function turnTheField(random) {
    const many = integer(random, 6, 9), few = integer(random, 2, 3), turned = rows(many, [few], [`${few} Reihen`]);
    return {
        key: `${many}·${few}`,
        given: `${many} · ${few}`,
        steps: [
            { say: `${many} · ${few} sind ${many} kurze Reihen. Das Zählen dauert lange.`, draw: rows(few, [many], [`${many} Reihen`]), once: true },
            { say: `Dreh das Feld! Jetzt sind es nur noch ${few} Reihen. Wie viele Beeren liegen in jeder?`, draw: turned, line: `${few} Reihen mit je _ Beeren`, answer: many, help: berries(many) },
            { say: 'Es sind dieselben Beeren, nur gedreht. Wie viele sind es?', line: `${many} · ${few} = ${few} · ${many} = _`, answer: many * few, help: few > 2 ? `Nimm das Doppelte von ${many} und dann noch eine ${many}.` : `Verdopple die ${many}.` },
        ],
        alone: { line: `${many} · ${few} = _`, answer: many * few, help: `Denk an die Tauschaufgabe: ${few} · ${many}.`, helped: turned },
    };
}

/** 3 · 7 out of 2 · 7 and one more. */
export function twiceAndOnce(random) {
    const of = pick(random, [4, 6, 7, 8, 9]), seen = (...says) => rows(of, [2, 1], says);
    return {
        key: `3·${of}`,
        given: `3 · ${of}`,
        steps: [
            { say: '3 Reihen sind 2 Reihen und noch eine.', draw: seen('', ''), once: true },
            { say: 'Wie viele Beeren liegen in den oberen 2 Reihen?', draw: seen('?', ''), line: `2 · ${of} = _`, answer: 2 * of, help: `Verdopple die ${of}.` },
            { say: 'Jetzt kommt die dritte Reihe dazu.', draw: seen(`${2 * of}`, `+ ${of}`), line: `${2 * of} + ${of} = _`, answer: 3 * of, help: `Zähl von ${2 * of} aus ${of} weiter, erst bis zum nächsten Zehner.` },
        ],
        alone: { line: `3 · ${of} = _`, answer: 3 * of, help: `Nimm das Doppelte von ${of} und dann noch eine ${of}.`, helped: seen('', '') },
    };
}

/** 4 · 7 is 7 doubled twice; from class 3 on 8 · 7 is that doubled once more. */
export function twiceAndTwice(random, grade) {
    const by = grade > 2 && random() < 0.5 ? 8 : 4, of = pick(random, [3, 6, 7, 8, 9]), half = (...says) => rows(of, [2, 2], says);
    return {
        key: `${by}·${of}`,
        given: `${by} · ${of}`,
        steps: [
            { say: by > 4 ? '8 Reihen sind viel. Fang mit 2 Reihen an und verdopple immer weiter.' : '4 Reihen sind 2 Reihen und noch einmal 2 Reihen.', draw: half('', ''), once: true },
            { say: 'Wie viele Beeren liegen in den oberen 2 Reihen?', draw: half('?', ''), line: `2 · ${of} = _`, answer: 2 * of, help: `Verdopple die ${of}.` },
            { say: 'Unten liegen genauso viele. Wie viele sind es in allen 4 Reihen?', draw: half(`${2 * of}`, `+ ${2 * of}`), line: `${2 * of} + ${2 * of} = _`, answer: 4 * of, help: of > 5 ? `Erst 10 + 10, dann ${2 * of - 10} + ${2 * of - 10}. Beides zusammen.` : `Verdopple die ${2 * of}.` },
            ...(by > 4 ? [{ say: 'Verdopple noch ein letztes Mal, dann sind es 8 Reihen.', draw: null, line: `${4 * of} + ${4 * of} = _`, answer: 8 * of, help: 'Erst die Zehner, dann die Einer.' }] : []),
        ],
        alone: { line: `${by} · ${of} = _`, answer: by * of, help: by > 4 ? `Verdopple die ${of}. Was herauskommt, verdoppelst du wieder, und dann noch einmal.` : again(of), helped: rows(of, [by / 2, by / 2], ['', '']) },
    };
}

/** 9 · 7 out of 10 · 7. */
export function tenLessOne(random) {
    const of = integer(random, 3, 9), seen = (...says) => rows(of, [9, 1], says, { off: true });
    return {
        key: `9·${of}`,
        given: `9 · ${of}`,
        steps: [
            { say: '9 Reihen sind fast 10 Reihen. Und mal 10 ist leicht!', draw: seen('', ''), once: true },
            { say: 'Rechne zuerst, als wären es 10 Reihen.', line: `10 · ${of} = _`, answer: 10 * of, help: `Häng an die ${of} eine Null an.` },
            { say: 'Das ist eine Reihe zu viel. Nimm sie wieder weg.', line: `${10 * of} ${MINUS} ${of} = _`, answer: 9 * of, help: `Geh von ${10 * of} aus ${of} zurück.` },
        ],
        alone: { line: `9 · ${of} = _`, answer: 9 * of, help: `Denk an 10 · ${of} und nimm eine Reihe weg.`, helped: seen('', '') },
    };
}

/** 8 · 7 lies beside the square 7 · 7. */
export function fromTheSquare(random) {
    const side = pick(random, [4, 6, 7, 8]), square = side * side, beside = (...says) => rows(side, [side, 1], says);
    return {
        key: `${side}`,
        given: `${side + 1} · ${side}`,
        steps: [
            { say: `${side} · ${side} ist eine Quadrataufgabe: Die Beeren liegen im Quadrat. Solche Aufgaben merkt man sich.`, draw: rows(side, [side], ['']), line: `${side} · ${side} = _`, answer: square, help: side < 5 ? again(side) : `5 · ${side} ist ${5 * side}. Dann ${side === 6 ? 'fehlt noch eine Reihe' : `fehlen noch ${side - 5} Reihen`}.` },
            { say: `${side + 1} · ${side} ist die Nachbaraufgabe: nur eine Reihe mehr.`, draw: beside(`${square}`, `+ ${side}`), line: `${square} + ${side} = _`, answer: square + side, help: side < 5 ? '6 und 4 sind verliebt.' : 'Erst bis zum nächsten Zehner, dann der Rest.' },
        ],
        alone: { line: `${side + 1} · ${side} = _`, answer: square + side, help: `Denk an ${side} · ${side} und dann noch eine ${side}.`, helped: beside('', '') },
    };
}

/** 6 · 7 = 42 is four sums at once: turned round, and back both ways. Class 2 divides within the rows of 2, 5 and 10 (data/curriculum.js: rows); of a square there are only two. */
export function familyOfFour(random, grade) {
    const a = grade < 3 ? pick(random, [2, 5, 10]) : integer(random, 3, 9), b = pick(random, [3, 4, 6, 7, 8, 9].filter((one) => one !== a)), all = a * b, shared = (by, each) => rows(each, [by], [`${by} Reihen`]);
    return {
        key: `${a}·${b}`,
        given: `${a} · ${b} = ${all}`,
        steps: [
            { say: 'Wer diese Aufgabe kennt, kennt noch drei andere. Zuerst die Tauschaufgabe.', line: `${b} · _ = ${all}`, answer: a, help: 'Es sind dieselben zwei Zahlen wie oben.' },
            { say: `Und jetzt die Umkehraufgabe: ${all} Beeren in ${a} Reihen. Wie viele liegen in jeder?`, draw: shared(a, b), line: `${all} : ${a} = _`, answer: b, help: `${a} mal wie viel ist ${all}? Schau oben nach.` },
            { say: `Und wenn es ${b} Reihen sind?`, draw: shared(b, a), line: `${all} : ${b} = _`, answer: a, help: `${b} mal wie viel ist ${all}? Schau oben nach.` },
        ],
        alone: { line: `${all} : ${a} = _`, answer: b, help: `${a} mal wie viel ist ${all}?`, helped: shared(a, b) },
    };
}

/** 36 : 4 is half of the half. */
export function halfOfHalf(random) {
    const each = integer(random, 3, 9), all = 4 * each, seen = (...says) => rows(each, [2, 2], says);
    return {
        key: `${all}:4`,
        given: `${all} : 4`,
        steps: [
            { say: `${all} Beeren liegen in 4 Reihen. Durch 4 teilen heißt: zweimal halbieren.`, draw: seen('', ''), once: true },
            { say: 'Halbiere sie einmal. Wie viele liegen in den oberen 2 Reihen?', draw: seen('?', ''), line: `${all} : 2 = _`, answer: 2 * each, help: `Welche Zahl musst du verdoppeln, damit ${all} herauskommt?` },
            { say: 'Halbiere noch einmal, dann hast du eine einzige Reihe.', draw: seen(`${2 * each}`, ''), line: `${2 * each} : 2 = _`, answer: each, help: `Welche Zahl musst du verdoppeln, damit ${2 * each} herauskommt?` },
        ],
        alone: { line: `${all} : 4 = _`, answer: each, help: `Halbiere die ${all}. Was herauskommt, halbierst du noch einmal.`, helped: seen('', '') },
    };
}

/** 42 : 7 from 5 · 7 on: how often does it still fit into the rest? */
export function fiveTimesAndOn(random) {
    const by = pick(random, [3, 4, 6, 7, 8, 9]), more = integer(random, 1, 3), all = (5 + more) * by, seen = (...says) => rows(by, [5, more], says);
    return {
        key: `${all}:${by}`,
        given: `${all} : ${by}`,
        steps: [
            { say: `Wie oft passt die ${by} in ${all}? 5-mal auf jeden Fall. Wie viel ist das schon?`, draw: seen('?', ''), line: `5 · ${by} = _`, answer: 5 * by, help: `Mal 5 ist die Hälfte von mal 10. 10 · ${by} ist ${10 * by}.` },
            { say: `Wie viel ist dann von ${all} noch übrig?`, draw: seen(`${5 * by}`, '?'), line: `${all} ${MINUS} ${5 * by} = _`, answer: all - 5 * by, help: all - 5 * by > 10 ? `Zähl erst in Zehnern von ${5 * by} hinauf, dann noch bis ${all}.` : `Zähl von ${5 * by} hinauf bis ${all}.` },
            { say: `Wie oft passt die ${by} da noch hinein?`, draw: seen(`${5 * by}`, `${all - 5 * by}`), line: `${all - 5 * by} : ${by} = _`, answer: more, help: more < 2 ? `Leg immer ${by} Beeren in eine Reihe. Wie viele Reihen werden voll?` : `Zähl in ${by}er-Schritten bis ${all - 5 * by}.` },
            { say: `Zuerst 5-mal, dann noch ${more}-mal. Wie oft ist das zusammen?`, line: `5 + ${more} = _`, answer: 5 + more, help: 'Zähl die Reihen im Bild.' },
        ],
        alone: { line: `${all} : ${by} = _`, answer: 5 + more, help: `Nimm erst 5 · ${by} weg. Wie oft passt die ${by} dann noch hinein?`, helped: seen('', '') },
    };
}

/** 13 + ? = 20 is 3 + ? = 10, one row further down. */
export function pairOfTwenty(random) {
    const ones = pick(random, [1, 2, 3, 4, 6, 7, 8, 9]), there = 10 + ones, open = { figure: { kind: 'field', of: 20, there } };
    return {
        key: `${there}`,
        given: `${there} + ? = 20`,
        steps: [
            { say: `${there} Beeren liegen da. Die obere Reihe ist voll. Wie viele liegen in der unteren?`, draw: open, line: `${there} = 10 + _`, answer: ones, help: 'Zähl die Beeren in der unteren Reihe.' },
            { say: 'Mach die untere Reihe auch voll. Wie viele Beeren fehlen noch?', line: `${ones} + _ = 10`, answer: 10 - ones, help: 'Zähl die leeren Plätze.' },
            { say: `Jetzt sind beide Reihen voll: 20 Beeren. Wie viele sind zu den ${there} dazugekommen?`, line: `${there} + _ = 20`, answer: 10 - ones, help: `Es fehlt genauso viel wie von ${ones} bis 10.` },
        ],
        alone: { line: `${there} + _ = 20`, answer: 10 - ones, help: `Denk an ${ones} + ? = 10.`, helped: open },
    };
}

/** 63 + ? = 100: the ones make ten, the tens only nine, for the tenth comes from the ones. */
export function tenAndNine(random) {
    const tens = integer(random, 1, 8), ones = pick(random, [1, 2, 3, 4, 6, 7, 8, 9]), there = 10 * tens + ones, missing = 100 - there;
    return {
        key: `${there}`,
        given: `${there} + ? = 100`,
        steps: [
            { say: `Fang bei den Einern an. Welche Zahl ist mit der ${ones} verliebt?`, line: `${ones} + _ = 10`, answer: 10 - ones, help: `Zähl von ${ones} hinauf bis 10.` },
            { say: 'Das ist schon ein ganzer Zehner. Die Zehner müssen also nur noch 9 werden, nicht 10.', line: `${tens} + _ = 9`, answer: 9 - tens, help: `Zähl von ${tens} hinauf bis 9.` },
            { say: 'Vorn stehen die Zehner, hinten die Einer. Welche Zahl fehlt?', line: `${there} + _ = 100`, answer: missing, help: 'Schreib deine beiden Zahlen nebeneinander, erst die Zehner.' },
        ],
        alone: { line: `${there} + _ = 100`, answer: missing, help: 'Die Einer werden zusammen 10, die Zehner zusammen 9.' },
    };
}

/** 46 + 29 is nearly 46 + 30; from class 3 on 346 + 199. */
export function roundAndBack(random, grade) {
    const unit = grade < 3 ? 10 : 100, over = integer(random, 1, 2), round = integer(random, 2, grade < 3 ? 5 : 4) * unit, near = round - over, a = integer(random, 1, grade < 3 ? 4 : 5) * unit + integer(random, 3, grade < 3 ? 9 : 97);
    return {
        key: `${a}+${near}`,
        given: `${a} + ${near}`,
        steps: [
            { say: `${near} ist fast ${round}. Mit ${round} rechnet es sich leichter.`, line: `${a} + ${round} = _`, answer: a + round, help: `Nur die ${unit > 10 ? 'Hunderter' : 'Zehner'} werden mehr.` },
            { say: `${round} ist ${over} mehr als ${near}. Nimm die ${over} wieder weg.`, line: `${a + round} ${MINUS} ${over} = _`, answer: a + near, help: `Geh von ${a + round} aus ${over > 1 ? 'zwei Schritte' : 'einen Schritt'} zurück.` },
        ],
        alone: { line: `${a} + ${near} = _`, answer: a + near, help: `Rechne ${a} + ${round} und nimm wieder weg, was zu viel ist.` },
    };
}

/** 71 − 68: they lie close together, so one counts up instead of taking away; from class 3 on 403 − 396. */
export function upToIt(random, grade) {
    const unit = grade < 3 ? 10 : 100, round = integer(random, 3, 9) * unit, [before, after] = drawnApart(random), from = round - before, to = round + after;
    return {
        key: `${to}-${from}`,
        given: `${to} ${MINUS} ${from}`,
        steps: [
            { say: `${from} und ${to} liegen nah beieinander. Zähl lieber hinauf, erst bis ${round}.`, draw: jumps(from, [before], 'way'), line: `${from} + _ = ${round}`, answer: before, help: `Wie viele fehlen von ${from % 10} bis 10?` },
            { say: `Und wie weit ist es dann noch bis ${to}?`, draw: jumps(from, [before, after], 1), line: `${round} + _ = ${to}`, answer: after, help: `Schau auf die letzte Ziffer von ${to}.` },
            { say: 'Beide Schritte zusammen sind der Unterschied.', draw: jumps(from, [before, after]), line: `${before} + ${after} = _`, answer: before + after, help: 'Zähl die zwei Schritte zusammen.' },
        ],
        alone: { line: `${to} ${MINUS} ${from} = _`, answer: before + after, help: `Zähl von ${from} hinauf bis ${to}.` },
    };
}
/** Two short ways that differ, on both sides of a round number. */
function drawnApart(random) {
    const before = integer(random, 1, 4);
    return [before, pick(random, [1, 2, 3, 4, 5].filter((one) => one !== before))];
}
