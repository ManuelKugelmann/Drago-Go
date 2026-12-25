// The caverns' names in the main cavern. The wooden boards and what stands beside an opening are painted into the rock: pieces of the painting with soft edges that lie on its
// relief (public/art/deep/things, made by scripts/hollow-things.py); here is where a piece and a board's words go (pure), and the words' picture.
import { HOLLOW_THINGS } from '../../data/hollowThings.js';
import { placeOf } from '../../kit/net.js';

/** The part of the painting a board covers, shares of the picture: [left, top, right, bottom] */
export function boardBox(id) {
    const { board } = HOLLOW_THINGS[id], [across, down] = [0, 1].map((i) => board.map((corner) => corner[i]));
    return [Math.min(...across), Math.min(...down), Math.max(...across), Math.max(...down)];
}
const long = (id, a, b) => { const { board } = HOLLOW_THINGS[id]; return Math.hypot(board[a][0] - board[b][0], board[a][1] - board[b][1]); };
/** How wide a board is, in its own heights. */
export const boardShape = (id) => (long(id, 0, 1) + long(id, 3, 2)) / (long(id, 0, 3) + long(id, 1, 2));

/** How far away the painting is at a spot (shares of it), between the knots of its net. */
function farAt({ columns, rows, far }, u, v) {
    const x = Math.min(columns - 1e-4, Math.max(0, u * columns)), y = Math.min(rows - 1e-4, Math.max(0, v * rows)), c = Math.floor(x), r = Math.floor(y), at = (i, j) => far[(r + j) * (columns + 1) + c + i];
    const [s, t] = [x - c, y - r];
    return (at(0, 0) * (1 - s) + at(1, 0) * s) * (1 - t) + (at(0, 1) * (1 - s) + at(1, 1) * s) * t;
}

const NEARER = [2, 4]; // units before the rock: the painted piece, and the words on it
const CORNERS = [[0, 0], [0, 1], [1, 0], [1, 0], [0, 1], [1, 1]];
/** Triangles over spots of the painting. spots(i, j) -> [u, v] of the painting, [s, t] of the picture that lies there */
function net(world, relief, across, down, nearer, spots) {
    const positions = [], uvs = [];
    for (let j = 0; j < down; j++) for (let i = 0; i < across; i++) for (const [right, lower] of CORNERS) {
        const [[u, v], picture] = spots(i + right, j + lower);
        positions.push(...placeOf(world, u, v, farAt(relief, u, v) - nearer));
        uvs.push(...picture);
    }
    return { positions: new Float32Array(positions), uvs: new Float32Array(uvs) };
}
/** The painted piece of a cavern on the relief, from knot to knot of it. -> for stage.mesh */
export function pieceMesh(world, relief, id) {
    const [left, top, right, bottom] = HOLLOW_THINGS[id].box, { columns, rows } = relief;
    const [c0, c1] = [Math.floor(left * columns), Math.ceil(right * columns)], [r0, r1] = [Math.floor(top * rows), Math.ceil(bottom * rows)];
    return net(world, relief, c1 - c0, r1 - r0, NEARER[0], (i, j) => { const u = (c0 + i) / columns, v = (r0 + j) / rows; return [[u, v], [(u - left) / (right - left), (v - top) / (bottom - top)]]; });
}
const onBoard = (id, s, t) => [0, 1].map((k) => { const { board: [a, b, c, d] } = HOLLOW_THINGS[id]; return (a[k] * (1 - s) + b[k] * s) * (1 - t) + (d[k] * (1 - s) + c[k] * s) * t; });
const PARTS = 10;
/** The words on its board, as crooked as that. -> for stage.mesh */
export const wordsMesh = (world, relief, id) => net(world, relief, PARTS, 1, NEARER[1], (i, j) => [onBoard(id, i / PARTS, j), [i / PARTS, j]]);
/** A spot of the board in the room. s, t: 0 .. 1 from its upper left corner */
export const spotOn = (world, relief, id, s, t) => { const [u, v] = onBoard(id, s, t); return placeOf(world, u, v, farAt(relief, u, v) - 2 * NEARER[1]); };

// ---------- the words ----------

const HIGH = 64, LETTERS = 0.6, SIDES = 0.4; // px of the board's height, share of it a letter takes, wood that stays free at either end (in heights of the board)
const GAP = 0.5, STAR = 1; // between the word and what it costs, and room for the star, in letters
const INKS = { day: ['#38230f', 'rgba(255,232,190,0.5)'], night: ['#ffe9b0', 'rgba(20,12,16,0.7)'] }; // burnt into the wood, light on its lower edge; at night they gleam a little

function star(ctx, x, y, r) {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) { const a = (i / 5) * Math.PI - Math.PI / 2, far = i % 2 ? r * 0.48 : r; ctx.lineTo(x + Math.cos(a) * far, y + Math.sin(a) * far); }
    ctx.closePath();
    ctx.fillStyle = '#e5b03c';
    ctx.strokeStyle = '#5a3816';
    ctx.lineWidth = r * 0.22;
    ctx.lineJoin = 'round';
    ctx.stroke();
    ctx.fill();
}

/** cost: stars it costs, or 0; shape: boardShape(). -> { picture: canvas as large as the board, star: how far across the star is, 0 .. 1 } */
export function wordsPicture(text, { cost = 0, shape, night = false }) {
    const canvas = Object.assign(document.createElement('canvas'), { width: Math.round(HIGH * shape), height: HIGH }), ctx = canvas.getContext('2d'), [ink, edge] = INKS[night ? 'night' : 'day'];
    const font = (px) => { ctx.font = `700 ${px}px Georgia, 'Noto Serif', 'Droid Serif', serif`; }, wide = (px) => ctx.measureText(text).width + (cost ? ctx.measureText(String(cost)).width + (GAP + STAR) * px : 0);
    let px = HIGH * LETTERS;
    font(px);
    px *= Math.min(1, (canvas.width - 2 * SIDES * HIGH) / wide(px)); // a long name is written a little smaller
    font(px);
    const all = wide(px), x = (canvas.width - all) / 2, y = HIGH / 2 + px * 0.34, word = ctx.measureText(text).width;
    for (const [down, colour] of [[HIGH * 0.03, edge], [0, ink]]) {
        ctx.fillStyle = colour;
        ctx.fillText(text, x, y + down);
        if (cost) ctx.fillText(String(cost), x + word + GAP * px, y + down);
    }
    const at = x + all - 0.42 * px;
    if (cost) star(ctx, at, HIGH / 2, 0.42 * px);
    return { picture: canvas, star: at / canvas.width };
}
