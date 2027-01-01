// More for classes 10 to 13: sine waves, symmetry of graphs (10); tangents, points of inflection, independent events (11); quotient rule, cross product, tests of significance (12);
// rules for integrals, angle between planes (13). Placed after LehrplanPLUS Gymnasium Mathematik: 10, 3 and 5; 11, 1, 2 and 4; 12, 3, 4 and 5; 13, 1 and 4.
import { SIGNIFICANCE } from '../data/tasks/maths-significance.js';
import { tapped, typed } from './answers.js';
import { integer, pick, shuffled } from './chance.js';
import { MINUS, whole } from './notation.js';
import { derivedFigure } from './written-figures.js';

const GAP = '\u00a0', HIGH = '⁰¹²³⁴⁵⁶⁷⁸⁹', many = (number) => (number > 1 ? number : ''), signed = (one) => (one < 0 ? `${MINUS}${-one}` : `${one}`);

const PERIODS = { 1: '2π', 2: 'π', 3: '2π/3', 4: 'π/2' };
export function waves(random) {
    const a = integer(random, 2, 9), b = integer(random, 1, 4), up = integer(random, 0, 9), f = `f(x) = ${a} · sin(${many(b)}x)`;
    const way = integer(random, 0, 3), moved = `${f}${up ? ` + ${up}` : ''}`;
    if (way === 0) return tapped(random, `${moved};  kleinster Wert = ?`, whole(up - a), up ? [whole(-a), whole(up + a), whole(-up - a)] : ['0', whole(a), `${MINUS}1`], `Der Sinus ist mindestens ${MINUS}1: ${a} · (${MINUS}1)${up ? ` + ${up}` : ''} = ${whole(up - a)}.`);
    if (way === 1) return typed(`${moved};  größter Wert`, a + up, `Der Sinus wird höchstens 1: ${a} · 1${up ? ` + ${up}` : ''} = ${a + up}.`);
    return tapped(random, `${f};  Periode = ?`, PERIODS[b], shuffled(random, ['4π', ...Object.values(PERIODS)].filter((one) => one !== PERIODS[b])), b === 1 ? 'Der Sinus wiederholt sich alle 2π. Die Zahl davor ändert nur die Höhe.' : `Mit ${b}x läuft er ${b}-mal so schnell: 2π geteilt durch ${b}.`);
}

const TURNS = { even: ['zur y-Achse', 'Nur gerade Hochzahlen, auch x⁰ zählt dazu: f(−x) = f(x).'], odd: ['zum Ursprung', 'Nur ungerade Hochzahlen: f(−x) = −f(x).'], mixed: ['weder noch', 'Gerade und ungerade Hochzahlen gemischt: Es passt weder zur Achse noch zum Ursprung.'] };
export function symmetry(random) {
    const kind = pick(random, ['even', 'odd', 'mixed']), [first, second] = { even: [4, 2], odd: [5, 3], mixed: [4, 3] }[kind], a = integer(random, 1, 5), b = integer(random, 2, 9), c = integer(random, 1, 9), last = { even: `${c}`, odd: `${many(c)}x`, mixed: `${c}` }[kind];
    return tapped(random, `Wie ist der Graph symmetrisch?  f(x) = ${many(a)}x${HIGH[first]} ${integer(random, 0, 1) ? '+' : MINUS} ${b}x${HIGH[second]} + ${last}`, TURNS[kind][0], Object.values(TURNS).map(([name]) => name).filter((name) => name !== TURNS[kind][0]), TURNS[kind][1]);
}

export function tangent(random) {
    const k = integer(random, 1, 4), at = integer(random, 1, 6), steep = 2 * k * at, value = k * at * at, way = integer(random, 0, 3), square = `${many(k)}x²`;
    if (way === 0) return typed(`Die Tangente an f(x) = ${square} ist parallel zu y = ${steep}x + ${integer(random, 1, 9)}.  Dort ist x`, at, `Parallel heißt gleich steil: f′(x) = ${2 * k}x = ${steep}, also x = ${steep} : ${2 * k} = ${at}.`);
    if (way === 1) {
        const by = integer(random, 2, 9), f = `${square} + ${by}x`, slope = `${2 * k}x + ${by}`;
        return typed(`f(x) = ${f};  Steigung der Tangente bei x = ${at}`, steep + by, `Die Steigung ist f′(${at}): f′(x) = ${slope}, also ${2 * k} · ${at} + ${by} = ${steep + by}.`, derivedFigure(f, slope, at, steep + by));
    }
    if (integer(random, 0, 1)) return typed(`f(x) = ${many(k)}x²;  Steigung der Tangente bei x = ${at}`, steep, `Die Steigung ist f′(${at}): f′(x) = ${2 * k}x, also ${2 * k} · ${at} = ${steep}.`, derivedFigure(`${many(k)}x²`, `${2 * k}x`, at, steep));
    return typed(`Tangente an f(x) = ${many(k)}x² bei x = ${at}:  y = ${steep}x ${MINUS} ?`, value, `Sie geht durch (${at}${GAP}|${GAP}${value}): ${steep} · ${at} = ${steep * at}, und ${steep * at} ${MINUS} ${value} = ${value}.`);
}

