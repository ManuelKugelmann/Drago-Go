// Lessons for classes 11 to 13: highest and lowest points, tangents, chains, functions backwards, areas, vectors. A script draws its own numbers and gives the steps in which a dragon shows it (plan.js: round). Pure.
import { MINUS } from '../../tasks/notation.js';
import { integer, pick } from '../../tasks/chance.js';

const UP = ['', '', '²', '³', '⁴', '⁵'], LOW = '₀₁₂₃', HIGH = '⁰¹²³';
const powered = (factor, n) => `${factor === 1 ? '' : factor}x${UP[n]}`;
const signed = (number) => String(number).replace('-', MINUS), inBrackets = (number) => (number < 0 ? `(${signed(number)})` : `${number}`), signs = [MINUS];
const vector = (list) => `(${list.map(signed).join('|')})`;

/** Where the slope is nought. */
export function levelThere(random) {
    const a = integer(random, 1, 3), at = integer(random, 2, 7), b = 2 * a * at, last = 1 + 2 * integer(random, 0, 4), low = random() < 0.5; // last is odd: never the same as b
    const f = low ? `${powered(a, 2)} ${MINUS} ${b}x + ${last}` : `${MINUS}${powered(a, 2)} + ${b}x + ${last}`, slope = low ? `${2 * a}x ${MINUS} ${b}` : `${MINUS}${2 * a}x + ${b}`;
    const wrong = low ? [`${powered(a, 1)} ${MINUS} ${b}`, `${2 * a}x + ${last}`] : [`${MINUS}${powered(a, 1)} + ${b}`, `${MINUS}${2 * a}x + ${last}`], [name, other] = low ? ['Tiefpunkt', 'Hochpunkt'] : ['Hochpunkt', 'Tiefpunkt'];
    return {
        key: f,
        given: `f(x) = ${f}`,
        steps: [
            { say: 'Am höchsten und am tiefsten Punkt geht es weder bergauf noch bergab. Wie groß ist die Steigung dort?', line: 'Steigung dort: _', answer: 0, help: 'Die Tangente liegt dort ganz waagrecht.' },
            { say: 'Leite f(x) ab.', line: 'f′(x) = _', answer: slope, wrong, help: 'Die Hochzahl kommt nach vorn. Eine Zahl ohne x fällt weg.' },
            { say: `Setz das gleich 0 und bring ${low ? 'die Zahl ohne x' : 'den Teil mit x'} auf die andere Seite.`, line: `${2 * a}x = _`, answer: b, help: `Es war ${slope} = 0.` },
            { say: 'Rechne x aus.', line: 'x = _', answer: at, help: `Teile durch ${2 * a}.` },
            { say: `Vor x² steht ${low ? 'kein Minus: Die Parabel ist nach oben offen' : 'ein Minus: Die Parabel ist nach unten offen'}. Was liegt also bei x = ${at}?`, line: 'ein _', answer: name, wrong: [other], help: 'Zeichne die Parabel mit dem Finger in die Luft.' },
        ],
        alone: { line: `f(x) = ${f}\n${name} bei x = _`, answer: at, help: 'Leite ab und setz die Ableitung gleich 0.' },
    };
}

/** As steep as the curve, and through the same point. */
export function sameSteepness(random) {
    const a = integer(random, 1, 4), at = integer(random, 2, 4), slope = 2 * a * at, high = a * at * at, f = powered(a, 2);
    return {
        key: `${a},${at}`,
        given: `f(x) = ${f}`,
        steps: [
            { say: `Die Tangente bei x = ${at} ist dort so steil wie der Graph. Leite ab.`, line: 'f′(x) = _', answer: `${2 * a}x`, wrong: [powered(a, 1), `${2 * a}x²`], help: 'Hochzahl nach vorn, und oben eins weniger.' },
            { say: `Setz x = ${at} ein. Das ist die Steigung.`, line: `f′(${at}) = _`, answer: slope, help: `Rechne ${2 * a} · ${at}.` },
            { say: `Bis jetzt heißt sie y = ${slope}x + t. Sie geht durch den Punkt auf dem Graphen. Wie hoch liegt er?`, line: `f(${at}) = _`, answer: high, help: `Setz x = ${at} in f(x) ein, nicht in die Ableitung.` },
            { say: `Setz den Punkt ein: ${high} = ${slope} · ${at} + t.`, line: `t = ${high} ${MINUS} ${slope * at} = _`, answer: signed(high - slope * at), signs, help: 'Du kommst unter die Null.' },
        ],
        alone: { line: `f(x) = ${f}, x = ${at}\nTangente: y = ${slope}x ${MINUS} _`, answer: slope * at - high, help: `Setz den Punkt (${at}|${high}) ein.` },
    };
}

