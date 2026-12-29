// Draws squares laid out, buildings of cubes, nets of the cube and shapes on the grid (maths-space.js says what), as SVG text. Pure. Each returns [wide, high, inside] like the others in
// seen-drawing.js; `solved`: how it is seen with the answer.
import { EDGE, at, path, text } from './ink.js';

const box = (x, y, wide, high = wide) => `M${at(x)} ${at(y)}h${wide}v${high}h${-wide}Z`;

const LAID = 22, GAP = 2.5; // px: a square; a match keeps so far from the corner
export function drawSquares({ rows, around, solved }) {
    const wide = Math.max(...rows.map(([from, many]) => from + many)), edge = EDGE + 3, there = new Set(rows.flatMap(([from, many], y) => Array.from({ length: many }, (_, n) => `${from + n} ${y}`))), cells = [...there].map((one) => one.split(' ').map(Number));
    const match = (x, y, long, high) => `M${at(edge + x * LAID + (long ? GAP : 0))} ${at(edge + y * LAID + (high ? GAP : 0))}${long ? `h${LAID - 2 * GAP}` : `v${LAID - 2 * GAP}`}`;
    const open = (x, y) => !there.has(`${x} ${y}`), matches = cells.flatMap(([x, y]) => [open(x, y - 1) && match(x, y, 1, 0), open(x, y + 1) && match(x, y + 1, 1, 0), open(x - 1, y) && match(x, y, 0, 1), open(x + 1, y) && match(x + 1, y, 0, 1)]).filter(Boolean);
    const squares = path(cells.map(([x, y]) => box(edge + x * LAID, edge + y * LAID, LAID)).join(''), around ? 'mark' : 'four');
    const numbers = solved && !around ? rows.map(([, many], y) => text(edge + wide * LAID + 14, edge + y * LAID + 16, many)).join('') : '';
    return [wide * LAID + 2 * edge + (around ? 0 : 24), rows.length * LAID + 2 * edge, squares + (around ? path(matches.join(''), 'match') : '') + numbers];
}

const CUBE = 26, DEEP = 10; // px: a cube from the front, and how far the next one behind it is moved to the right and up
export function drawBuilding({ towers, ask, solved }) {
    const wide = towers[0].length, most = Math.max(...towers.flat()), ground = EDGE + most * CUBE + towers.length * DEEP, seen = { above: solved && ask === 'above', front: solved && ask === 'front', all: solved && ask === 'all' };
    const cube = (x, z, y, high) => {
        const [left, top] = [EDGE + x * CUBE + z * DEEP, ground - (y + 1) * CUBE - z * DEEP], light = seen.all && !z ? ' found' : '';
        return path(`M${left + CUBE} ${top}l${DEEP} ${-DEEP}v${CUBE}l${-DEEP} ${DEEP}Z`, `flank${light}`) + (y === high - 1 ? path(`M${left} ${top}l${DEEP} ${-DEEP}h${CUBE}l${-DEEP} ${DEEP}Z`, `lid${seen.above ? ' found' : ''}`) : '') + path(box(left, top, CUBE), `face${seen.front ? ' found' : light}`);
    };
    const inside = towers.map((row, z) => row.map((high, x) => Array.from({ length: high }, (_, y) => cube(x, z, y, high)).join('')).join('')).reverse().join('');
    return [wide * CUBE + towers.length * DEEP + 2 * EDGE, ground + EDGE, inside];
}

const FIELD = 24;
export function drawNet({ cells, blue, right, twice, solved }) {
    const [wide, high] = [0, 1].map((n) => Math.max(...cells.map((cell) => cell[n] + (cell[n + 2] ?? 1)))), name = (n) => (n === blue ? 'four' : solved && n === right ? 'four solved' : solved && twice?.includes(n) ? 'round' : 'shape');
    const letters = blue === null ? '' : cells.map(([x, y], n) => (n === blue ? '' : text(EDGE + (x + 0.5) * FIELD, EDGE + (y + 0.5) * FIELD + 5, 'ABCDE'[n > blue ? n - 1 : n]))).join('');
    return [wide * FIELD + 2 * EDGE, high * FIELD + 2 * EDGE, cells.map(([x, y, w = 1, h = 1], n) => path(box(EDGE + x * FIELD, EDGE + y * FIELD, w * FIELD, h * FIELD), name(n))).join('') + letters];
}

const GRID = 16, ACROSS = 8, DOWN = 6;
export function drawEnlarged({ wide, high, cut: [u, v], side }) {
    const place = (x, y) => [EDGE + (1 + x) * GRID, EDGE + (DOWN - 1 - y) * GRID], line = (points) => points.map(([x, y]) => place(x, y).join(' ')).join('L');
    const grid = Array.from({ length: ACROSS + 1 }, (_, n) => `M${EDGE + n * GRID} ${EDGE}v${DOWN * GRID}`).join('') + Array.from({ length: DOWN + 1 }, (_, n) => `M${EDGE} ${EDGE + n * GRID}h${ACROSS * GRID}`).join('');
    return [ACROSS * GRID + 2 * EDGE, DOWN * GRID + 2 * EDGE, path(grid, 'mark') + path(`M${line([[0, 0], [wide, 0], [wide, high - v], [wide - u, high - v], [wide - u, high], [0, high]])}Z`, 'shape') + path(`M${line(side === 'wide' ? [[0, 0], [wide, 0]] : [[0, 0], [0, high]])}`, 'mirror')];
}
