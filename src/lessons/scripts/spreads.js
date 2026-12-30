// Lessons about numbers in a row and how far they spread: diagrams, per cent and points, quartiles, choosing, standard deviation, normal distribution, independence. A script draws its own numbers and gives the steps in which a dragon shows it (plan.js: round). Pure.
import { MINUS, decimal } from '../../tasks/notation.js';
import { integer, pick } from '../../tasks/chance.js';

/** A centimetre of a column, a per cent of a circle. */
export function whatItStandsFor(random) {
    const one = pick(random, [10, 20, 50, 100]), high = integer(random, 2, 6), half = integer(random, 1, 4), [percent, part, name] = pick(random, [[50, 2, 'die Hälfte'], [25, 4, 'ein Viertel'], [20, 5, 'ein Fünftel'], [10, 10, 'ein Zehntel']]), circle = random() < 0.5;
    return {
        key: `${one},${high},${half},${percent}`,
        steps: [
            { say: `Im Säulendiagramm steht 1 cm für ${one} Kinder. Eine Säule ist ${high} cm hoch. Wie viele sind das?`, line: `${high} · ${one} = _`, answer: high * one, help: 'Jeder Zentimeter zählt gleich viel.' },
            { say: `Die nächste ist ${half},5 cm hoch.`, line: `${half},5 · ${one} = _`, answer: (half + 0.5) * one, help: `Ein halber Zentimeter steht für ${one / 2} Kinder.` },
            { say: 'Beim Kreisdiagramm sind alle zusammen der ganze Kreis. Wie viel Grad hat er?', line: 'der ganze Kreis: _°', answer: 360, help: 'Ein rechter Winkel hat 90°. Vier davon füllen den Kreis.' },
            { say: `Wie groß ist das Stück für ${percent} %? Das ist ${name} vom Kreis.`, line: `360 : ${part} = _`, answer: 360 / part, help: `${name[0].toUpperCase()}${name.slice(1)} heißt: durch ${part} teilen.` },
        ],
        alone: circle ? { line: `Kreisdiagramm, ${percent} %:\n_°`, answer: 360 / part, help: 'Welcher Teil vom ganzen Kreis ist das?' } : { line: `1 cm steht für ${one}.\n${high},5 cm: _`, answer: (high + 0.5) * one, help: 'Erst die ganzen Zentimeter, dann den halben.' },
    };
}

/** From 20 % to 30 %: ten points, but half as much again. */
export function pointsOrPercent(random) {
    const [from, to] = pick(random, [[10, 15], [10, 20], [10, 30], [20, 25], [20, 30], [20, 40], [40, 50], [40, 60], [50, 60], [50, 75], [25, 30], [30, 60]]), more = to - from, points = random() < 0.4;
    return {
        key: `${from},${to}`,
        given: `von ${from} % auf ${to} %`,
        steps: [
            { say: `Ein Anteil steigt. Prozentpunkte sind einfach der Unterschied.`, line: `${to} ${MINUS} ${from} = _`, answer: more, help: 'Zieh den Anfang vom Ende ab.' },
            { say: 'Fragt jemand nach Prozent, vergleichst du mit dem Anfang. Mit welcher Zahl also?', line: 'Anfang: _ %', answer: from, help: 'Damit ging es los.' },
            { say: `Der Unterschied ist ${more}. Wie viel Prozent vom Anfang sind das?`, line: `${more} : ${from} · 100 = _`, answer: (100 * more) / from, help: 'Welcher Teil vom Anfang ist der Unterschied? Schreib ihn in Prozent.' },
        ],
        alone: { say: 'Und jetzt ganz allein! Um wie viel steigt der Anteil?', line: points ? 'um _ Prozentpunkte' : 'um _ Prozent', answer: points ? more : (100 * more) / from, help: points ? 'Das ist nur der Unterschied.' : 'Vergleiche den Unterschied mit dem Anfang.' },
    };
}