/** (2x + 3)²: outside, inside, both times each other. */
export function outsideInside(random) {
    const n = pick(random, [2, 3]), a = integer(random, 2, 5), b = integer(random, 1, 4), rest = n - 1, inner = b ** rest;
    return {
        key: `${n},${a},${b}`,
        given: `f(x) = (${a}x + ${b})${UP[n]}`,
        steps: [
            { say: `Zuerst außen: Leite „hoch ${n}“ ab. Was in der Klammer steht, bleibt.`, line: `(…)${UP[n]} wird zu _`, answer: `${n} · (…)${UP[rest]}`, wrong: [`${n} · (…)${UP[n]}`, `${rest} · (…)${UP[n + 1]}`], help: 'Die Hochzahl kommt nach vorn, und oben wird es eins weniger.' },
            { say: `Jetzt innen: Was ist die Ableitung von ${a}x + ${b}?`, line: 'innen: _', answer: a, help: 'Wie steil ist diese Gerade?' },
            { say: 'Nimm beides mal. Das steht dann vor der Klammer.', line: `${n} · ${a} = _`, answer: n * a, help: 'Äußere mal innere Ableitung.' },
            { say: `Vorn steht jetzt ${n * a}, oben eins weniger. Setz x = 0 ein.`, line: `f′(0) = ${n * a} · ${b}${UP[rest]} = _`, answer: n * a * inner, help: 'Von der Klammer bleibt nur die Zahl ohne x.' },
        ],
        alone: { line: `f(x) = (${a}x + ${b})${UP[n]}\nf′(0) = _`, answer: n * a * inner, help: 'Außen ableiten, mal innen ableiten, dann 0 einsetzen.' },
    };
}

/** 8x³ comes from 2x⁴. */
export function backwards(random) {
    const n = integer(random, 1, 4), k = integer(random, 2, 6), front = k * (n + 1), f = powered(front, n), F = powered(k, n + 1);
    const wrong = [powered(front, n + 1), n > 1 ? powered(front * n, n - 1) : `${front}`];
    return {
        key: f,
        given: `f(x) = ${f}`,
        steps: [
            { say: `Gesucht ist F, dessen Ableitung f ist. Rückwärts wird die Hochzahl um 1 größer.`, line: `${n} + 1 = _`, answer: n + 1, help: n > 1 ? 'Beim Ableiten würde sie kleiner.' : 'Ein x ohne Hochzahl heißt hoch 1.' },
            { say: 'Teile die Zahl vorn durch die neue Hochzahl.', line: `${front} : ${n + 1} = _`, answer: k, help: `${n + 1} mal wie viel ist ${front}?` },
            { say: 'Setz beides zusammen.', line: 'F(x) = _', answer: F, wrong, help: 'Vorn die neue Zahl, oben die neue Hochzahl.' },
            { say: 'Mach die Probe und leite F ab. Welche Zahl steht dann vorn?', line: `${n + 1} · ${k} = _`, answer: front, help: 'Es muss f herauskommen.', once: true },
        ],
        alone: { line: `f(x) = ${f}\nF(x) = _`, answer: F, wrong, help: 'Hochzahl eins größer, dann vorn durch die neue Hochzahl teilen.' },
    };
}

