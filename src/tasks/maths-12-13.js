// Classes 12 and 13: chain and product rule, antiderivatives, e and ln, binomial coefficient, variance, vectors between points, length of a vector (12); lines in space, distance of a plane, normal distribution (13).
// Placed after LehrplanPLUS Gymnasium Mathematik: 12, 1, 2, 4.3 and 5; 13, 2 and 3.
import { tapped, typed } from './answers.js';
import { integer, pick } from './chance.js';
import { decimal, MINUS } from './notation.js';
import { derivedFigure } from './written-figures.js';

const HIGH = '⁰¹²³⁴⁵⁶⁷⁸⁹', many = (number) => (number > 1 ? number : '');
const with0 = (a, b) => `${many(a)}x ${b < 0 ? MINUS : '+'} ${Math.abs(b)}`;

export function chains(random) {
    const way = integer(random, 0, 2), a = integer(random, 2, 5), b = integer(random, 1, 9);
    if (way === 0) {
        const n = integer(random, 2, 3), at = integer(random, 0, 2), wish = integer(random, 1, 3), value = wish === a * at ? wish + 1 : wish, inside = with0(a, value - a * at), all = n * a * value ** (n - 1);
        return typed(`f(x) = (${inside})${HIGH[n]};  f′(${at})`, all, `Außen mal innen: f′(x) = ${n} · (${inside})${n > 2 ? HIGH[n - 1] : ''} · ${a}. Bei x = ${at} ist die Klammer ${value}: ${n} · ${value ** (n - 1)} · ${a} = ${all}.`);
    }
    if (way === 1) return typed(`f(x) = ${b + 1} · e${HIGH[a]}ˣ;  f′(0)`, (b + 1) * a, `Die Hochzahl abgeleitet ist ${a}: f′(x) = ${b + 1} · ${a} · e${HIGH[a]}ˣ. Und e⁰ = 1: ${b + 1} · ${a} = ${(b + 1) * a}.`, derivedFigure(`${b + 1} · e${HIGH[a]}ˣ`, `${b + 1} · ${a} · e${HIGH[a]}ˣ`, 0, (b + 1) * a));
    return typed(`f(x) = (${with0(a, b)}) · eˣ;  f′(0)`, a + b, `Produktregel: f′(x) = ${a} · eˣ + (${with0(a, b)}) · eˣ. Bei x = 0 ist eˣ = 1: ${a} + ${b} = ${a + b}.`);
}

export function antiderivative(random) {
    const n = integer(random, 1, 4), k = integer(random, 1, 5), c = k * (n + 1), power = (one, high) => `${many(one)}x${high > 1 ? HIGH[high] : ''}`, right = power(k, n + 1), f = power(c, n);
    const wrong = [power(c, n + 1), n > 1 ? power(c * n, n - 1) : power(2 * c, 2), power(k, n)], rule = `Hochzahl um 1 größer, dann durch sie teilen: ${c} : ${n + 1} = ${k}.`;
    if (integer(random, 0, 1)) return tapped(random, `f(x) = ${f};  Stammfunktion F(x) = ?`, right, wrong, `${rule} Zur Probe: ${right} abgeleitet ist wieder ${f}.`);
    const d = integer(random, 2, 9); // a number that stands alone gets an x
    return tapped(random, `f(x) = ${f} + ${d};  Stammfunktion F(x) = ?`, `${right} + ${d}x`, [`${wrong[0]} + ${d}x`, `${right} + ${d}`, `${wrong[1]} + ${d}x`], `${rule} Und aus ${d} wird ${d}x, denn ${d}x abgeleitet ist ${d}.`);
}

