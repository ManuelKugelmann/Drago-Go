// Rules of "Rechen-Trio". Pure: no DOM, chance comes in as `random`.
// A board of SIZE x SIZE number stones. Two neighbours change places; it counts when three stones that touch side
// by side – in a row or around a corner – then make a sum: two of them give the third. Those stones go and new ones
// grow in on the spot. A board never shows a finished sum, and there is always a swap that makes one.
import { TRIO_BY_GRADE } from '../../data/trio.js';

export const SIZE = 6;
export const GOAL = 6; // sums to find on one board
const FEWEST = 3; // swaps at least that make a sum of the board's own kind and range: enough to find one
// Swaps at most that make any sum, of the 60 there are: too few to hit one blindly. A board of few different numbers
// (to 10, to 20) gets more: held to nine it would be nearly all large numbers, and no board to look at.
const MOST = 9, MOST_OF_FEW = 21, FEW = 20;
const LAYINGS = 8; // times stones are laid at most to get there
const TRIED = 14; // numbers tried for one stone at most while steering

const column = (cell) => cell % SIZE, row = (cell) => Math.floor(cell / SIZE);

/** Side by side, not corner to corner. */
export const areNeighbours = (a, b) => Math.abs(column(a) - column(b)) + Math.abs(row(a) - row(b)) === 1;

// Every three cells that touch side by side: 48 in a row or column, 100 around a corner.
function allTriples() {
    const found = [];
    for (let cell = 0; cell < SIZE * SIZE; cell++) {
        const x = column(cell), y = row(cell);
        if (x + 2 < SIZE) found.push([cell, cell + 1, cell + 2]);
        if (y + 2 < SIZE) found.push([cell, cell + SIZE, cell + 2 * SIZE]);
        if (x + 1 < SIZE && y + 1 < SIZE) { // the four corners of this square of four
            const square = [cell, cell + 1, cell + SIZE, cell + SIZE + 1];
            for (const left of square) found.push(square.filter((each) => each !== left));
        }
    }
    return found;
}
export const TRIPLES = allTriples();
const TRIPLES_AT = Array.from({ length: SIZE * SIZE }, (_, cell) => TRIPLES.filter((triple) => triple.includes(cell)));
const EVERY_CELL = Array.from({ length: SIZE * SIZE }, (_, cell) => cell);

/** The boards of a game for this grade (src/data/trio.js). */
export function boardsFor(grade) {
    const number = Math.round(Number(grade)) || 1;
    return [...TRIO_BY_GRADE].reverse().find((each) => each.fromGrade <= number)?.boards ?? TRIO_BY_GRADE[0].boards;
}

const ADDS = { plus: true, minus: true, times: false, divide: false };

/** Every number a stone of this board can show: what is added or multiplied, and what comes out. */
export function numbersOf(board) {
    const all = new Set();
    for (const a of board.first) {
        for (const b of board.second) {
            const c = ADDS[board.kind] ? a + b : a * b;
            if (c <= board.most) { all.add(a); all.add(b); all.add(c); }
        }
    }
    return [...all].sort((a, b) => a - b);
}

// asked many thousand times while a board is laid: no list is made for it
const makes = (adds, x, y, z) => (adds ? x + y === z || x + z === y || y + z === x : x * y === z || x * z === y || y * z === x);

/** Do these three numbers make a sum of this kind? -> { a, b, c } with a <= b and c what comes out, or null. */
export function sumOf(kind, x, y, z) {
    if (!makes(ADDS[kind], x, y, z)) return null;
    const [a, b, c] = [x, y, z].sort((p, q) => p - q);
    return { a, b, c };
}

/** Is the sum one of those the board is about? Others are just as true and count, but no hint shows them. */
export function isOwn(board, { a, b, c }) {
    return c <= board.most && ((board.first.includes(a) && board.second.includes(b)) || (board.first.includes(b) && board.second.includes(a)));
}

const WRITTEN = {
    plus: ({ a, b, c }) => `${a} + ${b} = ${c}`,
    minus: ({ a, b, c }) => `${c} − ${a} = ${b}`,
    times: ({ a, b, c }) => `${a} · ${b} = ${c}`,
    divide: ({ a, b, c }) => `${c} : ${a} = ${b}`,
};
/** The sum as a child writes it. */
export const written = (kind, sum) => WRITTEN[kind](sum);

/** The sums that lie through one of `cells`: [{ cells: [three], a, b, c }]. Stones that are away (null) make none. */
export function sumsAt(values, kind, cells) {
    const found = [];
    for (const cell of cells) {
        for (const triple of TRIPLES_AT[cell]) {
            if (cells.length > 1 && found.some((sum) => sum.cells === triple)) continue; // found through another of the cells
            const x = values[triple[0]], y = values[triple[1]], z = values[triple[2]];
            if (x == null || y == null || z == null) continue;
            const sum = sumOf(kind, x, y, z);
            if (sum) found.push({ cells: triple, ...sum });
        }
    }
    return found;
}

/** No finished sum lies on the board. */
export const isCalm = (values, kind) => sumsAt(values, kind, EVERY_CELL).length === 0;