/** The middle, and the middle of each half. */
export function halfAndHalf(random) {
    const list = [integer(random, 2, 9)];
    while (list.length < 7) list.push(list.at(-1) + integer(random, 1, 5));
    const row = list.join(', '), low = list[1], middle = list[3], high = list[5];
    return {
        key: row,
        given: row,
        steps: [
            { say: 'Sieben Zahlen, schon geordnet. Der Median ist die in der Mitte.', line: 'Median: _', answer: middle, help: 'Links und rechts davon stehen gleich viele Zahlen.' },
            { say: 'Links vom Median stehen noch drei. Die mittlere davon ist das untere Quartil.', line: 'unteres Quartil: _', answer: low, help: 'Schau nur auf die drei kleinsten Zahlen.' },
            { say: 'Rechts genauso: Das ist das obere Quartil.', line: 'oberes Quartil: _', answer: high, help: 'Schau nur auf die drei größten Zahlen.' },
            { say: 'Der Quartilsabstand ist der Unterschied der beiden. So breit ist die Box im Boxplot.', line: `${high} ${MINUS} ${low} = _`, answer: high - low, help: 'Zieh das untere vom oberen ab.' },
        ],
        alone: { line: `${row}\nQuartilsabstand: _`, answer: high - low, help: 'Erst die Mitte, dann die Mitte jeder Hälfte.' },
    };
}

/** n over k: in a row first, then the order does not matter. */
export function orderDoesNotMatter(random) {
    const k = pick(random, [2, 2, 3]), n = integer(random, 5, k > 2 ? 7 : 9), factors = Array.from({ length: k }, (_, index) => n - index), rows = factors.reduce((all, one) => all * one, 1), same = k > 2 ? 6 : 2;
    return {
        key: `${n},${k}`,
        given: `${k} von ${n} Drachen`,
        steps: [
            { say: `Von ${n} Drachen dürfen ${k} mitkommen. Stell sie erst in eine Reihe. Wie viele können vorn stehen?`, line: 'erster Platz: _', answer: n, help: 'Noch ist keiner vergeben.', once: true },
            { say: `${n} können vorn stehen. Und wie viele dann auf dem zweiten Platz?`, line: 'zweiter Platz: _', answer: n - 1, help: 'Einer steht schon.' },
            { say: 'Auf jedem Platz ist es ein Drache weniger. Nimm die Zahlen miteinander mal: So viele Reihen gibt es.', line: `${factors.join(' · ')} = _`, answer: rows, help: k > 2 ? `Rechne erst ${n} · ${n - 1}, dann mal ${n - 2}.` : `Denk an die ${n}er-Reihe.` },
            { say: `Die Reihenfolge ist aber egal. Auf wie viele Arten stehen dieselben ${k} in einer Reihe?`, line: 'gleiche Gruppe: _-mal', answer: same, help: k > 2 ? 'Drei Plätze: 3 · 2 · 1.' : 'Mal steht der eine vorn, mal der andere.' },
            { say: `Teile dadurch. Das ist „${n} über ${k}“.`, line: `${rows} : ${same} = _`, answer: rows / same, help: 'Jede Gruppe zählt nur noch einmal.' },
        ],
        alone: { line: `${n} über ${k} = _`, answer: rows / same, help: `Oben ${factors.join(' · ')}, unten ${k > 2 ? '3 · 2 · 1' : '2 · 1'}. Dann teilen.` },
    };
}

/** n · p · (1 − p), and the root of it. */
export function rootOfVariance(random) {
    const [n, hundredths, root] = pick(random, [[100, 50, 5], [100, 20, 4], [100, 80, 4], [100, 90, 3], [150, 40, 6], [225, 20, 6], [64, 50, 4], [36, 50, 3], [400, 50, 10], [400, 20, 8]]), p = decimal(hundredths), q = decimal(100 - hundredths), mean = (n * hundredths) / 100;
    return {
        key: `${n},${p}`,
        given: `n = ${n}, p = ${p}`,
        steps: [
            { say: `${n} Versuche, jeder trifft mit p = ${p}. Wie viele Treffer erwartest du?`, line: `${n} · ${p} = _`, answer: mean, help: `Nimm mit ${hundredths} mal, dann rück das Komma um zwei Stellen.` },
            { say: 'Wie groß ist die Wahrscheinlichkeit, nicht zu treffen?', line: `1 ${MINUS} ${p} = _`, answer: q, help: 'Beide zusammen ergeben 1.' },
            { say: 'Nimm den Erwartungswert damit mal. Das ist die Varianz.', line: `${mean} · ${q} = _`, answer: root * root, help: `Rechne ${mean} mal ${100 - hundredths}, dann das Komma.` },
            { say: 'Die Standardabweichung ist die Wurzel daraus.', line: `√${root * root} = _`, answer: root, help: `Welche Zahl mit sich selbst malgenommen ergibt ${root * root}?` },
        ],
        alone: { line: `n = ${n}, p = ${p}\nStandardabweichung: _`, answer: root, help: `Rechne n · p · (1 ${MINUS} p), dann die Wurzel.` },
    };
}

