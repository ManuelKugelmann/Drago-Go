// Two terms of "Was ist mehr?" of which one is at least as large number by number (5 · 4 and 4 · 4, 20 − 4 and 20 − 7, 48 : 8 and 56 : 8, 75 % von 192 and 75 % von 200, 7² and 6²):
// which of them is more is seen without working anything out. Two fractions with the same upper number are none of these: that the larger lower number makes the smaller share is what is to be known there. Pure.
const TERM = /^(\d+)(?: ([+−·:]) |\u00a0(%) von\u00a0)(\d+)$/, POWER = /^(\d+)([⁰¹²³⁴⁵⁶⁷⁸⁹])$/, RAISED = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const FALLS = ['−', ':']; // these get smaller as their second number grows
const TURNS = ['+', '·']; // 5 · 4 is 4 · 5

function partsOf({ text }) {
    const [, base, raised] = text.match(POWER) ?? [];
    if (base) return { sign: '^', numbers: [Number(base), RAISED.indexOf(raised)] };
    const [, first, sign, percent, second] = text.match(TERM) ?? [];
    if (!first) return null;
    const numbers = [Number(first), Number(second) * (FALLS.includes(sign) ? -1 : 1)];
    return { sign: sign ?? percent, numbers: TURNS.includes(sign) ? numbers.sort((a, b) => a - b) : numbers };
}

/** -> whether both terms are of one kind and one of them is at least as large in each of its numbers */
export function isPlain(left, right) {
    const a = partsOf(left), b = partsOf(right);
    return Boolean(a && b) && a.sign === b.sign && (a.numbers[0] - b.numbers[0]) * (a.numbers[1] - b.numbers[1]) >= 0;
}