/** Upper end minus lower end. */
export function upperMinusLower(random) {
    const n = integer(random, 1, 2), k = integer(random, 2, 4), low = integer(random, 0, 1), high = integer(random, low + 1, 3), f = powered(k * (n + 1), n), F = powered(k, n + 1), at = (x) => k * x ** (n + 1), sum = `∫${LOW[low]}${HIGH[high]} ${f} dx`;
    return {
        key: `${n},${k},${low},${high}`,
        given: `f(x) = ${f}, von ${low} bis ${high}`,
        steps: [
            { say: `Gesucht ist die Fläche unter dem Graphen. Du brauchst eine Stammfunktion.`, line: 'F(x) = _', answer: F, wrong: [powered(k * (n + 1), n + 1), powered(k, n)], help: 'Leite die Vorschläge ab. Bei welchem kommt f heraus?' },
            { say: `Setz das obere Ende ein, die ${high}.`, line: `F(${high}) = _`, answer: at(high), help: `Zuerst ${high}${UP[n + 1]}, dann mal ${k}.` },
            { say: `Und das untere, die ${low}.`, line: `F(${low}) = _`, answer: at(low), help: `Setz für x die ${low} ein.` },
            { say: `Oberes minus unteres Ende ist ${sum}, hier die Fläche: Der Graph liegt über der x‑Achse.`, line: `${at(high)} ${MINUS} ${at(low)} = _`, answer: at(high) - at(low), help: 'Zieh ab, was vor dem Anfang liegt.' },
        ],
        alone: { line: `${sum} = _`, answer: at(high) - at(low), help: `Rechne F(${high}) ${MINUS} F(${low}).` },
    };
}

/** (3|2|1) ∘ (1|4|2) */
export function placeByPlace(random) {
    const a = Array.from({ length: 3 }, () => integer(random, 1, 5)), b = Array.from({ length: 3 }, () => integer(random, 1, 5)), parts = a.map((one, n) => one * b[n]), all = parts.reduce((sum, one) => sum + one, 0), sum = `${vector(a)} ∘ ${vector(b)}`;
    return {
        key: sum,
        given: sum,
        steps: [
            { say: `Nimm Stelle mal Stelle. Fang mit den ersten beiden Zahlen an.`, line: `${a[0]} · ${b[0]} = _`, answer: parts[0], help: 'Aus jedem Vektor die erste Zahl.' },
            { say: 'Die zweiten Zahlen.', line: `${a[1]} · ${b[1]} = _`, answer: parts[1], help: 'Aus jedem Vektor die Zahl in der Mitte.' },
            { say: 'Und die dritten.', line: `${a[2]} · ${b[2]} = _`, answer: parts[2], help: 'Aus jedem Vektor die letzte Zahl.' },
            { say: 'Zähl alles zusammen. Es kommt eine Zahl heraus, kein Vektor.', line: `${parts.join(' + ')} = _`, answer: all, help: 'Einfach der Reihe nach.' },
            { say: 'Kommt bei zwei Vektoren 0 heraus, dann liegen sie auf besondere Weise zueinander. Wie?', line: 'Bei 0 sind sie _', answer: 'senkrecht', wrong: ['parallel', 'gleich lang'], help: 'Probier es mit (1|0|0) und (0|1|0).', once: true },
        ],
        alone: { line: `${sum} = _`, answer: all, help: 'Stelle mal Stelle, dann zusammenzählen.' },
    };
}

/** All three squared, added, and the root of it. */
export function squaresThenRoot(random) {
    const [x, y, z, long] = pick(random, [[1, 2, 2, 3], [2, 3, 6, 7], [1, 4, 8, 9], [2, 6, 9, 11], [4, 4, 7, 9], [2, 4, 4, 6], [6, 6, 7, 11]]), at = integer(random, 0, 2), list = [x, y, z].map((one, n) => (n === at ? -one : one)), squares = list.map((one) => one * one), all = long * long;
    return {
        key: vector(list),
        given: `Länge von ${vector(list)}`,
        steps: [
            { say: `Wie lang ist dieser Vektor? Nimm zuerst jede Zahl mit sich selbst mal.`, line: `${inBrackets(list[0])}² = _`, answer: squares[0], signs, help: 'Mit sich selbst malnehmen. Ein Quadrat ist nie negativ.' },
            { say: 'Die zweite Zahl.', line: `${inBrackets(list[1])}² = _`, answer: squares[1], signs, help: 'Mit sich selbst malnehmen. Ein Quadrat ist nie negativ.' },
            { say: 'Und die dritte.', line: `${inBrackets(list[2])}² = _`, answer: squares[2], signs, help: 'Mit sich selbst malnehmen. Ein Quadrat ist nie negativ.' },
            { say: 'Zähl die Quadrate zusammen.', line: `${squares.join(' + ')} = _`, answer: all, help: 'Einfach der Reihe nach.' },
            { say: 'Zieh die Wurzel. Das ist die Länge.', line: `√${all} = _`, answer: long, help: `Welche Zahl mit sich selbst malgenommen ergibt ${all}?` },
        ],
        alone: { line: `Länge von ${vector(list)}: _`, answer: long, help: 'Quadrate, zusammenzählen, Wurzel.' },
    };
}