export function logRules(random) {
    const way = integer(random, 0, 4), a = integer(random, 2, 9), b = integer(random, 2, 9);
    if (way === 0) return typed(`ln ${a} + ln ${b} = ln ?`, a * b, `Aus Plus wird Mal: ln (${a} · ${b}) = ln ${a * b}.`);
    if (way === 1) return typed(`ln ${a * b} ${MINUS} ln ${a} = ln ?`, b, `Aus Minus wird Geteilt: ln (${a * b} : ${a}) = ln ${b}.`);
    if (way === 2) {
        const base = integer(random, 2, 5), n = integer(random, 2, 3);
        return typed(`${n} · ln ${base} = ln ?`, base ** n, `Die Zahl davor wird zur Hochzahl: ${base}${HIGH[n]} = ${base ** n}.`);
    }
    if (way === 3) return typed(`ln e${HIGH[a]}`, a, `ln fragt: e hoch wie viel? Bei e${HIGH[a]} ist es ${a}.`);
    return typed(`eˣ = e${HIGH[a]} · e${HIGH[b]};  x`, a + b, `Beim Malnehmen zählst du die Hochzahlen zusammen: ${a} + ${b} = ${a + b}.`);
}

export function choose(random) {
    const n = integer(random, 4, 12), k = integer(random, 2, 3), rest = [n, n - 1, n - 2].slice(0, k), top = rest.reduce((all, one) => all * one), by = k === 2 ? 2 : 6, way = integer(random, 0, 5);
    if (way === 5 && n > 4) return typed(`Ein ${n}-Eck: Wie viele Diagonalen?`, (n * (n - 3)) / 2, `2 von ${n} Ecken verbinden: ${n} · ${n - 1} : 2 = ${(n * (n - 1)) / 2} Strecken. ${n} davon sind Seiten, bleiben ${(n * (n - 3)) / 2}.`);
    if (way === 0 && n > 5) return typed(`Binomial\u00adkoeffizient: ${n} über ${n - k}`, top / by, `Wer ${n - k} aus ${n} wählt, lässt ${k} weg. Also so viel wie ${n} über ${k}: ${rest.join(' · ')} : ${by} = ${top / by}.`);
    const why = `${rest.join(' · ')} = ${top}, geteilt durch ${k === 2 ? '1 · 2' : '1 · 2 · 3'}: ${top} : ${by} = ${top / by}. So oft kannst du ${k} aus ${n} wählen.`;
    const asks = [`Du ziehst ${k} von ${n} Karten auf einmal: Wie viele Möglichkeiten?`, `${n} Drachen, ${k} fliegen zusammen los: Wie viele Gruppen sind möglich?`, `${n} Münzwürfe, genau ${k}-mal Kopf: Wie viele Reihenfolgen?`];
    return typed(asks[way - 1] ?? `Binomial\u00adkoeffizient: ${n} über ${k}`, top / by, why);
}

const SIZES = [20, 25, 40, 50, 80, 100, 150, 200, 250, 300, 400, 500];
const EVEN = [[16, 50], [25, 20], [25, 80], [36, 50], [64, 50], [100, 10], [100, 20], [100, 50], [100, 80], [100, 90], [150, 40], [150, 60], [225, 20], [400, 10], [400, 20], [400, 50], [600, 40], [900, 10], [900, 50]]; // n and p in hundredths, whose variance is a square
export function spread(random) {
    const way = integer(random, 0, 4);
    if (way < 2) { // the variance alone has to be whole, not its root
        const p = 10 * integer(random, 1, 9), n = pick(random, SIZES.filter((many) => (many * p * (100 - p)) % 1e4 === 0)), variance = (n * p * (100 - p)) / 1e4, middle = (n * p) / 100, rest = decimal(100 - p);
        if (way === 0) return typed(`Binomialverteilt: Erwartungswert ${middle}, p = ${decimal(p)};  Varianz`, variance, `Varianz = n · p · (1 ${MINUS} p), und n · p ist der Erwartungswert: ${middle} · ${rest} = ${variance}.`);
        return typed(`Binomialverteilt mit n = ${n}, p = ${decimal(p)};  Varianz`, variance, `Varianz = n · p · (1 ${MINUS} p) = ${n} · ${decimal(p)} · ${rest} = ${variance}.`);
    }
    const [n, p] = pick(random, EVEN), variance = (n * p * (100 - p)) / 1e4, root = Math.sqrt(variance);
    return typed(`Binomialverteilt mit n = ${n}, p = ${decimal(p)};  Standard\u00adabweichung`, root, `Varianz = n · p · (1 ${MINUS} p) = ${n} · ${decimal(p)} · ${decimal(100 - p)} = ${variance}. Die Wurzel daraus ist ${root}.`);
}

