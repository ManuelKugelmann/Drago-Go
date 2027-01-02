// The sums on the fields of a Sudoku: each comes to a number from 1 to 6. Pure; chance comes from the injected `random`.
// A sum: { text: as it stands on the field, | where it goes on in the next line, ¦ where it does so only if the line would be too wide (sumLines);
// ask: 'sum', 'gap' (? stands for the number) or 'unknown' (x does); why }.
import { integer, pick } from '../../tasks/chance.js';
import { bracketed, decimal, MINUS, whole } from '../../tasks/notation.js';
import { divideWhy, minusWhy, pairWhy, plusWhy, signedTimesWhy, signsWhy } from '../../tasks/why.js';

const POWERS = [[2, 2], [3, 2], [4, 2], [5, 2], [2, 3], [3, 3], [2, 4]], HIGH = { 2: '²', 3: '³', 4: '⁴' };
const PARTS = [[1, 2, '½'], [1, 4, '¼'], [3, 4, '¾'], [1, 3, '⅓'], [2, 3, '⅔'], [1, 5, '⅕']];
const TENTHS = [[50, 2], [25, 4], [20, 5], [10, 10], [150, 2]]; // hundredths, and times how much they are whole
const PERCENTS = [[50, 2], [25, 4], [20, 5], [10, 10], [1, 100]]; // percent, and which part of the whole they are
const PART = { 2: 'die Hälfte', 4: 'ein Viertel', 5: 'ein Fünftel', 10: 'ein Zehntel', 100: 'ein Hundertstel' };
const LOW = { 2: '₂', 3: '₃', 5: '₅' };
const NARROW = ' \u00a0,:·()', BROAD = `+${MINUS}=%`; // beside a digit: half as wide, and a good quarter wider

/** How wide a line of a sum is as it is written, in digits: its field makes the letters so large that the widest line just fits. */
export const wideOf = (line) => [...line.trim()].reduce((wide, sign) => wide + (NARROW.includes(sign) ? 0.5 : BROAD.includes(sign) ? 1.3 : 1), 0);

const WIDEST = 5.5; // digits: a wider line would be written smaller than 14 px on the field of a board of six on a phone 360 px wide

/** The lines of a sum as they stand on its field, at most three. */
export const sumLines = (text) => text.split('|').flatMap((line) => (wideOf(line.replace('¦', '')) > WIDEST ? line.split('¦') : [line.replace('¦', '')]));
/** A sum as it is said in a sentence. */
export const plainOf = (text) => text.replace(/[|¦]/g, '');

