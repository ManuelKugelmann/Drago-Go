// Maths of the Grundschule: plus, minus, times tables, division, large round numbers.
// Each generator takes (random, level) and returns a task.
import { integer } from './chance.js';
import { typed, tapped } from './answers.js';
import { whole } from './notation.js';

const LARGEST_FACTOR = 10;
const TEN_THOUSAND = 10_000;

export function plus(random, { max }) {
    const sum = integer(random, 2, max);
    const a = integer(random, 1, sum - 1);
    return typed(`${a} + ${sum - a}`, sum);
}

export function minus(random, { max }) {
    const a = integer(random, 2, max);
    const b = integer(random, 1, a - 1);
    return typed(`${a} − ${b}`, a - b);
}

export function times(random) {
    const a = integer(random, 1, LARGEST_FACTOR);
    const b = integer(random, 1, LARGEST_FACTOR);
    return typed(`${a} · ${b}`, a * b);
}

// The times tables backwards.
export function divide(random) {
    const divisor = integer(random, 2, LARGEST_FACTOR);
    const result = integer(random, 1, LARGEST_FACTOR);
    return typed(`${divisor * result} : ${divisor}`, result);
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
    ]);
}

// Tens times a table number: 30 · 7, 40 · 60.
export function timesTens(random) {
    const a = integer(random, 2, 9) * 10;
    const b = integer(random, 2, 9) * (integer(random, 0, 1) ? 10 : 1);
    return typed(`${a} · ${b}`, a * b);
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
    return tapped(random, `${question} = ?`, whole(answer), wrong.map(whole));
}
