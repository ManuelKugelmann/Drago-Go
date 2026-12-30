// Classes 12 and 13: chain and product rule, antiderivatives, e and ln, binomial coefficient, variance, length of a vector (12); distance of a plane, normal distribution (13).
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
    const n = integer(random, 4, 12), k = integer(random, 2, 3), rest = [n, n - 1, n - 2].slice(0, k), top = rest.reduce((all, one) => all * one), by = k === 2 ? 2 : 6, way = integer(random, 0, 2);
    if (way === 0 && n > 5) return typed(`Binomial\u00adkoeffizient: ${n} über ${n - k}`, top / by, `Wer ${n - k} aus ${n} wählt, lässt ${k} weg. Also so viel wie ${n} über ${k}: ${rest.join(' · ')} : ${by} = ${top / by}.`);
    const why = `${rest.join(' · ')} = ${top}, geteilt durch ${k === 2 ? '1 · 2' : '1 · 2 · 3'}: ${top} : ${by} = ${top / by}. So oft kannst du ${k} aus ${n} wählen.`;
    return typed(way === 1 ? `Du ziehst ${k} von ${n} Karten auf einmal: Wie viele Möglichkeiten?` : `Binomial\u00adkoeffizient: ${n} über ${k}`, top / by, why);
}

const EVEN = [[16, 50], [25, 20], [25, 80], [36, 50], [64, 50], [100, 10], [100, 20], [100, 50], [100, 80], [100, 90], [150, 40], [150, 60], [225, 20], [400, 10], [400, 20], [400, 50], [600, 40], [900, 10], [900, 50]]; // n and p in hundredths, whose variance is a square
export function spread(random) {
    const [n, p] = pick(random, EVEN), variance = (n * p * (100 - p)) / 1e4, root = Math.sqrt(variance), way = `Varianz = n · p · (1 ${MINUS} p) = ${n} · ${decimal(p)} · ${decimal(100 - p)} = ${variance}.`;
    if (integer(random, 0, 2) === 0) return typed(`Binomialverteilt mit n = ${n}, p = ${decimal(p)};  Varianz`, variance, way);
    return typed(`Binomialverteilt mit n = ${n}, p = ${decimal(p)};  Standard\u00adabweichung`, root, `${way} Die Wurzel daraus ist ${root}.`);
}

const LENGTHS = [[1, 2, 2, 3], [2, 1, 2, 3], [2, 4, 4, 6], [2, 3, 6, 7], [6, 2, 3, 7], [1, 4, 8, 9], [4, 7, 4, 9], [2, 6, 9, 11], [7, 6, 6, 11], [3, 4, 12, 13], [4, 12, 6, 14], [2, 10, 11, 15], [5, 2, 14, 15]]; // three numbers and the root of their squares
const squares = (numbers) => numbers.map((one) => one * one);
export function vectorLength(random) {
    const row = pick(random, LENGTHS), length = row[3], numbers = row.slice(0, 3), shown = numbers.map((one) => `${integer(random, 0, 2) ? '' : MINUS}${one}`);
    return typed(`Länge des Vektors (${shown.join('|')})`, length, `Jede Zahl mal sich selbst, dann zusammen: ${squares(numbers).join(' + ')} = ${length ** 2}. Die Wurzel daraus ist ${length}.`);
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
