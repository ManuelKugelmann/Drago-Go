// Maths of the Gymnasium, as far as it fits a quick answer: negative numbers, powers, fractions,
// decimals, percent, linear equations and functions. Each generator takes (random) and returns a task.
import { integer, pick } from './chance.js';
import { typed, tapped } from './answers.js';
import { whole, decimal, bracketed, MINUS } from './notation.js';
import { signsFigure } from './figures.js';
import { valueFigure } from './graph-figures.js';
import { partOfPartFigure, sameBottomFigure, shortenedFigure, stripFigure } from './shape-figures.js';
import { signedTimesWhy, signsWhy } from './why.js';
import { belowFigure, growFigure, solvedFigure, tenthsFigure } from './written-figures.js';

const SUPERSCRIPT = ['⁰', '¹', '²', '³', '⁴', '⁵', '⁶'];
const PRIME_DENOMINATORS = [5, 7, 11, 13]; // sums of such fractions never need shortening
const SHORT_FRACTIONS = [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [2, 5], [3, 5], [1, 6], [5, 6], [3, 8], [5, 8], [7, 8], [4, 5], [2, 7], [3, 7], [5, 7], [2, 9], [4, 9], [7, 9], [3, 10], [7, 10], [5, 12], [7, 12]];
const DRAWN_TO = 40; // parts of a strip that can still be told apart
const PERCENTS = [5, 10, 20, 25, 50, 75];
const TOPS = [1, 2, 3, 4, 6, 8, 9]; // share no factor with the prime denominators
const TOP_PAIRS = [[1, 2], [1, 3], [2, 3], [3, 4], [1, 4], [2, 9], [3, 8], [4, 9], [2, 1], [3, 2], [4, 3], [9, 4]]; // no common factor

function nonZero(random, reach) {
    const size = integer(random, 1, reach);
    return integer(random, 0, 1) ? size : -size;
}

// Plus and minus across zero: −7 + 12, 5 − (−3).
export function negativeSums(random) {
    const first = nonZero(random, 20);
    const b = nonZero(random, 20);
    const adding = integer(random, 0, 1) === 1;
    const plain = first > 0 && b > 0 && (adding || first >= b); // nothing negative in it or in its result
    const a = plain ? -first : first;
    const answer = adding ? a + b : a - b;
    const mixedUp = adding ? a - b : a + b;
    return tapped(random, `${whole(a)} ${adding ? '+' : '−'} ${bracketed(b)} = ?`, whole(answer), [mixedUp, -answer, answer + 2, answer - 2].map(whole), signsWhy(a, b, adding), signsFigure(a, b, adding));
}

// Times with signs: (−4) · 6.
export function negativeTimes(random) {
    const first = nonZero(random, 10);
    const b = nonZero(random, 10);
    const a = first > 0 && b > 0 ? -first : first;
    const answer = a * b;
    return tapped(random, `${bracketed(a)} · ${bracketed(b)} = ?`, whole(answer), [-answer, answer + a, answer - a].map(whole), signedTimesWhy(a, b));
}

const POWERS = [2, 3, 4, 5, 6, 7, 8, 9, 10].flatMap((base) => [2, 3, 4, 5, 6].map((exponent) => ({ base, exponent, value: base ** exponent, text: `${base}${SUPERSCRIPT[exponent]}` }))).filter(({ value }) => value <= 300);
/** Two powers to compare, with neither the base nor the exponent in common; they come to about the same. */
const COMPARED = POWERS.flatMap((one, n) => POWERS.slice(n + 1).filter(({ base, exponent, value }) => base !== one.base && exponent !== one.exponent && value < 2.5 * one.value && one.value < 2.5 * value).map((other) => [one, other]));
export function power(random) {
    if (!integer(random, 0, 3)) {
        const pair = pick(random, COMPARED), [one, other] = integer(random, 0, 1) ? pair : [pair[1], pair[0]];
        const larger = one.value === other.value ? null : one.value > other.value ? one : other, both = `${one.text} = ${one.value} und ${other.text} = ${other.value}.`;
        return tapped(random, `Was ist mehr: ${one.text} oder ${other.text}?`, larger?.text ?? 'beides gleich', [one.text, other.text, 'beides gleich'], `${both} ${larger ? `${larger.value} ist mehr` : 'Beides ist gleich viel'}.`);
    }
    const base = integer(random, 2, 13);
    const highest = base === 2 ? 6 : base === 3 || base === 10 ? 4 : base <= 5 ? 3 : 2;
    const exponent = integer(random, 2, highest), value = whole(base ** exponent), row = Array(exponent).fill(base).join(' · ');
    if (exponent > 2 && integer(random, 0, 1)) return integer(random, 0, 1) // the small number itself is asked; for a square it would always be 2
        ? typed(`${row} = ${base} hoch ?`, exponent, `Zähl, wie oft die ${base} dasteht: ${exponent}\u2011mal. Also ${base}${SUPERSCRIPT[exponent]}.`)
        : typed(`${value} = ${base} hoch ?`, exponent, `Nimm die ${base} so oft mal, bis ${value} herauskommt: ${row}. Das sind ${exponent}.`, growFigure(base, base, exponent - 1, { counted: true }));
    return typed(`${base}${SUPERSCRIPT[exponent]}`, base ** exponent, `Die kleine Zahl sagt, wie oft die ${base} dasteht: ${Array(exponent).fill(base).join(' · ')} = ${whole(base ** exponent)}.`, growFigure(base, base, exponent - 1));
}

