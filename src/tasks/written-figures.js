// What a sum looks like written down as at school, as data for written-drawing.js: line below line with what is done to it, or two numbers one below the other. `hint` as in figures.js. Pure.
import { MINUS, decimal } from './notation.js';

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

/** One below the other, comma below comma: the numbers as they are written, with equally many places. */
export const belowFigure = (top, bottom, result, adding) => ({ kind: 'column', numbers: [top, bottom], sign: adding ? '+' : MINUS, result, hint: { result: '?' } });

/** a tenths by b tenths in a field of a hundred; null: more than one whole */
export const tenthsFigure = (a, b) => (a > 10 || b > 10 ? null : { kind: 'twice', across: [a, 10], down: [b, 10], says: [decimal(a * 10), decimal(b * 10), decimal(a * b)], hint: { says: [decimal(a * 10), decimal(b * 10), '?'] } });
