// Draws tally lists, bar charts, rows of shapes and what stands at a mirror (maths-patterns.js says what), as SVG text. Pure. Each returns [wide, high, inside] like the others in seen-drawing.js.
// `solved`: how it is seen with the answer, when it is explained: the next shape, the picture in the mirror, the lines to fold at.
import { EDGE, at, path, text } from './ink.js';

const NAMES = 62, ROW = 25, HIGH = 17; // px: room for the words before the strokes, from row to row, how high a stroke is
const named = (rows) => rows.map(([name], n) => text(0, EDGE + n * ROW + 14, name, 'side')).join('');

/** Four strokes and one across them, then the next bundle. */
export function drawTally({ rows }) {
    const lines = rows.map(([, many], n) => {
        const top = EDGE + n * ROW, left = (one) => NAMES + 6 + Math.floor(one / 5) * 38 + (one % 5) * 7;
        return path(Array.from({ length: many }, (_, one) => (one % 5 === 4 ? `M${left(one - 4) - 5} ${top + HIGH - 3}L${left(one - 1) + 5} ${top + 3}` : `M${left(one)} ${top}v${HIGH}`)).join(''), 'tally');
    });
    return [NAMES + 6 + Math.ceil(Math.max(...rows.map(([, many]) => many)) / 5) * 38, EDGE + rows.length * ROW, named(rows) + lines.join('')];
}

const UNIT = 16, TEN = 10;
export function drawBars({ rows, step }) {
    const end = EDGE + rows.length * ROW, grid = Array.from({ length: TEN + 1 }, (_, n) => `M${NAMES + n * UNIT} ${EDGE}V${end + (n % 5 ? 3 : 7)}`).join('');
    const bars = rows.map(([, many], n) => path(`M${NAMES} ${EDGE + n * ROW + 2}h${at((many / step) * UNIT)}v${HIGH}H${NAMES}Z`, 'bar')).join('');
    return [NAMES + TEN * UNIT + 16, end + 22, path(grid, 'mark') + bars + path(`M${NAMES} ${EDGE}V${end}H${NAMES + TEN * UNIT}`) + named(rows) + [0, 5, TEN].map((n) => text(NAMES + n * UNIT, end + 20, n * step)).join('')];
}

const PITCH = 25, R = 9;
const PIECES = {
    circle: (x, y) => `<circle class="round" cx="${x}" cy="${y}" r="${R}"/>`,
    triangle: (x, y) => path(`M${x} ${y - R}L${x + R + 1} ${y + R}H${x - R - 1}Z`, 'three'),
    square: (x, y) => path(`M${x - R} ${y - R}h${2 * R}v${2 * R}h${-2 * R}Z`, 'four'),
};
export function drawRow({ shapes, next, solved }) {
    const place = (n) => EDGE + R + 2 + n * PITCH, y = R + EDGE + 2;
    return [place(shapes.length) + R + EDGE, 2 * y, shapes.map((name, n) => PIECES[name](place(n), y)).join('') + (solved ? `<g class="solved">${PIECES[next](place(shapes.length), y)}</g>` : text(place(shapes.length), y + 7, '?', 'next'))];
}

const BOX = 19;
export function drawHalf({ wide, solved }) {
    const middle = EDGE + 3 * BOX, end = EDGE + 12 + wide.length * BOX, box = (row, n) => `M${middle + n * BOX} ${EDGE + 6 + row * BOX}h${BOX}v${BOX}h${-BOX}Z`;
    const squares = (at, name) => wide.flatMap((many, row) => Array.from({ length: many }, (_, n) => path(box(row, at(n)), name))).join('');
    return [2 * middle, end + EDGE, path(wide.map((_, row) => [0, 1, 2].map((n) => box(row, n)).join('')).join(''), 'mark') + squares((n) => -1 - n, 'four') + (solved ? squares((n) => n, 'four solved') : '') + path(`M${middle} ${EDGE}V${end}`, 'mirror')];
}

const WIDE = 120, TALL = 100;
const round = (corners, far, near = far) => Array.from({ length: near === far ? corners : 2 * corners }, (_, n, turn = (n * 2 * Math.PI) / (near === far ? corners : 2 * corners)) => { const r = n % 2 ? near : far; return [WIDE / 2 + r * Math.sin(turn), TALL / 2 - r * Math.cos(turn)]; });
const outline = (points) => `M${points.map((point) => point.map(at).join(' ')).join('L')}Z`;
const FORMS = {
    square: 'M24 14h72v72h-72Z', rectangle: 'M12 26h96v48h-96Z', triangle: outline(round(3, 50).map(([x, y]) => [x, y + 10])), hexagon: outline(round(6, 46)), star: outline(round(5, 48, 20)),
    arrow: 'M12 38h54v-22l42 34l-42 34v-22h-54Z', heart: 'M60 92C10 58 8 12 36 10C50 9 58 20 60 30C62 20 70 9 84 10C112 12 110 58 60 92Z',
};
const MIDDLE = { triangle: TALL / 2 + 10 };
export function drawFold({ name, turns, solved }) {
    const lines = turns.map((turn, _, all, angle = (turn * Math.PI) / 180, long = Math.min(58, (TALL / 2) / Math.abs(Math.cos(angle)) || 58), [x, y] = [long * Math.sin(angle), long * Math.cos(angle)], middle = MIDDLE[name] ?? TALL / 2) => `M${at(WIDE / 2 - x)} ${at(middle + y)}L${at(WIDE / 2 + x)} ${at(middle - y)}`).join('');
    return [WIDE, TALL, path(FORMS[name], 'shape') + (solved ? path(lines, 'fold') : '')];
}