// Same denominator: 3/11 + 5/11.
export function fractionSums(random) {
    const bottom = pick(random, PRIME_DENOMINATORS);
    const sum = integer(random, 2, bottom - 1);
    const a = integer(random, 1, sum - 1);
    const adding = integer(random, 0, 1) === 1;
    const top = adding ? sum : a;
    const question = adding ? `${a}/${bottom} + ${sum - a}/${bottom}` : `${sum}/${bottom} − ${sum - a}/${bottom}`;
    return tapped(random, `${question} = ?`, `${top}/${bottom}`, [`${top}/${2 * bottom}`, `${top + 1}/${bottom}`],
        `Der Nenner bleibt ${bottom}. Nur oben rechnen: ${adding ? `${a} + ${sum - a}` : `${sum} ${MINUS} ${sum - a}`} = ${top}. Also ${top}/${bottom}.`, sameBottomFigure(adding ? a : sum, sum - a, bottom, adding));
}

// Top times top, bottom times bottom: 2/5 · 3/7. Nothing to shorten.
export function fractionTimes(random) {
    const [a, c] = [pick(random, TOPS), pick(random, TOPS)];
    const [b, d] = [pick(random, PRIME_DENOMINATORS), pick(random, PRIME_DENOMINATORS)];
    return tapped(random, `${a}/${b} · ${c}/${d} = ?`, `${a * c}/${b * d}`, [`${a * d}/${b * c}`, `${a * c}/${b + d}`, `${a + c}/${b * d}`],
        `Zähler mal Zähler, Nenner mal Nenner: ${a} · ${c} = ${a * c} und ${b} · ${d} = ${b * d}. Also ${a * c}/${b * d}.`, partOfPartFigure(a, b, c, d));
}

// Times the turned-round fraction: 2/5 : 3/7 = 14/15. Nothing to shorten.
export function fractionDivide(random) {
    const [a, c] = pick(random, TOP_PAIRS);
    const b = pick(random, PRIME_DENOMINATORS);
    const d = pick(random, PRIME_DENOMINATORS.filter((each) => each !== b));
    return tapped(random, `${a}/${b} : ${c}/${d} = ?`, `${a * d}/${b * c}`, [`${a * c}/${b * d}`, `${b * c}/${a * d}`],
        `Mal den Kehrbruch: ${a}/${b} · ${d}/${c} = ${a * d}/${b * c}.`);
}

export function shortenFraction(random) {
    const [top, bottom] = pick(random, SHORT_FRACTIONS);
    const factor = integer(random, 2, bottom > 8 ? 5 : 9), figure = bottom * factor <= DRAWN_TO ? shortenedFigure(top, bottom, factor) : null;
    if (!integer(random, 0, 2)) { // one number is there already
        const under = top > 1 && integer(random, 0, 1), [from, to, by, right] = under ? [top * factor, top, bottom * factor, bottom] : [bottom * factor, bottom, top * factor, top];
        return typed(`${top * factor}/${bottom * factor} = ${under ? `${top}/?` : `?/${bottom}`}`, right, `${from} : ${to} = ${factor}. ${under ? 'Oben' : 'Unten'} ist also durch ${factor} geteilt, ${under ? 'unten' : 'oben'} auch: ${by} : ${factor} = ${right}.`, figure);
    }
    return tapped(random, `Kürze ${top * factor}/${bottom * factor} so weit wie möglich.`, `${top}/${bottom}`, [`${top}/${bottom + 1}`, `${top + 1}/${bottom + 1}`],
        `Teile oben und unten durch ${factor}: ${top * factor} : ${factor} = ${top} und ${bottom * factor} : ${factor} = ${bottom}. Also ${top}/${bottom}.`, figure);
}

