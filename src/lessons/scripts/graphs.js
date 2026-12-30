// Lessons for classes 9 to 13 about how a graph looks: thrown balls, waves, symmetry, asymptotes, graphs that are moved, limits, turning of a bend. A script draws its own numbers and gives the steps in which a dragon shows it (plan.js: round). Pure.
import { MINUS, decimal } from '../../tasks/notation.js';
import { integer, pick } from '../../tasks/chance.js';

const signed = (number) => String(number).replace('-', MINUS), signs = [MINUS];

/** A ball: on the ground twice, highest in the middle. */
export function middleIsHighest(random) {
    const top = integer(random, 2, 6), speed = 10 * top, land = 2 * top, high = 5 * top * top, asksHigh = random() < 0.6;
    return {
        key: `${top}`,
        given: `Höhe = ${speed}t ${MINUS} 5t²`,
        steps: [
            { say: `Ein Ball fliegt. Klammere t aus: t · (${speed} ${MINUS} 5t). Wann ist die Klammer 0?`, line: '5t = _', answer: speed, help: 'Bring 5t auf die andere Seite.' },
            { say: 'Dann landet er. Nach wie vielen Sekunden?', line: 't = _', answer: land, help: `Teile ${speed} durch 5.` },
            { say: 'Diese Parabel ist nach unten offen. In der Mitte zwischen ihren Nullstellen ist sie am höchsten.', line: `${land} : 2 = _`, answer: top, help: 'Er startet bei t = 0. Such die Mitte.' },
            { say: `Setz t = ${top} ein. So hoch fliegt er.`, line: `${speed} · ${top} ${MINUS} 5 · ${top}² = _`, answer: high, help: `Rechne ${speed * top} ${MINUS} ${high}.` },
        ],
        alone: asksHigh ? { line: `Höhe = ${speed}t ${MINUS} 5t²\ngrößte Höhe: _ m`, answer: high, help: 'Such erst die Mitte zwischen Start und Landung.' } : { line: `Höhe = ${speed}t ${MINUS} 5t²\nEr landet nach _ s.`, answer: land, help: 'Klammere t aus und setz die Klammer gleich 0.' },
    };
}

const SHORTER = { 2: ['π', ['4π', '2π']], 3: ['2π/3', ['6π', '3π']], 4: ['π/2', ['8π', '4π']] };
/** How high and how long a wave is. */
export function highAndLong(random) {
    const a = integer(random, 2, 6), b = pick(random, [2, 3, 4]), c = integer(random, 1, 5), f = `${a} · sin(${b}x) + ${c}`, [long, wrong] = SHORTER[b], length = random() < 0.5;
    return {
        key: f,
        given: `f(x) = ${f}`,
        steps: [
            { say: `Der Sinus wird höchstens 1. Wie groß wird dann f?`, line: `${a} · 1 + ${c} = _`, answer: a + c, help: 'Erst malnehmen, dann dazuzählen.' },
            { say: `Am kleinsten ist der Sinus ${MINUS}1. Und f?`, line: `${a} · (${MINUS}1) + ${c} = _`, answer: signed(c - a), signs, help: `Fang bei ${MINUS}${a} an und geh ${c} nach oben.` },
            { say: `Eine Welle von sin(x) ist 2π lang. Mit ${b}x läuft sie ${b}-mal so schnell. Wie lang ist sie jetzt?`, line: 'Periode: _', answer: long, wrong, help: `Schneller heißt kürzer: Teile 2π durch ${b}.` },
        ],
        alone: length ? { line: `f(x) = ${f}\nPeriode: _`, answer: long, wrong, help: `Teile 2π durch die Zahl vor dem x.` } : { line: `f(x) = ${f}\ngrößter Wert: _`, answer: a + c, help: 'Setz für den Sinus 1 ein.' },
    };
}

