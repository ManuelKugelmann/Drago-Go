// What a sum looks like: what is drawn beside the words that explain it (why.js), and the same steps as there. Pure: numbers only, figure-drawing.js draws them.
//   { kind: 'field', of: 10 | 20, there, more | off }   dots in the field of ten or twenty: some are there, some come, or the last ones go
//   { kind: 'rows', of, groups, rest, off, half, says } rows of `of` dots, in groups that are reckoned one after the other; rest: dots in a row that is not full;
//                                                       off: the last group goes; half: it is only there to be halved
//   { kind: 'line', from, jumps, zero, asked, clock }   jumps on the number line; zero: it is passed on the way; asked: 'end', 'way' or which one of several jumps, a "?" stands there; clock: the numbers are minutes of the day
// hint: what is different while the task is still open: the same figure helps after the first miss (hintOf) and does not say the answer.
import { MINUS, whole } from './notation.js';
import { EASY, FEW, places, toTen } from './why.js';

const FIELD = 20; // so many dots are seen at one glance, more go on the number line
const ones = (many, step = 1) => Array.from({ length: many }, () => step);
const field = (all, there, rest) => ({ kind: 'field', of: all > 10 ? FIELD : 10, there, ...rest });
const line = (from, jumps, asked, rest) => ({ kind: 'line', from, jumps, ...rest, hint: { asked } });
/** The figure as a help, before the answer is known. */
export const hintOf = (figure) => ({ ...figure, ...figure.hint });

export function plusFigure(a, b) {
    const most = Math.max(a, b), few = Math.min(a, b), gap = toTen(most);
    if (!few) return null;
    if (most + few <= FIELD) return field(most + few, most, { more: few });
    if (few <= FEW) return line(most, ones(few), 'end');
    if (few < 10) return line(most, gap && gap < few ? [gap, few - gap] : [few], 'end');
    return line(most, places(few), 'end');
}

export function minusFigure(a, b) {
    const left = a - b, over = a % 10;
    if (!b || !left) return null;
    if (a <= FIELD) return b > FEW && left <= FEW ? field(a, b, { more: left }) : field(a, a, { off: b });
    if (b <= FEW) return line(a, ones(b, -1), 'end');
    if (left <= FEW) return line(b, ones(left), 'way');
    if (b < 10) return line(a, over && over < b ? [-over, over - b] : [-b], 'end');
    return line(a, places(b).map((part) => -part), 'end');
}

/** there + ? = to */
export function pairFigure(there, to) {
    const missing = to - there, round = to > 100 ? 100 : 10, gap = (round - (there % round)) % round;
    if (to <= FIELD) return field(to, there, { more: missing });
    return line(there, !gap || gap === missing ? [missing] : [gap, missing - gap], 'way');
}

/** a and b in one go, for a sum in words: dots as long as they are seen at a glance, else one jump. */
export const togetherFigure = (a, b) => (a + b <= FIELD ? plusFigure(a, b) : signsFigure(a, b, true));
export const takenFigure = (a, b) => (a <= FIELD ? minusFigure(a, b) : signsFigure(a, b, false));
/** The same step again and again: 7, 10, 13 ... */
export const seriesFigure = (from, step, many) => line(from, ones(many, step), 'end');
/** From one time to another, first to the full hour: minutes of the day. */
export function spanFigure(start, end) {
    const gap = (60 - (start % 60)) % 60, length = end - start;
    return line(start, gap && gap < length ? [gap, length - gap] : [length], 'way', { clock: true });
}
export const hoursFigure = (start, hours, asked) => line(start, ones(hours), asked);

const GROUPS = { 1: [1], 2: [1, 1], 3: [2, 1], 4: [2, 2], 5: [5, 5], 6: [5, 1], 7: [5, 2], 8: [5, 3], 9: [9, 1], 10: [10] };
export function timesFigure(a, b) {
    const [by, of] = EASY.indexOf(a) <= EASY.indexOf(b) ? [a, b] : [b, a], groups = GROUPS[by], off = by === 9, half = by === 5;
    if (!groups || of > 10) return null;
    const says = groups.map((rows, index) => (off ? (index ? `${MINUS} ${of}` : `10 · ${of} = ${10 * of}`) : half && index ? `auch ${rows * of}` : rows === 1 ? `${index ? '+ ' : ''}${of}` : `${rows} · ${of} = ${rows * of}`));
    const open = by === 10 || half ? { says: [`${by} · ${of} = ?`, ...(half ? ['auch ?'] : [])] } : {}; // the others are steps on the way
    return { kind: 'rows', of, groups, says, ...(off && { off }), ...(half && { half }), hint: open };
}

/** Twice the same: two rows, as long as they are seen at a glance. */
export const twiceFigure = (one) => (one > 10 ? null : { kind: 'rows', of: one, groups: [1, 1], says: [`${one}`, `+ ${one}`], hint: { says: ['', ''] } });

/** rows · of, in one go */
export const rowsFigure = (rows, of) => (of > 10 || rows > 10 ? null : { kind: 'rows', of, groups: [rows], says: [`${rows} · ${of} = ${rows * of}`], hint: { says: [`${rows} · ${of} = ?`] } });
/** all in so many equal rows: one for everybody who gets something, or for every thing that is paid */
export function sharedFigure(all, rows) {
    const of = all / rows;
    return of > 10 || rows > 10 ? null : { kind: 'rows', of, groups: [rows], says: [`${all} : ${rows} = ${of}`], hint: { says: [`${all} : ${rows} = ?`] } };
}
/** One after the other: 1 + 2 + 5 */
export const paidFigure = ([first, ...others]) => line(first, others, 'end');
/** 70 · 5 with the noughts left out: every dot is a ten, or a hundred. */
export const roundFigure = (rows, of, name) => ({ kind: 'rows', of, groups: [rows], says: [`${rows * of} ${name}`], hint: { says: [`? ${name}`] } });
/** 64: a row for every ten. asked: 0 the tens, 1 the ones, null the number itself */
export function tensFigure(tens, ones, asked = null) {
    const says = [`${tens} Zehner`, `${ones} Einer`];
    return { kind: 'rows', of: 10, groups: [tens], rest: ones, says, hint: { says: asked === null ? says : ['Zehner', 'Einer'].map((name, n) => (n === asked ? `? ${name}` : name)) } };
}
/** all : by */
export function divideFigure(all, by) {
    const rows = all / by;
    return by > 10 || rows > 10 ? null : { kind: 'rows', of: by, groups: [rows], says: [`${rows}\u2011mal ${by}`], hint: { says: [`?\u2011mal ${by}`] } };
}
export function restFigure(all, by) {
    const rows = Math.floor(all / by), rest = all % by;
    return by > 10 || rows > 9 || !rows ? null : { kind: 'rows', of: by, groups: [rows], rest, says: [`${rows} · ${by} = ${rows * by}`, `Rest ${rest}`], hint: { says: [`? · ${by} = ${rows * by}`, 'Rest ?'] } };
}

/** One jump from the first number, across zero, too. */
export function signsFigure(a, b, adding) {
    const jump = adding ? b : -b, to = a + jump;
    return jump ? line(a, [jump], 'end', { zero: Math.min(a, to) < 0 && Math.max(a, to) > 0 }) : null;
}

/** The numbers a line stops at, the first one included. */
export const stopsOf = ({ from, jumps }) => jumps.reduce((stops, jump) => [...stops, stops.at(-1) + jump], [from]);
export const jumpName = (jump) => (jump > 0 ? `+${whole(jump)}` : whole(jump));