const BELL = [['höchstens *1* · σ weg', 'rund 68 %'], ['höchstens *2* · σ weg', 'rund 95 %'], ['höchstens *3* · σ weg', 'rund 99,7 %']];
/** One, two, three times sigma to both sides. */
export function asFarBothWays(random) {
    const middle = 10 * integer(random, 5, 12), wide = integer(random, 2, 9), times = pick(random, [1, 2]), share = { 1: 68, 2: 95 }[times];
    return {
        key: `${middle},${wide}`,
        given: `μ = ${middle}, σ = ${wide}`,
        steps: [
            { say: 'Bei einer Normalverteilung liegt das meiste nah am Erwartungswert μ. Wie nah, misst man in σ.', draw: { words: BELL }, once: true },
            { say: `Wie weit sind 2 · σ?`, line: `2 · ${wide} = _`, answer: 2 * wide, help: 'Zwei solche Schritte.' },
            { say: 'Geh vom Erwartungswert so weit nach links.', line: `${middle} ${MINUS} ${2 * wide} = _`, answer: middle - 2 * wide, help: 'Nach links wird es kleiner.' },
            { say: 'Und genauso weit nach rechts.', line: `${middle} + ${2 * wide} = _`, answer: middle + 2 * wide, help: 'Nach rechts wird es größer.' },
            { say: 'Wie viel liegt zwischen diesen beiden Zahlen?', line: `von ${middle - 2 * wide} bis ${middle + 2 * wide}: rund _`, answer: '95 %', wrong: ['68 %', '99,7 %'], help: 'Schau in die Zeile mit 2 · σ.' },
        ],
        alone: { line: `μ = ${middle}, σ = ${wide}, rund ${share} %:\nvon ${middle - times * wide} bis _`, answer: middle + times * wide, help: 'Nach rechts geht es genauso weit wie nach links.' },
    };
}

/** Independent: both together is the product. */
export function productTells(random) {
    const a = pick(random, [2, 3, 4, 5, 6, 7, 8]), b = pick(random, [3, 4, 5, 6, 7].filter((one) => one !== a)), both = a * b, fits = random() < 0.4, seen = fits ? both : both + pick(random, [2, 4, 6]);
    return {
        key: `${a},${b},${seen}`,
        given: `P(A) = ${10 * a} %, P(B) = ${10 * b} %`,
        steps: [
            { say: `Ändert A nichts an B, nimmst du beide mal, um P(A ∩ B) zu finden.`, line: `${decimal(10 * a)} · ${decimal(10 * b)} = _`, answer: decimal(both), help: `Rechne ${a} · ${b}, dann zwei Stellen hinter das Komma.` },
            { say: 'Wie viel Prozent sind das?', line: `${decimal(both)} = _ %`, answer: both, help: 'Rück das Komma um zwei Stellen nach rechts.' },
            { say: `Bekannt ist: P(A ∩ B) = ${seen} %. Sind A und B unabhängig?`, line: `bekannt: ${seen} %, unabhängig: _`, answer: fits ? 'ja' : 'nein', wrong: [fits ? 'nein' : 'ja'], help: 'Ist es genau das, was du ausgerechnet hast?' },
        ],
        alone: { say: 'Und jetzt ganz allein! A und B sind unabhängig.', line: 'P(A ∩ B) = _ %', answer: both, help: 'Nimm die beiden mal.' },
    };
}