const LENGTHS = [[1, 2, 2, 3], [2, 1, 2, 3], [2, 4, 4, 6], [2, 3, 6, 7], [6, 2, 3, 7], [1, 4, 8, 9], [4, 7, 4, 9], [2, 6, 9, 11], [7, 6, 6, 11], [3, 4, 12, 13], [4, 12, 6, 14], [2, 10, 11, 15], [5, 2, 14, 15]]; // three numbers and the root of their squares
const squares = (numbers) => numbers.map((one) => one * one);
export function vectorLength(random) {
    const row = pick(random, LENGTHS), length = row[3], numbers = row.slice(0, 3), shown = numbers.map((one) => `${integer(random, 0, 2) ? '' : MINUS}${one}`);
    return typed(`Länge des Vektors (${shown.join('|')})`, length, `Jede Zahl mal sich selbst, dann zusammen: ${squares(numbers).join(' + ')} = ${length ** 2}. Die Wurzel daraus ist ${length}.`);
}

const signed = (number) => String(number).replace('-', MINUS), inBrackets = (number) => (number < 0 ? `(${signed(number)})` : signed(number)), triple = (numbers) => `(${numbers.map(signed).join('|')})`;
const three = (random, from, to) => Array.from({ length: 3 }, () => integer(random, from, to)), placeByPlace = (say) => [0, 1, 2].map(say).join(', ');
/** The vector from A to B, the point halfway, the fourth corner of a parallelogram: written with all three numbers (entry.js). */
export function betweenPoints(random) {
    const way = integer(random, 0, 2);
    if (way === 2) {
        // the way from B to C goes back or stays where the one from A to B goes on, and goes on where that one does, too: so the three never lie on one line
        const at = integer(random, 0, 2), turned = (list) => list.map((_, n) => list[(n + at) % 3]), a = three(random, 0, 4), on = turned([integer(random, 1, 4), integer(random, 0, 2), integer(random, 0, 3)]), side = turned([-integer(random, 0, 3), integer(random, 1, 4), integer(random, -2, 3)]);
        const b = a.map((one, n) => one + on[n]), c = b.map((one, n) => one + side[n]), d = a.map((one, n) => one + side[n]);
        return tapped(random, `Parallelogramm ABCD: A${triple(a)}, B${triple(b)}, C${triple(c)}.  D = ?`, triple(d), [triple(a.map((one, n) => one + b[n] - c[n])), triple(c.map((one, n) => one + b[n] - a[n])), triple(c.map((one, n) => one - b[n]))],
            `Von A nach D geht es wie von B nach C, also D\u00a0=\u00a0A\u00a0+\u00a0C\u00a0${MINUS}\u00a0B: ${placeByPlace((n) => `${a[n]} + ${c[n]} ${MINUS} ${b[n]} = ${signed(d[n])}`)}.`);
    }
    const a = three(random, -4, 5), step = three(random, -4, 4).map((one, n) => (one || n + 1) * (way ? 2 : 1)), b = a.map((one, n) => one + step[n]), both = a.map((one, n) => one + b[n]), points = `A${triple(a)}, B${triple(b)}.  `;
    if (way) return tapped(random, `${points}Mitte zwischen A und B = ?`, triple(both.map((one) => one / 2)), [triple(step.map((one) => one / 2)), triple(both), triple(step), triple(both.map((one, n) => one / 2 + (n ? 0 : 1)))], `Zusammenzählen und halbieren: ${placeByPlace((n) => `(${signed(a[n])} + ${inBrackets(b[n])}) : 2 = ${signed(both[n] / 2)}`)}.`);
    return tapped(random, `${points}Vektor von A nach B = ?`, triple(step), [triple(step.map((one) => -one)), triple(both), triple(step.map((one, n) => (n ? one : -one)))], `Ziel minus Start, Stelle für Stelle: ${placeByPlace((n) => `${signed(b[n])} ${MINUS} ${inBrackets(a[n])} = ${signed(step[n])}`)}.`);
}