/** kind -> (random, value, to) -> sum, or null where this kind cannot come to that number */
export const SUMS = {
    plus(random, value) {
        if (value < 2) return null;
        const a = integer(random, 1, value - 1), b = value - a;
        return { text: `${a} + ${b}`, ask: 'sum', why: plusWhy(a, b) };
    },
    // both numbers are about as large: of more than three digits they would only fit with the minus on a line of its own, and that looks like the line of a fraction
    minus(random, value, to) {
        const most = Math.min(to, 1000), b = integer(random, most > 100 ? most / 10 : 2, most - value), a = value + b;
        return { text: `${whole(a)}| ${MINUS} ${whole(b)}`, ask: 'sum', why: minusWhy(a, b) };
    },
    numberPairs(random, value, to) {
        const whole10 = to > 10 ? pick(random, [10, 20, 50, 100]) : 10, there = whole10 - value;
        return { text: `${there} + ?| = ${whole10}`, ask: 'gap', why: pairWhy(there, whole10) };
    },
    divide(random, value) {
        const by = integer(random, 2, 10);
        return { text: `${value * by} : ${by}`, ask: 'sum', why: divideWhy(value * by, by) };
    },
    times(random, value) {
        const by = integer(random, 3, 10);
        return { text: `? · ${by}| = ${value * by}`, ask: 'gap', why: divideWhy(value * by, by) };
    },
    tens(random, value) {
        const by = integer(random, 2, 9) * 10;
        return { text: `${value * by}| : ${by}`, ask: 'sum', why: `Streich bei beiden eine Null: ${value * by / 10} : ${by / 10} = ${value}.` };
    },
    power(random, value) {
        const [base, high] = pick(random, POWERS), all = base ** high, less = all - value;
        const worked = `${base}${HIGH[high]} = ${Array(high).fill(base).join(' · ')} = ${all}.`;
        if (less < 0) return null;
        return less ? { text: `${base}${HIGH[high]}| ${MINUS} ${less}`, ask: 'sum', why: `${worked} ${all} ${MINUS} ${less} = ${value}.` } : { text: `${base}${HIGH[high]}`, ask: 'sum', why: worked };
    },
    negativeSums(random, value) {
        if (random() < 0.5) { const a = -integer(random, 1, 12); return { text: `${whole(a)}| + ${value - a}`, ask: 'sum', why: signsWhy(a, value - a, true) }; }
        const b = -integer(random, 1, 12), a = value + b;
        return { text: `${whole(a)} ${MINUS}| ${bracketed(b)}`, ask: 'sum', why: signsWhy(a, b, false) };
    },
    negativeTimes(random, value) {
        const factors = [1, 2, 3, 4, 5, 6].filter((one) => value % one === 0), a = -pick(random, factors), b = value / a;
        return { text: `${bracketed(a)}| · ${bracketed(b)}`, ask: 'sum', why: signedTimesWhy(a, b) };
    },
    fractionTimes(random, value) {
        const [up, down, sign] = pick(random, PARTS.filter(([above]) => value % above === 0)), all = value / up * down;
        return { text: `${sign}| von ${all}`, ask: 'sum', why: up === 1 ? `${all} : ${down} = ${value}.` : `Erst durch ${down}: ${all} : ${down} = ${all / down}. Dann mal ${up}: ${value}.` };
    },
    decimalTimes(random, value) {
        const [hundredths, by] = pick(random, TENTHS.filter(([one, times]) => value % (one * times / 100) === 0)), a = value / (hundredths * by / 100) * by;
        return { text: `${decimal(hundredths)}| · ${a}`, ask: 'sum', why: `${decimal(hundredths)} · ${by} = ${hundredths * by / 100}. ${a === by ? 'Mehr ist es nicht' : `${a} ist ${a / by}\u2011mal so viel wie ${by}: ${value}`}.` };
    },
    percent(random, value) {
        const [percent, part] = pick(random, PERCENTS), all = value * part;
        return { text: `${percent} %| von¦ ${all}`, ask: 'sum', why: `${percent} % ist ${PART[part]}: ${all} : ${part} = ${value}.` };
    },
    equation(random, value) {
        const by = integer(random, 2, 9), more = integer(random, 1, 9), minus = random() < 0.5, end = by * value + (minus ? -more : more);
        return { text: `${by}x ${minus ? MINUS : '+'} ${more}| = ${whole(end)}`, ask: 'unknown', why: `${minus ? 'Plus' : 'Minus'} ${more} auf beiden Seiten: ${by}x = ${by * value}. Dann durch ${by}: x = ${value}.` };
    },
    squareRoot(random, value) {
        if (random() < 0.4) return { text: `√${value ** 2}`, ask: 'sum', why: `${value} · ${value} = ${value ** 2}, also ist √${value ** 2} = ${value}.` };
        const root = integer(random, value + 1, 12), less = root - value;
        return { text: `√${root ** 2}| ${MINUS} ${less}`, ask: 'sum', why: `√${root ** 2} = ${root}, denn ${root} · ${root} = ${root ** 2}. ${root} ${MINUS} ${less} = ${value}.` };
    },
    logValue(random, value) {
        const base = pick(random, value <= 2 ? [2, 3, 5] : value <= 4 ? [2, 3] : [2]), all = base ** value;
        return { text: `log${LOW[base]}¦ ${all}`, ask: 'sum', why: `${base} hoch wie viel ist ${all}? ${Array(value).fill(base).join(' · ')} = ${all}, also hoch ${value}.` };
    },
};