const padded = (hundredths) => (hundredths / 100).toFixed(2).replace('.', ',');
// One and two places after the comma: 3,4 + 0,25.
export function decimalSums(random) {
    const a = integer(random, 11, 99) * 10;
    const b = integer(random, 1, 99);
    const adding = integer(random, 0, 1) === 1;
    const answer = adding ? a + b : a - b;
    const misaligned = adding ? a / 10 + b : Math.abs(a / 10 - b);
    return tapped(random, `${decimal(a)} ${adding ? '+' : '−'} ${decimal(b)} = ?`, decimal(answer), [misaligned, answer + 10, answer - 10, answer + 100].map(decimal),
        `Schreib Komma unter Komma: ${padded(a)} ${adding ? '+' : MINUS} ${padded(b)} = ${padded(answer)}.`, belowFigure(padded(a), padded(b), padded(answer), adding));
}

const tenths = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i).filter((each) => each % 10); // without the whole numbers among them

// Tenths times tenths, 0,3 · 0,4 = 0,12, or a whole number times tenths, 3 · 1,4 = 4,2.
export function decimalTimes(random) {
    if (integer(random, 1, 3) === 1) {
        const times = integer(random, 2, 9), each = pick(random, tenths(2, 25)), all = times * each;
        return tapped(random, `${times} · ${decimal(each * 10)} = ?`, decimal(all * 10), [all * 100, all, times * 100 + each * 10].map(decimal),
            `Erst ohne Komma: ${times} · ${each} = ${all}. Dann wieder eine Stelle hinter dem Komma: ${(all / 10).toFixed(1).replace('.', ',')}.`);
    }
    const a = pick(random, tenths(2, 12));
    const b = integer(random, 2, 9);
    return tapped(random, `${decimal(a * 10)} · ${decimal(b * 10)} = ?`, decimal(a * b), [a * b * 10, (a + b) * 10, a * b + 1].map(decimal),
        `Erst ohne Komma: ${a} · ${b} = ${a * b}. Zusammen zwei Stellen hinter dem Komma: ${padded(a * b)}.`, tenthsFigure(a, b));
}

// A decimal by a whole number: 3,6 : 4 = 0,9; now and then a whole one, too: 4 : 8 = 0,5.
export function decimalDivide(random) {
    const result = pick(random, tenths(2, 25));
    const divisor = integer(random, 2, 9), all = result * divisor;
    return tapped(random, `${decimal(all * 10)} : ${divisor} = ?`, decimal(result * 10), [result * 100, result, result * 10 + 10].map(decimal),
        `${all % 10 ? 'Erst ohne Komma' : `${all / 10} ist ${all / 10},0. Ohne Komma`}: ${all} : ${divisor} = ${result}. Dann wieder eine Stelle hinter dem Komma: ${(result / 10).toFixed(1).replace('.', ',')}.`);
}

const SHARES = { 5: '5 % sind ein Zwanzigstel:', 10: '10 % sind ein Zehntel:', 20: '20 % sind ein Fünftel:', 25: '25 % sind ein Viertel:', 50: '50 % sind die Hälfte:', 75: '75 % sind drei Viertel:' };
export function percent(random) {
    const share = pick(random, PERCENTS);
    const base = integer(random, 1, 25) * 20;
    return typed(`${share} % von ${base}`, (base * share) / 100, `${SHARES[share]} ${base} : ${100 / share === Math.round(100 / share) ? 100 / share : 4} = ${share === 75 ? `${base / 4}, mal 3 = ${(base * 3) / 4}` : (base * share) / 100}.`, stripFigure(share, { part: String((base * share) / 100), whole: String(base) }, 'part'));
}

// a · x + b = c with a whole solution from 1 up.
export function equation(random) {
    const a = integer(random, 2, 9);
    const x = integer(random, 1, 12);
    const b = integer(random, 1, 20);
    return typed(`${a} · x + ${b} = ${a * x + b};  x`, x, `Erst minus ${b}: ${a} · x = ${a * x}. Dann durch ${a}: x = ${x}.`, solvedFigure(a, b, a * x + b, a * x, x));
}

// The same with negative numbers in it; the solution may be negative, so it is tapped.
export function equationWithSigns(random) {
    const a = integer(random, 2, 9);
    const x = nonZero(random, 9);
    const b = integer(random, 1, 20);
    return tapped(random, `${a} · x − ${b} = ${whole(a * x - b)};  x = ?`, whole(x), [-x, x + 1, x - 1].map(whole), `Erst plus ${b}: ${a} · x = ${whole(a * x)}. Dann durch ${a}: x = ${whole(x)}.`, solvedFigure(a, -b, whole(a * x - b), whole(a * x), whole(x)));
}

export function functionValue(random) {
    const slope = integer(random, 2, 5);
    const start = integer(random, 1, 9);
    const x = integer(random, 1, 6);
    return typed(`f(x) = ${slope} · x + ${start};  f(${x})`, slope * x + start, `Setz ${x} für x ein: ${slope} · ${x} + ${start} = ${slope * x + start}.`, valueFigure([start, slope], x));
}