const LOW = ['₁', '₂', '₃'], POSITIONS = ['echt parallel', 'identisch', 'windschief', 'schneiden sich'];
/** g: X = A + r · u. A point of it, its r, where it meets a plane, how two of them lie. */
export function spaceLines(random) {
    const way = integer(random, 0, 3), start = three(random, -3, 5), on = three(random, -3, 3).map((one, n) => one || n + 1), r = integer(random, 2, 5), point = start.map((one, n) => one + r * on[n]), line = `g: X = ${triple(start)} + r · ${triple(on)}`;
    if (way === 0) return tapped(random, `${line}.  Punkt bei r = ${r}?`, triple(point), [triple(start.map((one, n) => one - r * on[n])), triple(on.map((one, n) => r * (one + start[n]))), triple(start.map((one, n) => one + on[n])), triple(on.map((one) => r * one))], `Start plus ${r} mal Richtung: ${placeByPlace((n) => `${signed(start[n])} + ${r} · ${inBrackets(on[n])} = ${signed(point[n])}`)}.`);
    if (way === 1) return typed(`${line}.  ${triple(point)} liegt auf g. r`, r, `Vorne: ${signed(start[0])} + r · ${inBrackets(on[0])} = ${signed(point[0])}, also r = ${r}. Die anderen beiden Zahlen passen auch dazu.`);
    if (way === 2) { // on only goes forward here, so the r of the plane is never nought
        const forward = on.map(Math.abs), all = start.reduce((sum, one) => sum + one, 0), steps = forward.reduce((sum, one) => sum + one, 0);
        return typed(`g: X = ${triple(start)} + r · ${triple(forward)} trifft x${LOW[0]} + x${LOW[1]} + x${LOW[2]} = ${signed(all + r * steps)}.  r`, r, `Alle drei Zeilen einsetzen: ${signed(all)} + ${steps}r = ${signed(all + r * steps)}. Also ist r = ${r}.`);
    }
    const alike = integer(random, 0, 1), meets = integer(random, 0, 1), k = pick(random, [-3, -2, 2, 3]), other = alike ? on.map((one) => k * one) : on.map((one, n) => (n ? one : -one)), right = POSITIONS[alike ? meets : 2 + meets]; // one number of three turned round: never a multiple, none of them is nought
    return tapped(random, `Richtungen ${triple(on)}, ${triple(other)}, ${meets ? 'P auf beiden' : 'kein Schnittpunkt'}.  Wie liegen sie?`, right, [POSITIONS[alike ? 1 - meets : 3 - meets], ...POSITIONS.filter((one) => one !== right)], `${alike ? `Die zweite Richtung ist ${signed(k)} mal die erste` : 'Keine Richtung ist ein Vielfaches der anderen'}, und ${meets ? 'ein Punkt liegt auf beiden' : 'sie treffen sich nie'}: Sie ${meets && !alike ? '' : 'sind '}${right}.`);
}

export function planes(random) {
    const [a, b, c, length] = pick(random, LENGTHS.slice(0, 9)), away = integer(random, 1, 9);
    return typed(`Ebene: ${many(a)}x₁ ${integer(random, 0, 1) ? '+' : MINUS} ${many(b)}x₂ + ${many(c)}x₃ = ${away * length}.  Abstand vom Ursprung`, away, `Der Normalenvektor ist √${length ** 2} = ${length} lang, denn ${squares([a, b, c]).join(' + ')} = ${length ** 2}. ${away * length} : ${length} = ${away}.`);
}

const INSIDE = ['68', '95', '99,7']; // per cent within one, two and three standard deviations
export function sigma(random) {
    const middle = integer(random, 6, 20) * 5, step = integer(random, 2, 9), times = integer(random, 1, 3), far = times * step;
    return typed(`Normalverteilt: μ = ${middle}, σ = ${step}.  Rund ${INSIDE[times - 1]}\u00a0% liegen von ${middle - far} bis ?`, middle + far, `Rund ${INSIDE[times - 1]}\u00a0% sind höchstens ${times} · σ vom Erwartungswert weg: ${middle} + ${times} · ${step} = ${middle + far}.`);
}