export function inflection(random) {
    const k = integer(random, 1, 3), at = integer(random, 1, 6), b = integer(random, 1, 9), rest = integer(random, 0, 1) ? `${many(b)}x` : `${b}`;
    return typed(`f(x) = ${many(k)}x³ ${MINUS} ${3 * k * at}x² + ${rest};  Wendestelle bei x`, at, `f″(x) = ${6 * k}x ${MINUS} ${6 * k * at}. Das ist 0 bei x = ${6 * k * at} : ${6 * k} = ${at}.`);
}

export function independent(random) {
    const a = integer(random, 1, 9) * 10, b = integer(random, 1, 9) * 10, both = (a * b) / 100, most = Math.min(a, b), is = (what, value) => `P(${what})${GAP}=${GAP}${value}${GAP}%`, two = `A${GAP}∩${GAP}B`, said = `${is('A', a)}, ${is('B', b)}`;
    if (integer(random, 0, 2)) return typed(`${said}, unabhängig.  ${is(two, '?')}`, both, `Unabhängig heißt malnehmen: ${a}/100 · ${b}/100 = ${both}/100.`);
    const fits = integer(random, 0, 1), shown = fits ? both : both + 2 < most ? both + 2 : both - 1;
    return tapped(random, `Sind A und B unabhängig?  ${said}, ${is(two, shown)}`, fits ? 'ja' : 'nein', [fits ? 'nein' : 'ja', 'nur A'], `Unabhängig wären es ${a}/100 · ${b}/100 = ${both}/100. ${fits ? 'Das passt.' : `Es sind aber ${shown}/100.`}`);
}

export function quotientRule(random) {
    const a = integer(random, 2, 9), c = integer(random, 1, 9), b = integer(random, 1, Math.min(9, a * c - 1)), top = `${a}x + ${b}`, below = `x + ${c}`;
    return typed(`f(x) = (${top}) : (${below});  f′(x) = ? : (${below})²`, a * c - b, `Quotientenregel: ${a} · (${below}) ${MINUS} (${top}) · 1. Die x fallen weg: ${a * c} ${MINUS} ${b} = ${a * c - b}.`);
}

export function crossProduct(random) {
    const c = integer(random, 2, 6), d = integer(random, 2, 6), e = integer(random, 0, 5), g = integer(random, 0, Math.min(5, Math.ceil((c * d) / Math.max(1, e)) - 1)), flat = integer(random, 0, 1), third = () => (flat ? 0 : integer(random, 0, 5)), right = c * d - e * g;
    const why = `${c} · ${d} = ${c * d}, ${e} · ${g} = ${e * g}. Und ${c * d} ${MINUS} ${e * g} = ${right}.`, pair = `(${c}|${e}|${third()}) × (${g}|${d}|${third()})`;
    return typed(`${pair};  ${flat ? 'Fläche des Parallelogramms' : 'dritte Koordinate'}`, right, flat ? `Die Länge des Kreuzprodukts: ${why}` : `Nimm die ersten zwei Zahlen über Kreuz: ${why}`);
}