/** Top derived times bottom, minus top times bottom derived. */
export function topFirst(random) {
    const c = integer(random, 2, 8), a = integer(random, 2, 7), b = integer(random, 1, Math.min(9, a * c - 1)), top = `${a}x + ${b}`, bottom = `x + ${c}`;
    return {
        key: `${top}:${bottom}`,
        given: `f(x) = (${top}) : (${bottom})`,
        steps: [
            { say: `Leite den Zähler für sich ab.`, line: `(${top})′ = _`, answer: a, help: 'Wie steil ist diese Gerade?' },
            { say: 'Und den Nenner.', line: `(${bottom})′ = _`, answer: 1, help: 'Auch das ist eine Gerade. Um wie viel steigt sie bei jedem Schritt nach rechts?', once: true },
            { say: `Zähler abgeleitet mal Nenner ist ${a} · (${bottom}). Welche Zahl steht darin ohne x?`, line: `${a} · ${c} = _`, answer: a * c, help: 'Löse die Klammer auf.' },
            { say: `Davon ab geht Zähler mal Nenner abgeleitet: ${a}x + ${a * c} ${MINUS} (${top}) · 1. Die ${a}x fallen weg.`, line: `${a * c} ${MINUS} ${b} = _`, answer: a * c - b, help: 'Nur die Zahlen ohne x bleiben.' },
            { say: 'Und worüber steht das alles?', line: `f′(x) = ${a * c - b} : _`, answer: `(${bottom})²`, wrong: [`(${bottom})`, `2 · (${bottom})`], help: 'Der Nenner wird mit sich selbst malgenommen.', once: true },
        ],
        alone: { line: `f(x) = (${top}) : (${bottom})\nf′(x) = _ : (${bottom})²`, answer: a * c - b, help: 'Zähler ableiten mal Nenner, minus Zähler mal Nenner ableiten.' },
    };
}

/** sin becomes cos, cos becomes −sin. */
export function roundAndRound(random) {
    const a = integer(random, 2, 6), b = pick(random, [2, 3, 4, 5, 6, 7, 8].filter((one) => one !== a));
    return {
        key: `${a},${b}`,
        given: `f(x) = ${a}x + ${b} · sin(x)`,
        steps: [
            { say: 'So werden Sinus und Kosinus abgeleitet. Ein Faktor in der Klammer kommt nach vorn.', draw: { words: [['sin(x)', 'cos(x)'], ['cos(x)', `*${MINUS}*sin(x)`], ['sin(3x)', '*3* · cos(3x)']] }, once: true },
            { say: 'Leite f(x) ab.', line: 'f′(x) = _', answer: `${a} + ${b} · cos(x)`, wrong: [`${a} ${MINUS} ${b} · cos(x)`, `${a}x + ${b} · cos(x)`], help: 'Schau in die erste Zeile der Tabelle.' },
            { say: 'Setz x = 0 ein. Wie groß ist der Kosinus dort?', line: 'cos(0) = _', answer: 1, help: 'Am Einheitskreis stehst du ganz rechts.' },
            { say: 'Rechne die Steigung bei x = 0 aus.', line: `${a} + ${b} · 1 = _`, answer: a + b, help: 'Erst malnehmen, dann dazuzählen.' },
        ],
        alone: { draw: null, line: `f(x) = ${a}x + ${b} · sin(x)\nf′(0) = _`, answer: a + b, help: 'Ableiten, dann 0 einsetzen. cos(0) ist 1.' },
    };
}