const SIDES = [['alle gerade', 'zur y‑Achse'], ['alle ungerade', 'zum Ursprung'], ['gemischt', 'zu keinem von beiden']]; // not "gar nicht": x³ − 3x² is symmetric about its point of inflection
/** Even powers, odd powers, both. */
export function evenOrOdd(random) {
    const [a, b, c] = [2, 1, 1].map((least) => integer(random, least, 6)), at = integer(random, 0, 2), sign = pick(random, ['+', MINUS]), x = (many) => (many === 1 ? 'x' : `${many}x`), s = integer(random, 2, 3);
    const f = [`${x(a)}⁴ ${sign} ${x(b)}² + ${c}`, `${x(a)}³ ${sign} ${x(b)}`, `${x(a)}³ ${sign} ${x(b)}²`][at], [powers, name] = SIDES[at];
    return {
        key: `${f},${s}`,
        given: `f(x) = ${f}`,
        steps: [
            { say: `Ob links und rechts gleich sind, siehst du an den Hochzahlen. Rechne x² bei x = ${MINUS}${s}.`, line: `(${MINUS}${s})² = _`, answer: s * s, signs, help: 'Minus mal minus ergibt plus.' },
            { say: `Bei ${s} kommt dasselbe heraus. Und x³?`, line: `(${MINUS}${s})³ = _`, answer: signed(-(s ** 3)), signs, help: 'Drei Minuszeichen: Eins bleibt übrig.' },
            { say: `Jetzt zu f(x). Welche Hochzahlen hat es? Eine Zahl ohne x zählt als gerade.`, line: 'Hochzahlen: _', answer: powers, wrong: SIDES.map(([one]) => one).filter((one) => one !== powers), help: 'Ein x ohne Hochzahl heißt hoch 1.' },
            { say: 'Such das in der Tabelle. Ist der Graph symmetrisch zur y‑Achse oder zum Ursprung?', draw: { words: SIDES }, line: 'symmetrisch _', answer: name, wrong: SIDES.map(([, one]) => one).filter((one) => one !== name), help: 'Bleib in deiner Zeile.' },
        ],
        alone: { draw: null, line: `f(x) = ${f}\nsymmetrisch _`, answer: name, wrong: SIDES.map(([, one]) => one).filter((one) => one !== name), help: 'Sind alle Hochzahlen gerade, alle ungerade oder gemischt?' },
    };
}

/** Where the bottom is nought, and what counts far outside. */
export function whereItTears(random) {
    const b = integer(random, 2, 5), k = integer(random, 2, 5), at = pick(random, [1, 2, 3, 4, 5, 6].filter((one) => one !== k)), c = integer(random, 1, 9), a = b * k, d = b * at, f = `(${a}x + ${c}) : (${b}x ${MINUS} ${d})`, level = random() < 0.5;
    return {
        key: f,
        given: `f(x) = ${f}`,
        steps: [
            { say: `Durch 0 kann man nicht teilen. Wann steht hinten 0?`, line: `${b}x = _`, answer: d, help: 'Bring die Zahl auf die andere Seite.' },
            { say: 'Rechne x aus. Vorn steht dort keine 0, also reißt der Graph ab: Das ist die senkrechte Asymptote.', line: 'x = _', answer: at, help: `Teile durch ${b}.` },
            { say: `Für riesige x zählen nur noch ${a}x und ${b}x. Was bleibt übrig?`, line: `${a}x : ${b}x = _`, answer: k, help: 'Das x kürzt sich weg.' },
            { say: 'So hoch liegt die Linie, der sich der Graph weit draußen nähert. Wie schreibst du sie auf?', line: 'waagrecht: _', answer: `y = ${k}`, wrong: [`x = ${k}`, `y = ${at}`], help: 'Eine waagrechte Linie ist überall gleich hoch.' },
        ],
        alone: level ? { line: `f(x) = ${f}\nwaagrechte Asymptote: y = _`, answer: k, help: 'Was bleibt, wenn x riesig ist?' } : { line: `f(x) = ${f}\nsenkrechte Asymptote: x = _`, answer: at, help: 'Wo steht hinten eine 0?' },
    };
}

/** (x − 3)² lies further right. */
export function insideTurnsRound(random) {
    const c = integer(random, 2, 7), up = integer(random, 2, 7), n = integer(random, 2, 9), ways = { 'weiter rechts': `f(x ${MINUS} ${n})`, 'weiter links': `f(x + ${n})`, höher: `f(x) + ${n}`, tiefer: `f(x) ${MINUS} ${n}` }, way = pick(random, Object.keys(ways)), against = { 'weiter rechts': 'weiter links', 'weiter links': 'weiter rechts', höher: 'tiefer', tiefer: 'höher' }[way], other = way.startsWith('weiter') ? 'höher' : 'weiter rechts';
    return {
        key: `${c},${up},${n},${way}`,
        steps: [
            { say: `Bei x² liegt der tiefste Punkt bei x = 0. Und bei (x ${MINUS} ${c})²? Wann ist die Klammer 0?`, line: `x ${MINUS} ${c} = 0, also x = _`, answer: c, help: 'Welche Zahl musst du für x einsetzen, damit nichts übrig bleibt?' },
            { say: 'Wohin ist die Parabel also gerutscht, obwohl ein Minus dasteht?', line: 'nach _', answer: 'rechts', wrong: ['links'], help: `Zeig auf dem Zahlenstrahl von 0 auf ${c}.` },
            { say: `Bei x² + ${up} steht die Zahl hinten. Wie hoch liegt der tiefste Punkt?`, line: `bei x² + ${up}: y = _`, answer: up, help: 'Setz x = 0 ein.' },
            { say: 'In der Klammer geht es also nach rechts und links, und zwar andersherum. Hinten geht es hinauf und hinunter.', once: true },
        ],
        alone: { line: `${n} ${way} als f(x): _`, answer: ways[way], wrong: [ways[against], ways[other]], help: 'Rechts und links stehen in der Klammer, andersherum als gedacht.' },
    };
}

