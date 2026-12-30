// Maths of the Grundschule: plus, minus, times tables, division, large round numbers.
// Each generator takes (random, level) and returns a task. level.fact: the sum that is wanted (facts.js), else any.
import { integer, pick } from './chance.js';
import { typed, tapped } from './answers.js';
import { factOf, numbersOf } from './facts.js';
import { whole } from './notation.js';
import { divideFigure, minusFigure, pairFigure, plusFigure, restFigure, roundFigure, timesFigure } from './figures.js';
import { belowFigure } from './written-figures.js';
import { divideWhy, minusWhy, pairWhy, plusWhy, restWhy, tensWhy, thousandsWhy, timesWhy } from './why.js';

const LARGEST_FACTOR = 10;
const TEN_THOUSAND = 10_000;

/** Two numbers up to 20 whose ones stay below or at the ten: 13 and 4, 10 and 6, 5 and 3. -> [the larger one, the ones added to it] */
function apartPair(random) {
    const ones = integer(random, 2, 10), ten = integer(random, 0, 2) ? 10 : 0, first = integer(random, ten ? 0 : 1, ones - 1);
    return [ten + first, ones - first];
}

export function plus(random, { max, apart }) {
    if (apart) {
        const pair = apartPair(random), [a, b] = integer(random, 0, 3) ? pair : pair.reverse();
        return typed(`${a} + ${b}`, a + b, plusWhy(a, b), plusFigure(a, b));
    }
    const sum = integer(random, 2, max);
    const a = integer(random, 1, sum - 1);
    return typed(`${a} + ${sum - a}`, sum, plusWhy(a, sum - a), plusFigure(a, sum - a));
}

export function minus(random, { max, apart }) {
    if (apart) {
        const [left, off] = apartPair(random);
        return typed(`${left + off} − ${off}`, left, minusWhy(left + off, off), minusFigure(left + off, off));
    }
    const a = integer(random, 2, max);
    const b = integer(random, 1, a - 1);
    return typed(`${a} − ${b}`, a - b, minusWhy(a, b), minusFigure(a, b));
}

/** Over the ten, there and back: 8 + 5, 13 − 5. */
export function overTen(random, { fact } = {}) {
    let a = integer(random, 2, 9), b = integer(random, 11 - a, 9);
    if (fact) [a, b] = numbersOf(fact, random);
    const key = factOf('ten', a, b);
    return integer(random, 0, 1) ? typed(`${a} + ${b}`, a + b, plusWhy(a, b), plusFigure(a, b), key) : typed(`${a + b} − ${b}`, a, minusWhy(a + b, b), minusFigure(a + b, b), key);
}

// "Verliebte Zahlen": what is there and what is missing to 10, 20, 100 or 1000. Mostly the round number the grade is at home with.
const WHOLES = [{ to: 10, wholes: [10] }, { to: 20, wholes: [10, 10, 20] }, { to: 100, wholes: [20, 100, 100] }, { to: 1000, wholes: [100, 100, 100, 1000] }];
export function numberPairs(random, { max, fact }) {
    const whole = pick(random, WHOLES.find(({ to }) => max <= to).wholes), step = whole / 100 > 1 ? 50 : 1, some = integer(random, 1, whole / step - 1) * step;
    const [there, missing] = fact ? numbersOf(fact, random) : [some, whole - some], all = there + missing;
    return typed(`${there} + ? = ${all}`, missing, pairWhy(there, all), pairFigure(there, all), factOf('pair', there, missing));
}

export function times(random, { fact } = {}) {
    let a = integer(random, 2, LARGEST_FACTOR), b = integer(random, 2, LARGEST_FACTOR);
    if (fact) [a, b] = numbersOf(fact, random);
    return typed(`${a} · ${b}`, a * b, timesWhy(a, b), timesFigure(a, b), factOf('times', a, b));
}

// The times tables backwards, as dividing or with the other number missing ("7 · ? = 56"). With `rows` (grade 2) only the core rows: one of the two numbers is from them.
export function divide(random, { rows, fact } = {}) {
    let divisor = rows ? pick(random, rows) : integer(random, 2, LARGEST_FACTOR);
    let result = integer(random, rows ? 2 : 1, LARGEST_FACTOR);
    if (rows && (divisor === 1 || integer(random, 0, 1))) [divisor, result] = [result, divisor];
    if (fact) [divisor, result] = numbersOf(fact, random);
    const all = divisor * result, why = divideWhy(all, divisor), figure = divideFigure(all, divisor), key = result > 1 ? factOf('times', divisor, result) : null; // 8 : 8 is no sum of the tables
    return integer(random, 0, 2) ? typed(`${all} : ${divisor}`, result, why, figure, key) : typed(`${divisor} · ? = ${all}`, result, why, figure, key);
}

export function remainder(random) {
    const divisor = integer(random, 3, 9);
    const result = integer(random, 2, 9);
    const rest = integer(random, 1, divisor - 1);
    const show = (full, left) => `${full} Rest ${left}`;
    const otherRest = rest + 1 < divisor ? rest + 1 : rest - 1;
    return tapped(random, `${divisor * result + rest} : ${divisor} = ?`, show(result, rest), [
        show(result + 1, rest),
        show(result, otherRest),
        show(result - 1, rest),
    ], restWhy(divisor * result + rest, divisor), restFigure(divisor * result + rest, divisor));
}

// Tens times a table number: 30 · 7 and, with `tensTimesTens` (from grade 4), 40 · 60.
export function timesTens(random, { tensTimesTens }) {
    const a = integer(random, 2, 9) * 10;
    const b = integer(random, 2, 9) * (tensTimesTens && integer(random, 0, 1) ? 10 : 1);
    return typed(`${a} · ${b}`, a * b, tensWhy(a, b), b % 10 ? roundFigure(b, a / 10, 'Zehner') : roundFigure(b / 10, a / 10, 'Hunderter'));
}

// Round numbers up to a million – too long for the pad, so the answer is tapped.
export function largeNumbers(random) {
    const sum = integer(random, 3, 100) * TEN_THOUSAND;
    const a = integer(random, 1, sum / TEN_THOUSAND - 1) * TEN_THOUSAND;
    const b = sum - a;
    const adding = integer(random, 0, 1) === 1;
    const answer = adding ? sum : b;
    const question = adding ? `${whole(a)} + ${whole(b)}` : `${whole(sum)} − ${whole(a)}`;
    const wrong = [answer + TEN_THOUSAND, answer - TEN_THOUSAND, answer + 10 * TEN_THOUSAND].filter((each) => each > 0);
    return tapped(random, `${question} = ?`, whole(answer), wrong.map(whole), thousandsWhy(adding ? a : sum, adding ? b : a, adding), belowFigure(whole(adding ? a : sum), whole(adding ? b : a), whole(answer), adding));
}
