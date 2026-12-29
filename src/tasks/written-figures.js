// What a sum looks like written down as at school, as data for written-drawing.js: line below line with what is done to it, or two numbers one below the other. `hint` as in figures.js. Pure.
import { MINUS, decimal, whole } from './notation.js';
import { growPlaces } from './solid-drawing.js';
import { WIDE } from './ink.js';

/** rows: [left, right, what is done next, sign ('=')]. The last one is the answer. hidden: how it stands there as a help (its right side is a "?"). */
export function stepsFigure(rows, hidden = null) {
    const [left, , , sign] = rows.at(-1);
    return { kind: 'steps', rows, hint: { rows: hidden ?? [...rows.slice(0, -1), [left, '?', '', sign]] } };
}

/** 7 · x + 20 = 104: times, add (may be negative) and what stands on the right, as they are written; x: the answer */
export const solvedFigure = (times, add, all, product, x) => stepsFigure([[`${times} · x ${add < 0 ? MINUS : '+'} ${Math.abs(add)}`, all, `${add < 0 ? '+' : MINUS} ${Math.abs(add)}`], [`${times} · x`, product, `: ${times}`], ['x', x]]);

/** A sum with an order. first: what is reckoned first, marked by { }; then(...): what is left with that done; is: its values */
export const orderFigure = (marked, then, is, answer) => stepsFigure([['', marked, '', ''], ['', then(...is)], ['', answer]], [['', marked, '', ''], ['', then('?', '?')]]);

/** So much for n, for one, for m. ops: how one comes from each to the next */
export const forOneFigure = ([n, much], one, [m, right], ops) => stepsFigure([[n, much, ops[0], '→'], [1, one, ops[1], '→'], [m, right, '', '→']], [[n, much, ops[0], '→'], [1, '?', ops[1], '→'], [m, '?', '', '→']]);

/** A sum written out line by line; hidden: the lines but the last as they stand there as a help. */
export const linesFigure = (lines, hidden = lines.slice(0, -1)) => stepsFigure(...[lines, [...hidden, '?']].map((all) => all.map((line, index) => ['', line, '', index ? '=' : ''])));

/** f(x), its derivative, and its value at x */
export const derivedFigure = (f, derived, x, value) => stepsFigure([['f(x)', f, 'ableiten'], ['f′(x)', derived, `x = ${x}`], [`f′(${x})`, value]], [['f(x)', f, 'ableiten'], ['f′(x)', '?', `x = ${x}`], [`f′(${x})`, '?']]);

/** From start on `times` times: · by, or : by. counted: how often is asked, so all numbers may be seen. null: too long for the paper */
export function growFigure(start, by, times, { down = false, counted = false } = {}) {
    const numbers = Array.from({ length: times + 1 }, (_, n) => whole(down ? start / by ** n : start * by ** n));
    const figure = { kind: 'grow', numbers, by: `${down ? ':' : '·'} ${by}` };
    return times && growPlaces(figure).all <= WIDE ? { ...figure, ...(!counted && { hint: { numbers: [...numbers.slice(0, -1), '?'] } }) } : null;
}

/** One below the other, comma below comma: the numbers as they are written, with equally many places. */
export const belowFigure = (top, bottom, result, adding) => ({ kind: 'column', numbers: [top, bottom], sign: adding ? '+' : MINUS, result, hint: { result: '?' } });

/** a tenths by b tenths in a field of a hundred; null: more than one whole */
export const tenthsFigure = (a, b) => (a > 10 || b > 10 ? null : { kind: 'twice', across: [a, 10], down: [b, 10], says: [decimal(a * 10), decimal(b * 10), decimal(a * b)], hint: { says: [decimal(a * 10), decimal(b * 10), '?'] } });
