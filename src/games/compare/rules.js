// "Was ist mehr?" (higher or lower), pure rules. A pair is two terms with different values that are
// close together, so the child has to work them out. Chance comes from the injected `random`.
// A term is { text, value, shown, form? }: `value` is a fraction [top, bottom] so nothing is rounded;
// `shown` is the worked-out value as text, or null when the term is already a plain number;
// `form` says how a plain number is written when it is no whole number ('fraction', 'decimal'; more in higher.js).
import { COMPARE_BY_GRADE } from '../../data/curriculum.js';
import { mathsLevel } from '../../tasks/maths.js';
import { integer, pick, weighted } from '../../tasks/chance.js';
import { whole, decimal, MINUS } from '../../tasks/notation.js';
import { reachOf, within } from '../../tasks/reach.js';
import { HIGHER, higherForm } from './higher.js';
import { isPlain } from './plain.js';

export const PAIRS = 10; // pairs in a round
export const NEEDED = 8; // right answers to win – tapping at random wins about once in 18 rounds
const TRIES = 40; // draws for a pair that has to be worked out

const SUPERSCRIPT = ['⁰', '¹', '²', '³', '⁴', '⁵', '⁶'];
const POWERS = [[2, 3], [2, 4], [2, 5], [2, 6], [3, 2], [3, 3], [3, 4], [4, 2], [4, 3], [5, 2], [5, 3], [6, 2], [7, 2], [8, 2], [9, 2], [10, 2]];
const FRACTIONS = [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [1, 6], [5, 6], [3, 8], [5, 8], [7, 8], [3, 10], [7, 10]];

const worked = (text, number) => ({ text, value: [number, 1], shown: whole(number) });
const plain = (text, value, form) => ({ text, value, shown: null, ...(form ? { form } : {}) });

// left − right, as a whole number with the right sign (fractions are compared by cross-multiplying).
export function difference(left, right) {
    return left.value[0] * right.value[1] - right.value[0] * left.value[1];
}

const either = (random) => integer(random, 0, 1) === 1;
const step = (random, most) => integer(random, 1, most) * (either(random) ? 1 : -1);

// A sum or a difference with the given result, inside 1..max. reach: how far class 1 reckons (tasks/reach.js).
function sumTerm(random, result, max, reach = reachOf(2)) {
    for (;;) {
        if (either(random) && result < max) {
            const taken = integer(random, 1, max - result);
            if (within(reach, result, result + taken)) return worked(`${result + taken} − ${taken}`, result);
        } else {
            const first = integer(random, 1, result - 1);
            if (within(reach, Math.max(first, result - first), result)) return worked(`${first} + ${result - first}`, result);
        }
    }
}

const tableNumber = (number) => Math.min(Math.max(number, 1), 10);

// Two factors from the times tables whose product is as near to `near` as the tables allow.
function productNear(random, near, factor) {
    const a = Math.max(tableNumber(factor + integer(random, -2, 2)), 2);
    return [a, tableNumber(Math.round(near / a))];
}

// From a list of [top, bottom] pairs: one at random and one of its nearest different neighbours.
function closePair(random, list, valueOf) {
    const first = pick(random, list);
    const others = list.filter((each) => valueOf(each) !== valueOf(first));
    others.sort((a, b) => Math.abs(valueOf(a) - valueOf(first)) - Math.abs(valueOf(b) - valueOf(first)));
    return [first, pick(random, others.slice(0, 3))];
}

const KINDS = {
    ...HIGHER,
    sums(random, { max: largest }, reach) {
        const max = Math.min(largest, reach.most), apart = max <= 20 ? 3 : 10;
        const result = integer(random, 2 + apart, max - apart);
        return [sumTerm(random, result, max, reach), sumTerm(random, result + step(random, apart), max, reach)];
    },
    // Two products that lie close together, one with the largest factor and one with the smallest (9 · 4 and 8 · 5), or nothing would have to be reckoned. Of such two the one with the
    // largest factor is the smaller one in three of four; so it is drawn which of them is to be more, and "the more even one" is no way round the sum either.
    products(random) {
        const wide = either(random);
        for (let turn = 1; ; turn++) {
            const [a, b] = [integer(random, 2, 10), integer(random, 2, 10)];
            let [c, d] = productNear(random, a * b + step(random, 8), a);
            if (c * d === a * b) d += d < 10 ? 1 : -1;
            const wider = Math.max(a, b) - Math.max(c, d), crossed = wider * (Math.min(a, b) - Math.min(c, d)) < 0;
            if (turn >= TRIES || (crossed && (wider > 0 === a * b > c * d) === wide)) return [worked(`${a} · ${b}`, a * b), worked(`${c} · ${d}`, c * d)];
        }
    },
    productAndSum(random, { max }) {
        const [a, b] = [integer(random, 2, 10), integer(random, 2, 10)];
        const result = Math.max(a * b + step(random, 6), 2);
        return [worked(`${a} · ${b}`, a * b), sumTerm(random, result, Math.max(max, result))];
    },
    quotients(random) {
        const first = integer(random, 2, 9);
        const second = first + (either(random) ? 1 : -1);
        const [a, b] = [integer(random, 2, 10), integer(random, 2, 10)];
        return [worked(`${first * a} : ${a}`, first), worked(`${second * b} : ${b}`, second)];
    },
    negatives(random) {
        const a = -integer(random, 1, 20);
        const b = a + step(random, 5);
        const c = integer(random, 1, 9);
        return either(random)
            ? [plain(whole(a), [a, 1]), plain(whole(b), [b, 1])]
            : [worked(`${whole(a + c)} − ${c}`, a), worked(`${whole(b - c)} + ${c}`, b)];
    },
    powers(random) {
        return closePair(random, POWERS, ([base, exponent]) => base ** exponent).map(([base, exponent]) =>
            worked(`${base}${SUPERSCRIPT[exponent]}`, base ** exponent));
    },
    fractions(random) {
        return closePair(random, FRACTIONS, ([top, bottom]) => top / bottom).map(([top, bottom]) => plain(`${top}/${bottom}`, [top, bottom], 'fraction'));
    },
    // One place against two places after the comma: 0,5 and 0,45.
    decimals(random) {
        const tenths = integer(random, 1, 29) * 10;
        const hundredths = tenths + step(random, 9);
        return [plain(decimal(tenths), [tenths, 100], 'decimal'), plain(decimal(hundredths), [hundredths, 100], 'decimal')];
    },
};

