// "Zahlennester": how a board looks, as strings. The nests are drawn as one picture under the cells: every nest a hollow of moss in
// a rim of twigs. And how numbers are written on eggs and nests.
import { bracketed, whole } from '../../tasks/notation.js';

const CELL = 100, EDGE = 7, ROUND = 26; // units of the picture
const MOSS = ['#a9c98a', '#e4c98f', '#9cc7c4', '#dba98f', '#c3b3dd', '#d8d58c'];
const QUARTERS = ['', '¼', '½', '¾'];
const SIGN = { plus: '+', minus: '−', times: '·', divide: ':' };

/** A number of the board as it stands on an egg or a nest; on a board of fractions the numbers are quarters. */
export const written = (value, fractions) => (fractions ? `${value >= 4 || value === 0 ? Math.floor(value / 4) : ''}${QUARTERS[value % 4]}` : whole(value));

/** The sum of a nest that is full: '3 + 1 = 4', '6 · 7 = 42'; the larger number first where one is taken from or divided by the other. */
export function summed(kind, values, result, fractions) {
    const ordered = kind === 'minus' || kind === 'divide' ? values.toSorted((a, b) => b - a) : values;
    const text = ordered.map((value, at) => (at && !fractions ? bracketed(value) : written(value, fractions))).join(` ${SIGN[kind]} `);
    return Number.isInteger(result) ? `${text} = ${written(result, fractions)}` : `${text} geht nicht auf`;
}

/** What a nest carries: its number, and the sign where the board has more than adding. -> { sign, number } */
export const labelOf = ({ kind, target }, { nests, fractions }) => ({ sign: nests.every((nest) => nest.kind === 'plus' || nest.kind === 'open') ? '' : SIGN[kind], number: written(target, fractions) });

/** All nests of a board as SVG, one <g data-nest> each. */
export function nestsSvg({ size, nests }, tints) {
    const piece = (x, y, wide, high) => `M${x + ROUND} ${y} h${wide - 2 * ROUND} q${ROUND} 0 ${ROUND} ${ROUND} v${high - 2 * ROUND} q0 ${ROUND} ${-ROUND} ${ROUND} h${2 * ROUND - wide} q${-ROUND} 0 ${-ROUND} ${-ROUND} v${2 * ROUND - high} q0 ${-ROUND} ${ROUND} ${-ROUND} Z`;
    const inner = CELL - 2 * EDGE;
    const shape = (cells) => cells.map((cell) => {
        const x = (cell % size) * CELL + EDGE, y = Math.floor(cell / size) * CELL + EDGE;
        // a cell that goes on to the right or downwards is one long piece with the next one
        return piece(x, y, inner, inner) + (cell % size < size - 1 && cells.includes(cell + 1) ? piece(x, y, inner + CELL, inner) : '') + (cells.includes(cell + size) ? piece(x, y, inner, inner + CELL) : '');
    }).join(' ');
    return `<svg viewBox="0 0 ${size * CELL} ${size * CELL}" aria-hidden="true">${nests.map(({ cells }, index) => {
        const d = shape(cells);
        return `<g data-nest="${index}"><path class="rim" d="${d}"/><path class="twigs" d="${d}"/><path class="moss" d="${d}" fill="${MOSS[tints[index]]}"/></g>`;
    }).join('')}</svg>`;
}
