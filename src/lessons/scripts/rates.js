// Lessons for class 11: how fast a value grows between two places, and at one alone. A script draws its own numbers and gives the steps in which a dragon shows it (plan.js: round). Pure.
import { MINUS } from '../../tasks/notation.js';
import { integer } from '../../tasks/chance.js';

/** f(x) = 2x² + 3 between two places: so much more, shared out over the way. */
export function moreByWay(random) {
    const k = integer(random, 1, 3), c = integer(random, 1, 9), from = integer(random, 1, 3), way = integer(random, 2, 4), to = from + way, f = (x) => k * x * x + c, grown = f(to) - f(from), term = `f(x) = ${k > 1 ? k : ''}x² + ${c}`;
    return {
        key: `${term},${from},${to}`,
        given: term,
        steps: [
            { say: `Wie schnell wächst f von x = ${from} bis x = ${to}? Rechne zuerst den Wert am Anfang aus.`, line: `f(${from}) = _`, answer: f(from), help: 'Erst hoch zwei, dann mal, dann plus.' },
            { say: 'Und den am Ende.', line: `f(${to}) = _`, answer: f(to), help: `${to}² ist ${to * to}.` },
            { say: 'Um wie viel ist der Wert gewachsen?', line: `${f(to)} ${MINUS} ${f(from)} = _`, answer: grown, help: 'Ende minus Anfang.' },
            { say: `Von ${from} bis ${to} sind es ${way} Schritte. Verteile den Zuwachs darauf. Das ist die mittlere Änderungsrate.`, line: `${grown} : ${way} = _`, answer: grown / way, help: `${way} mal wie viel ist ${grown}?` },
            { say: 'Am Graphen ist das die Steigung der Geraden durch beide Punkte. Wie heißt diese Gerade?', line: 'Sie heißt _', answer: 'Sekante', wrong: ['Tangente', 'Asymptote'], help: 'Sie schneidet den Graphen. Die anderen berühren ihn nur oder kommen ihm nur nahe.', once: true },
        ],
        alone: { given: term, line: `Änderungsrate von x = ${from} bis x = ${to}: _`, answer: grown / way, help: `Rechne beide Werte aus. Der Unterschied geteilt durch ${way}.` },
    };
}

const said = (number, places) => String(Number(number.toFixed(places))).replace('.', ',');
/** x² beside one place: ever shorter steps, and what they come to. */
export function shorterAndShorter(random) {
    const x = integer(random, 2, 9), last = integer(random, 2, 9), square = x * x;
    return {
        key: `${x}`,
        given: 'f(x) = x²',
        steps: [
            { say: `Wie steil ist f genau bei x = ${x}? Fang mit einem ganzen Schritt an: von ${x} bis ${x + 1}.`, line: `(${(x + 1) ** 2} ${MINUS} ${square}) : 1 = _`, answer: 2 * x + 1, help: 'Rechne die Klammer aus.' },
            { say: `Jetzt ein kürzerer Schritt: Bis ${x},1 wächst f um ${said(0.2 * x + 0.01, 2)}.`, line: `${said(0.2 * x + 0.01, 2)} : 0,1 = _`, answer: said(2 * x + 0.1, 1), help: 'Teilst du durch ein Zehntel, rückt das Komma eine Stelle nach rechts.' },
            { say: `Noch kürzer: Bis ${x},01 wächst f um ${said(0.02 * x + 0.0001, 4)}.`, line: `${said(0.02 * x + 0.0001, 4)} : 0,01 = _`, answer: said(2 * x + 0.01, 2), help: 'Teilst du durch ein Hundertstel, rückt das Komma zwei Stellen nach rechts.' },
            { say: `${2 * x + 1}, dann ${said(2 * x + 0.1, 1)}, dann ${said(2 * x + 0.01, 2)}: Welcher ganzen Zahl kommt das immer näher? Das ist die Ableitung.`, line: `f′(${x}) = _`, answer: 2 * x, help: 'Hinter dem Komma bleibt immer weniger übrig.' },
        ],
        alone: { given: 'f(x) = x²', say: 'Und jetzt ganz allein! Der Schritt h wird immer kürzer.', line: `Von ${last} bis ${last} + h im Mittel: ${2 * last} + h\nf′(${last}) = _`, answer: 2 * last, help: 'Was bleibt übrig, wenn h fast 0 ist?' },
    };
}