export function significance(random) {
    const way = integer(random, 0, 5);
    if (way > 3) { // on which side of the limit does the result lie, and on which side is H₀ given up?
        const high = way === 4, limit = high ? integer(random, 12, 60) : integer(random, 3, 30), off = integer(random, -3, 3), hits = Math.max(0, limit + off), out = high ? hits >= limit : hits <= limit, from = high ? `ab ${limit}` : `bis ${limit}`;
        return tapped(random, `H₀ wird ${from} Treffer${high ? 'n' : ''} abgelehnt. Gezählt: ${hits}.  Was gilt?`, out ? 'H₀ ablehnen' : 'H₀ behalten', [out ? 'H₀ behalten' : 'H₀ ablehnen', 'H₀ ist bewiesen'],
            out ? `${hits} liegt im Ablehnungsbereich ${from}. Das spricht deutlich gegen H₀.` : `${hits} liegt nicht im Ablehnungsbereich ${from}. H₀ bleibt, bewiesen ist sie damit nicht.`);
    }
    if (way > 1) { const { text, forms: [right, ...wrong], why } = pick(random, SIGNIFICANCE); return tapped(random, text, right, wrong, why); }
    const level = pick(random, [1, 5, 10]), tests = integer(random, 2, 20) * (level === 5 ? 20 : 100), right = (level * tests) / 100;
    return typed(`α = ${level}${GAP}%, ${tests} Tests, H₀ stimmt immer.  Fehler höchstens im Mittel`, right, `Bei wahrem H₀ irrt sich der Test höchstens in ${level}${GAP}% der Fälle: ${level}${GAP}% von ${tests} sind ${right}.`);
}

export function integralRules(random) {
    const from = integer(random, 0, 3), middle = from + integer(random, 1, 4), to = middle + integer(random, 1, 4), one = integer(random, 2, 12), two = integer(random, 2, 12), k = integer(random, 2, 6), way = integer(random, 0, 3), over = (a, b) => `von${GAP}${a}${GAP}bis${GAP}${b}`;
    if (way === 0) return typed(`Integral über f ${over(from, middle)}:${GAP}${one}, ${over(middle, to)}:${GAP}${two}.  Von ${from} bis ${to} = ?`, one + two, `Die Stücke liegen nebeneinander, also zusammenzählen: ${one} + ${two} = ${one + two}.`);
    if (way === 1) return typed(`Integral über f ${over(from, to)}:${GAP}${one + two}, ${over(from, middle)}:${GAP}${one}.  Von ${middle} bis ${to} = ?`, two, `Das ganze Stück ohne das erste: ${one + two} ${MINUS} ${one} = ${two}.`);
    if (way === 2) return typed(`Integral über f ${over(from, to)}: ${one}.  Integral über ${k} · f`, k * one, `Die Zahl davor darf vor das Integral: ${k} · ${one} = ${k * one}.`);
    return typed(`Integral über f ${over(from, to)}: ${one}.  Integral über f + ${k}`, one + k * (to - from), `Dazu kommt ein Rechteck, ${to - from} breit und ${k} hoch: ${one} + ${to - from} · ${k} = ${one + k * (to - from)}.`);
}

const NORMALS = [[[1, 0, 0], [0, 1, 1], 90], [[1, 1, 0], [1, -1, 0], 90], [[1, 2, 0], [2, -1, 3], 90], [[1, 1, 0], [1, 0, 1], 60], [[1, 1, 0], [0, 1, 1], 60], [[1, 0, 0], [1, 1, 0], 45], [[0, 1, 1], [0, 1, 0], 45], [[1, 2, 2], [1, 1, 0], 45], [[1, 1, 0], [2, 1, 1], 30], [[1, 0, 1], [1, 1, 2], 30]];
const COSINES = { 30: '√3/2', 45: '√2/2', 60: '1/2', 90: '0' };
const root = (square) => (Number.isInteger(Math.sqrt(square)) ? `${Math.sqrt(square)}` : `√${square}`), long = (row) => row.reduce((sum, each) => sum + each * each, 0);
export function planeAngle(random) {
    const [one, other, angle] = pick(random, NORMALS), order = shuffled(random, [0, 1, 2]), k = integer(random, 1, 3), first = order.map((at) => one[at] * k), second = order.map((at) => other[at]), dot = first.reduce((sum, each, at) => sum + each * second[at], 0);
    const shown = (row) => `(${row.map(signed).join('|')})`, why = dot ? `cos φ = ${dot} : (${root(long(first))} · ${root(long(second))}) = ${COSINES[angle]}. Das gehört zu ${angle}°.` : 'Das Skalarprodukt ist 0, also stehen sie senkrecht aufeinander.';
    return tapped(random, `Normalen zweier Ebenen: ${shown(first)}, ${shown(second)}.  Schnittwinkel = ?`, `${angle}°`, shuffled(random, [30, 45, 60, 90].filter((each) => each !== angle)).map((each) => `${each}°`), why);
}