/** 2 : x for a giant x. */
export function almostNothing(random) {
    const a = integer(random, 2, 9), b = pick(random, [2, 3, 4, 5, 6, 7, 8, 9].filter((one) => one !== a));
    return {
        key: `${a},${b}`,
        steps: [
            { say: `Was wird aus ${b} : x, wenn x immer größer wird? Fang mit x = 100 an.`, line: `${b} : 100 = _`, answer: decimal(b), help: 'Rück das Komma um zwei Stellen nach links.' },
            { say: 'Wird x noch größer, wird es immer weniger. Welcher Zahl kommt es beliebig nah?', line: `${b} : x geht gegen _`, answer: 0, help: 'Es ist fast nichts mehr übrig.' },
            { say: `Und ${a} + ${b} : x? Der hintere Teil verschwindet. Was bleibt?`, line: `${a} + ${b} : x geht gegen _`, answer: a, help: `Setz für ${b} : x eine Null ein.` },
        ],
        alone: { say: 'Und jetzt ganz allein! x wird riesig groß.', line: `${b} ${MINUS} ${a} : x geht gegen _`, answer: b, help: 'Welcher Teil wird fast 0?' },
    };
}

/** Two pieces that meet without a jump. */
export function meetWithoutJump(random) {
    const a = integer(random, 2, 5), b = integer(random, 1, 6), at = integer(random, 1, 3), high = a * at + b, c = high - at, f = `${a}x + ${b} bis x = ${at}, danach x + c`;
    return {
        key: f,
        given: `f(x) = ${f}`,
        steps: [
            { say: `Stetig heißt: ohne Sprung. Wie hoch endet das erste Stück?`, line: `${a} · ${at} + ${b} = _`, answer: high, help: `Setz x = ${at} ein.` },
            { say: `Genau dort muss das zweite Stück anfangen: ${at} + c = ${high}.`, line: 'c = _', answer: c, help: `Zieh ${at} ab.` },
        ],
        alone: { line: `f(x) = ${f}\nstetig für c = _`, answer: c, help: 'Beide Stücke müssen sich in derselben Höhe treffen.' },
    };
}

/** Where a left bend becomes a right one. */
export function bendTurns(random) {
    const a = integer(random, 1, 3), at = integer(random, 1, 5), square = 3 * a * at, last = integer(random, 1, 9), cube = `${a === 1 ? '' : a}x³`, f = `${cube} ${MINUS} ${square}x² + ${last}`, first = `${3 * a}x² ${MINUS} ${2 * square}x`, second = `${6 * a}x ${MINUS} ${2 * square}`;
    return {
        key: f,
        given: `f(x) = ${f}`,
        steps: [
            { say: `An der Wendestelle ist die zweite Ableitung 0. Leite erst einmal ab.`, line: 'f′(x) = _', answer: first, wrong: [`${3 * a}x² ${MINUS} ${square}x`, `${3 * a}x³ ${MINUS} ${2 * square}x²`], help: 'Hochzahl nach vorn, oben eins weniger. Die Zahl hinten fällt weg.' },
            { say: 'Und jetzt noch einmal.', line: 'f″(x) = _', answer: second, wrong: [`${6 * a}x`, `${3 * a}x ${MINUS} ${2 * square}`], help: 'Leite die Zeile darüber ab.' },
            { say: 'Setz das gleich 0 und bring die Zahl auf die andere Seite.', line: `${6 * a}x = _`, answer: 2 * square, help: 'Aus minus wird auf der anderen Seite plus.' },
            { say: 'Rechne x aus. Dort wechselt f″ das Vorzeichen, also ist es wirklich eine Wendestelle.', line: 'x = _', answer: at, help: `Teile durch ${6 * a}.` },
        ],
        alone: { line: `f(x) = ${f}\nWendestelle bei x = _`, answer: at, help: 'Zweimal ableiten, dann gleich 0 setzen.' },
    };
}