// The chapter of the exercise book a pair belongs to: two fractions are compared by writing them with the same lower number, decimals by their place on the line.
const CHAPTERS = {
    sums: 'math:plus', products: 'math:times', productAndSum: 'math:times', quotients: 'math:divide', negatives: 'math:negativeSums', powers: 'math:power', fractions: 'math:shortenFraction', decimals: 'math:decimalLine',
    chains: 'math:linkedTerms', percents: 'math:percent', signs: 'math:negativeTimes', roots: 'math:squareRoot', logs: 'math:logValue', angles: 'math:angleValue',
};

/** The kinds of pairs of a class without those it has not had this year; where that leaves none, all of them. */
function kindsOf(level, closed) {
    const { kinds } = COMPARE_BY_GRADE.findLast((each) => each.from <= level.from), open = Object.entries(kinds).filter(([kind]) => !closed.includes(CHAPTERS[kind]));
    return open.length ? Object.fromEntries(open) : kinds;
}

// -> { left, right, larger: 'left' | 'right', chapter: of the exercise book }
export function newPair({ grade, random, closed = [] }) {
    const level = mathsLevel(grade);
    const kind = weighted(random, kindsOf(level, closed)), draw = () => KINDS[kind](random, level, reachOf(grade, closed));
    let terms = draw();
    for (let turn = 1; turn < TRIES && isPlain(...terms); turn++) terms = draw(); // 5 · 4 and 4 · 4: seen, not reckoned (plain.js)
    const [left, right] = either(random) ? terms : [terms[1], terms[0]];
    return { left, right, larger: difference(left, right) > 0 ? 'left' : 'right', chapter: CHAPTERS[kind] };
}

/** closed: topics the class has not had yet (src/storage/learned.js). */
export function newRound({ grade, random, closed = [] }) {
    return Array.from({ length: PAIRS }, () => newPair({ grade, random, closed }));
}

export const isRight = (pair, side) => side === pair.larger;

const divisor = (a, b) => (b ? divisor(b, a % b) : a);
// Both numbers of a pair written in one form, so they can be told apart at a glance: fractions with the same
// lower number, decimals with two places, whole numbers as they are.
function inOneForm(pair) {
    const terms = [pair.left, pair.right];
    if (terms.some((term) => term.form === 'fraction')) {
        const lower = (pair.left.value[1] * pair.right.value[1]) / divisor(pair.left.value[1], pair.right.value[1]);
        return terms.map(({ value: [top, bottom] }) => `${(top * lower) / bottom}/${lower}`);
    }
    if (terms.some((term) => term.form === 'decimal')) return terms.map(({ value: [hundredths] }) => (hundredths / 100).toFixed(2).replace('.', ','));
    return terms.map(({ value: [number] }) => whole(number));
}

/**
 * Why the larger term is more, in one short line with both numbers in the same form:
 * "2/5 = 4/10 und 1/2 = 5/10: 5/10 ist mehr." – "0,2 = 0,20 und 0,15: 0,20 ist mehr." – "38 ist mehr als 36." – "7 = √49 und √50: √50 ist mehr."
 */
export function reason(pair) {
    const higher = higherForm(pair);
    if (higher) return `${higher.told.join(' und ')}: ${higher[pair.larger]} ist mehr.`;
    const [left, right] = inOneForm(pair);
    const more = pair.larger === 'left' ? left : right, less = pair.larger === 'left' ? right : left;
    if (pair.left.form) {
        const told = (term, same) => (term.text === same ? same : `${term.text}\u00a0=\u00a0${same}`);
        return `${told(pair.left, left)} und ${told(pair.right, right)}: ${more} ist mehr.`;
    }
    // below zero the number with the smaller digits is more, which is the trap
    return `${more} ist mehr als ${less}${more.startsWith(MINUS) ? ': Es liegt näher bei 0.' : '.'}`;
}
export const isWon = (rightAnswers) => rightAnswers >= NEEDED;