/** Every swap of two neighbours that makes a sum: [{ from, to, sums }]. */
export function movesOf(values, kind) {
    const moves = [];
    for (let from = 0; from < values.length; from++) {
        for (const to of [from + 1, from + SIZE]) {
            if (to >= values.length || !areNeighbours(from, to) || values[from] === values[to] || values[from] == null || values[to] == null) continue;
            [values[from], values[to]] = [values[to], values[from]];
            const sums = sumsAt(values, kind, [from, to]);
            [values[from], values[to]] = [values[to], values[from]];
            if (sums.length) moves.push({ from, to, sums });
        }
    }
    return moves;
}

const ownMoves = (moves, board) => moves.filter((move) => move.sums.some((sum) => isOwn(board, sum)));

/** A swap worth a hint: one that makes a sum of the board's own, any other if there is none, null without a swap. */
export function hintFor(values, board, random) {
    const moves = movesOf(values, board.kind), own = ownMoves(moves, board), from = own.length ? own : moves;
    return from.length ? from[Math.floor(random() * from.length)] : null;
}

// One of the numbers that makes no sum where it lands; numbers the board shows seldom are drawn more often, so a
// board is many different numbers and a sum has to be looked for.
function draw(values, cell, board, numbers, random) {
    const shown = new Map();
    for (const value of values) if (value != null) shown.set(value, (shown.get(value) ?? 0) + 1);
    const fits = [], shares = [];
    let all = 0;
    for (const number of numbers) {
        values[cell] = number;
        if (sumsAt(values, board.kind, [cell]).length) continue;
        fits.push(number);
        all += 1 / (1 + (shown.get(number) ?? 0)) ** 2;
        shares.push(all);
    }
    values[cell] = null;
    if (!fits.length) return null;
    const at = random() * all;
    return fits[shares.findIndex((share) => at < share)] ?? fits.at(-1);
}

// Lays numbers into `cells` in a chance order. -> false when one of them found no number.
function lay(values, cells, board, numbers, random) {
    const order = [...cells];
    for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
    for (const cell of order) {
        const number = draw(values, cell, board, numbers, random);
        if (number == null) return false;
        values[cell] = number;
    }
    return true;
}

// How far the board is from what it should be: 0 when enough swaps make a sum of its own and not too many make any.
function off(values, board, most) {
    const moves = movesOf(values, board.kind), own = ownMoves(moves, board).length;
    return (own < FEWEST ? 2 * (FEWEST - own) : 0) + Math.max(0, moves.length - most);
}

// Up to `count` of the numbers, by chance.
function some(numbers, count, random) {
    if (numbers.length <= count) return numbers;
    const start = Math.floor(random() * numbers.length), stride = 1 + Math.floor(random() * (numbers.length - 1));
    const picked = new Set();
    for (let n = 0; picked.size < count && n < numbers.length; n++) picked.add(numbers[(start + n * stride) % numbers.length]);
    return [...picked];
}

// Changes one stone of `cells` after the other for a number that brings the board nearer to that, until it is there
// or a round over all of them helped no more. -> how far off it stays
function steer(values, cells, board, numbers, random) {
    const most = numbers.length <= FEW ? MOST_OF_FEW : MOST;
    let now = off(values, board, most), idle = 0;
    for (let step = 0; now > 0 && idle < cells.length; step++) {
        const cell = cells[step % cells.length], kept = values[cell];
        let best = [kept], least = now;
        for (const number of some(numbers, TRIED, random)) {
            if (number === kept) continue;
            values[cell] = number;
            if (sumsAt(values, board.kind, [cell]).length) continue;
            const next = off(values, board, most);
            if (next < least) { least = next; best = [number]; } else if (next === least && least < now) best.push(number);
        }
        values[cell] = best[Math.floor(random() * best.length)];
        idle = least < now ? 0 : idle + 1;
        now = least;
    }
    return now;
}

// Lays `cells` up to LAYINGS times and steers each laying; the first that fits, else the nearest one with a swap.
function settled(values, cells, board, random) {
    const numbers = numbersOf(board);
    let kept = null, keptOff = Infinity;
    for (let n = 0; n < LAYINGS; n++) {
        const next = [...values];
        for (const cell of cells) next[cell] = null;
        if (!lay(next, cells, board, numbers, random)) continue;
        const far = steer(next, cells, board, numbers, random);
        if (far === 0) return next;
        if (far < keptOff && movesOf(next, board.kind).length) { kept = next; keptOff = far; }
    }
    return kept;
}

/** A fresh board: SIZE * SIZE numbers, no finished sum, a few swaps that make one. */
export function newBoard(board, random) {
    for (;;) { // a board without any swap would be laid again; the test shows that it does not come to that
        const values = settled(Array(SIZE * SIZE).fill(null), EVERY_CELL, board, random);
        if (values) return values;
    }
}

/** New numbers grow into `gone`. -> the values, or null when no laying left a swap (then the whole board is new). */
export const grown = (values, gone, board, random) => settled(values, gone, board, random);

/**
 * Two stones change places. -> null when they are no neighbours or show the same number,
 * otherwise { values (after the swap), sums } – no sums: the two go back.
 */
export function swap(values, kind, from, to) {
    if (!areNeighbours(from, to) || values[from] === values[to]) return null;
    const next = [...values];
    [next[from], next[to]] = [next[to], next[from]];
    return { values: next, sums: sumsAt(next, kind, [from, to]) };
}

/** The cells of all `sums`, each once, in order. */
export const cellsOf = (sums) => [...new Set(sums.flatMap((sum) => sum.cells))].sort((a, b) => a - b);
