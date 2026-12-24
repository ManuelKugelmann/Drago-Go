// "Zahlennester": how a board looks, as strings. The nests are one picture under the cells: every nest a bed of moss in a rim of twigs, put
// together from painted pieces (scripts/paint-hollows.py) over a drawing. And how numbers are written on eggs and nests.
import { bracketed, whole } from '../../tasks/notation.js';

const CELL = 100, EDGE = 7, BED = 11, ROUND = 26; // units of the picture: a cell, how far inside it the rim runs, and the moss of the painted pieces
const MOSS = ['#93a86a', '#c9a45c', '#6f9fa3', '#bd8160', '#8f86b0', '#b9b060'];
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

const SIDES = [[0, -1], [1, 0], [0, 1], [-1, 0]]; // above, right, below, left
/** Is the place so far to the right of a cell and below it one of the same nest? */
const beside = (cells, size) => (cell, right, down) => { const x = cell % size + right, y = Math.floor(cell / size) + down; return x >= 0 && x < size && y >= 0 && cells.includes(y * size + x); };

/** The line round a nest as an SVG path, side by side of its cells, `edge` inside them. */
export function outlineOf(cells, size, edge = EDGE) {
    const at = beside(cells, size), mid = CELL / 2;
    return cells.flatMap((cell) => SIDES.flatMap(([x, y], i) => {
        const [u, v] = SIDES[(i + 1) % 4], [p, q] = SIDES[(i + 3) % 4];
        // a point as if this side lay above, turned to where it lies
        const point = (a, b) => `${(cell % size) * CELL + mid - (a - mid) * y - (b - mid) * x} ${Math.floor(cell / size) * CELL + mid + (a - mid) * x - (b - mid) * y}`;
        const far = CELL - edge;
        if (at(cell, x, y)) return at(cell, u, v) && !at(cell, x + u, y + v) ? [`M${point(far, 0)} Q${point(far, edge)} ${point(CELL, edge)}`] : [];
        const from = at(cell, p, q) ? 0 : edge + ROUND;
        return [`M${point(from, edge)} L${at(cell, u, v) ? point(CELL, edge) : `${point(far - ROUND, edge)} Q${point(far, edge)} ${point(far, edge + ROUND)}`}`];
    })).join(' ');
}

/** The painted pieces a nest is made of: [{ cell, piece }], piece as numbered in scripts/paint-hollows.py, first the squares, then the corners on top. */
export function piecesOf(cells, size) {
    const at = beside(cells, size);
    const squares = cells.map((cell) => ({ cell, piece: `nest-${SIDES.reduce((sum, [x, y], i) => sum + (at(cell, x, y) ? 2 ** i : 0), 0)}` }));
    const corners = cells.flatMap((cell) => SIDES.flatMap(([x, y], i) => {
        const [u, v] = SIDES[(i + 1) % 4];
        return at(cell, x, y) && at(cell, u, v) && !at(cell, x + u, y + v) ? [{ cell, piece: `nest-in-${2 ** i}` }] : [];
    }));
    return [...squares, ...corners];
}

/** All nests of a board as SVG, one <g data-nest> each. address: from the name of a painted piece to its file; without it the drawing shows alone. */
export function nestsSvg({ size, nests }, tints, address = null) {
    const corner = (cell) => [(cell % size) * CELL, Math.floor(cell / size) * CELL];
    const piece = (x, y, wide, high) => `M${x + ROUND} ${y} h${wide - 2 * ROUND} q${ROUND} 0 ${ROUND} ${ROUND} v${high - 2 * ROUND} q0 ${ROUND} ${-ROUND} ${ROUND} h${2 * ROUND - wide} q${-ROUND} 0 ${-ROUND} ${-ROUND} v${2 * ROUND - high} q0 ${-ROUND} ${ROUND} ${-ROUND} Z`;
    const shape = (cells, edge = EDGE) => cells.map((cell) => {
        const x = (cell % size) * CELL + edge, y = Math.floor(cell / size) * CELL + edge, inner = CELL - 2 * edge;
        // a cell that goes on to the right or downwards is one long piece with the next one
        return piece(x, y, inner, inner) + (cell % size < size - 1 && cells.includes(cell + 1) ? piece(x, y, inner + CELL, inner) : '') + (cells.includes(cell + size) ? piece(x, y, inner, inner + CELL) : '');
    }).join(' ');
    return `<svg viewBox="0 0 ${size * CELL} ${size * CELL}" aria-hidden="true">${nests.map(({ cells }, index) => {
        const d = shape(cells);
        const hollows = cells.map(corner).map(([x, y]) => `<ellipse class="hollow" cx="${x + 51}" cy="${y + 63}" rx="25" ry="27"/>`).join('');
        const painted = address ? piecesOf(cells, size).map(({ cell, piece }) => { const [x, y] = corner(cell); return `<image href="${address(piece)}" x="${x}" y="${y}" width="${CELL}" height="${CELL}"/>`; }).join('') : '';
        return `<g data-nest="${index}"><path class="rim" d="${d}"/><path class="twigs" d="${d}"/><path class="moss" d="${d}" fill="${MOSS[tints[index]]}"/>${hollows}${painted}<path class="tint" d="${shape(cells, BED)}" fill="${MOSS[tints[index]]}"/><path class="mark" d="${outlineOf(cells, size)}"/></g>`;
    }).join('')}</svg>`;
}
