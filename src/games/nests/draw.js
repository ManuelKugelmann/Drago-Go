// "Zahlennester": how a board looks, as strings. The nests are one picture under the cells: every nest a bed of moss in a rim of twigs, put
// together from painted pieces (scripts/paint-hollows.py) over a drawing. And how numbers are written on eggs and nests.
import { bracketed, whole } from '../../tasks/notation.js';
import { placeOf, roomOf, slantOf } from './lie.js';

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

/** A point of the straight board, in units of the picture, as it lies in the picture. */
const lying = (x, y, size) => placeOf(x / CELL, y / CELL, size).map((at) => Math.round(at * CELL * 10) / 10).join(' ');

const SIDES = [[0, -1], [1, 0], [0, 1], [-1, 0]]; // above, right, below, left
/** Is the place so far to the right of a cell and below it one of the same nest? */
const beside = (cells, size) => (cell, right, down) => { const x = cell % size + right, y = Math.floor(cell / size) + down; return x >= 0 && x < size && y >= 0 && cells.includes(y * size + x); };

/** The line round a nest as an SVG path, side by side of its cells, `edge` inside them. */
export function outlineOf(cells, size, edge = EDGE) {
    const at = beside(cells, size), mid = CELL / 2;
    return cells.flatMap((cell) => SIDES.flatMap(([x, y], i) => {
        const [u, v] = SIDES[(i + 1) % 4], [p, q] = SIDES[(i + 3) % 4];
        // a point as if this side lay above, turned to where it lies
        const point = (a, b) => lying((cell % size) * CELL + mid - (a - mid) * y - (b - mid) * x, Math.floor(cell / size) * CELL + mid + (a - mid) * x - (b - mid) * y, size);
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

/** A piece of a nest with round corners, from one corner of it to the other; where it goes on into the next cell it takes that one's slant. */
function pieceOf(left, top, right, bottom, size) {
    const go = (x, y) => `L${lying(x, y, size)}`, bend = (x, y, u, v) => `Q${lying(x, y, size)} ${lying(u, v, size)}`;
    const between = (from, to) => Array.from({ length: size + 1 }, (_, line) => line * CELL).filter((at) => at > Math.min(from, to) && at < Math.max(from, to)).toSorted((a, b) => (a - b) * Math.sign(to - from));
    const across = (from, to, y) => [...between(from, to), to].map((x) => go(x, y)).join(' '), down = (from, to, x) => [...between(from, to), to].map((y) => go(x, y)).join(' ');
    return `M${lying(left + ROUND, top, size)} ${across(left + ROUND, right - ROUND, top)} ${bend(right, top, right, top + ROUND)} ${down(top + ROUND, bottom - ROUND, right)} ${bend(right, bottom, right - ROUND, bottom)} `
        + `${across(right - ROUND, left + ROUND, bottom)} ${bend(left, bottom, left, bottom - ROUND)} ${down(bottom - ROUND, top + ROUND, left)} ${bend(left, top, left + ROUND, top)} Z`;
}

/** All nests of a board as SVG, one <g data-nest> each. address: from the name of a painted piece to its file; without it the drawing shows alone. */
export function nestsSvg({ size, nests }, tints, address = null) {
    const corner = (cell) => [(cell % size) * CELL, Math.floor(cell / size) * CELL], { wide, high } = roomOf(size);
    const shape = (cells, edge = EDGE) => cells.map((cell) => {
        const [x, y] = corner(cell), piece = (right, down) => pieceOf(x + edge, y + edge, x + (1 + right) * CELL - edge, y + (1 + down) * CELL - edge, size);
        // a cell that goes on to the right or downwards is one long piece with the next one
        return piece(0, 0) + (cell % size < size - 1 && cells.includes(cell + 1) ? piece(1, 0) : '') + (cells.includes(cell + size) ? piece(0, 1) : '');
    }).join(' ');
    const slanted = (cell) => { const { down, aside } = slantOf(cell, size); return `matrix(1 ${down.toFixed(3)} ${aside.toFixed(3)} 1 ${lying(...corner(cell), size)})`; };
    return `<svg viewBox="0 0 ${wide * CELL} ${high * CELL}" aria-hidden="true">${nests.map(({ cells }, index) => {
        const d = shape(cells);
        const hollows = cells.map((cell) => `<ellipse class="hollow" cx="51" cy="63" rx="25" ry="27" transform="${slanted(cell)}"/>`).join('');
        const painted = address ? piecesOf(cells, size).map(({ cell, piece }) => `<image href="${address(piece)}" width="${CELL}" height="${CELL}" transform="${slanted(cell)}"/>`).join('') : '';
        return `<g data-nest="${index}"><path class="rim" d="${d}"/><path class="twigs" d="${d}"/><path class="moss" d="${d}" fill="${MOSS[tints[index]]}"/>${hollows}${painted}<path class="tint" d="${shape(cells, BED)}" fill="${MOSS[tints[index]]}"/><path class="mark" d="${outlineOf(cells, size)}"/></g>`;
    }).join('')}</svg>`;
}