/** An a in the function is only a number not known yet. */
export function asIfItWereANumber(random) {
    const at = integer(random, 1, 4), a = 3 * at * at, last = integer(random, 1, 9), f = `x³ ${MINUS} ax + ${last}`;
    return {
        key: f + at,
        given: `f(x) = ${f}`,
        steps: [
            { say: `Bei x = ${at} ist ein Tiefpunkt. Tu so, als wäre a eine Zahl, und leite ab.`, line: 'f′(x) = _', answer: `3x² ${MINUS} a`, wrong: [`3x² ${MINUS} ax`, `x² ${MINUS} a`], help: 'Aus 5x würde 5. Was wird dann aus ax?' },
            { say: 'Wie groß ist die Ableitung an einem Tiefpunkt?', line: `f′(${at}) = _`, answer: 0, help: 'Dort geht es weder bergauf noch bergab.' },
            { say: `Setz x = ${at} ein.`, line: `3 · ${at}² = _`, answer: a, help: `Zuerst ${at} · ${at}, dann mal 3.` },
            { say: `${a} ${MINUS} a soll 0 sein. Wie groß ist also a?`, line: 'a = _', answer: a, help: 'Was musst du abziehen, damit nichts bleibt?' },
        ],
        alone: { line: `f(x) = ${f}\nTiefpunkt bei x = ${at}: a = _`, answer: a, help: `Leite ab, setz ${at} ein und mach es gleich 0.` },
    };
}

/** Side by side, and lifted. */
export function besideAndLifted(random) {
    const from = integer(random, 0, 3), wide = [integer(random, 1, 4), integer(random, 1, 4)], middle = from + wide[0], to = middle + wide[1], parts = [integer(random, 2, 9), integer(random, 2, 9)], up = integer(random, 2, 5), all = parts[0] + parts[1], whole = to - from;
    return {
        key: `${from},${middle},${to},${parts}`,
        steps: [
            { say: `Das Integral über f ist von ${from} bis ${middle} gleich ${parts[0]}, von ${middle} bis ${to} gleich ${parts[1]}. Und von ${from} bis ${to}?`, line: `${parts[0]} + ${parts[1]} = _`, answer: all, help: 'Flächen nebeneinander zählst du zusammen.' },
            { say: `Jetzt liegt f überall um ${up} höher. Darunter kommt ein Rechteck dazu. Wie breit ist es?`, line: `${to} ${MINUS} ${from} = _`, answer: whole, help: `Von ${from} bis ${to}.` },
            { say: `Es ist ${up} hoch. Wie groß ist das Rechteck?`, line: `${whole} · ${up} = _`, answer: whole * up, help: 'Breite mal Höhe.' },
            { say: `Wie groß ist das Integral über f + ${up}?`, line: `${all} + ${whole * up} = _`, answer: all + whole * up, help: 'Die alte Fläche und das Rechteck.' },
        ],
        alone: { given: `über f von ${from} bis ${to}: ${all}`, say: 'Und jetzt ganz allein! Wie groß ist das andere Integral?', line: `über f + ${up}: _`, answer: all + whole * up, help: 'Ein Rechteck kommt dazu: Breite mal Höhe.' },
    };
}

/** The most of something: where the slope is nought. */
export function mostOfIt(random) {
    const at = integer(random, 6, 24), costs = 10 * integer(random, 1, 9), f = `${2 * at}x ${MINUS} x² ${MINUS} ${costs}`;
    return {
        key: f,
        given: `Gewinn: ${f}`,
        steps: [
            { say: `Ein Stand verkauft x Körbe. Oben steht, wie viel € Gewinn er macht. Leite ab.`, line: 'Ableitung: _', answer: `${2 * at} ${MINUS} 2x`, wrong: [`${2 * at} ${MINUS} x`, `${2 * at}x ${MINUS} 2x`], help: 'Aus x² wird 2x. Die Zahl hinten fällt weg.' },
            { say: 'Am größten ist der Gewinn, wo die Ableitung 0 ist.', line: '2x = _', answer: 2 * at, help: 'Bring 2x auf die andere Seite.' },
            { say: 'Wie viele Körbe sind das?', line: 'x = _', answer: at, help: 'Teile durch 2.' },
            { say: 'Verkauft er noch mehr Körbe: Was macht der Gewinn dann?', line: 'Er wird _', answer: 'kleiner', wrong: ['größer', 'nicht anders'], help: 'Es war der höchste Punkt. Wohin geht es danach?', once: true },
        ],
        alone: { line: `Gewinn: ${f}\nam größten bei x = _`, answer: at, help: 'Ableiten und gleich 0 setzen.' },
    };
}
