// Rules of "Rechen-Trio". Pure: no DOM, chance comes in as `random`.
// SIZE rows of SIZE number stones, every second row half a stone further to the right, as in a wall: a stone touches
// up to six others. Two neighbours change places; it counts when any three stones that hang together then make a sum:
// two of them give the third. Those stones go and new ones grow in on the spot. A board never shows a finished sum,
// and there is always a swap that makes one.
import { TRIO_BY_GRADE } from '../../data/trio.js';
import { bracketed, decimal, whole } from '../../tasks/notation.js';

export const SIZE = 6;
export const GOAL = 6; // sums to find on one board
const FEWEST = 3; // swaps at least that make a sum of the board's own kind and range: enough to find one
// Swaps at most that make any sum, of the 85 there are: too few to hit one blindly. A board of few different numbers
// (to 10, to 20) gets more: held to nine it would be nearly all large numbers, and no board to look at.
const MOST = 9, MOST_OF_FEW = 21, FEW = 20;
const LAYINGS = 8; // times stones are laid at most to get there
const TRIED = 14; // numbers tried for one stone at most while steering

const column = (cell) => cell % SIZE, row = (cell) => Math.floor(cell / SIZE);

/** Where a stone lies, in stones from the first one: { x, y }. */
export const placeOf = (cell) => ({ x: column(cell) + (row(cell) % 2) / 2, y: row(cell) });

/** Do two stones touch: side by side, or one above the other, half a stone further left or right? */
export function areNeighbours(a, b) {
    const p = placeOf(a), q = placeOf(b), down = Math.abs(p.y - q.y);
    return down < 2 && Math.abs(p.x - q.x) === (down ? 0.5 : 1);
}

const EVERY_CELL = Array.from({ length: SIZE * SIZE }, (_, cell) => cell);
const AROUND = EVERY_CELL.map((cell) => EVERY_CELL.filter((other) => areNeighbours(cell, other)));

// Every three cells that hang together, each three once: one in the middle touches the two others. Three that all
// touch each other are found from each of them.
function allTriples() {
    const found = new Map();
    for (const middle of EVERY_CELL) {
        for (const a of AROUND[middle]) {
            for (const b of AROUND[middle]) {
                if (a >= b) continue;
                const three = [a, middle, b].sort((p, q) => p - q);
                found.set(three.join(), three);
            }
        }
    }
    return [...found.values()];
}
export const TRIPLES = allTriples();
const TRIPLES_AT = EVERY_CELL.map((cell) => TRIPLES.filter((triple) => triple.includes(cell)));

/** The neighbour that lies the way a finger pushes a stone (dx to the right, dy down); null where the wall ends. */
export function towards(cell, dx, dy) {
    const from = placeOf(cell), long = Math.hypot(dx, dy);
    const matches = AROUND[cell].map((to) => {
        const p = placeOf(to), x = p.x - from.x, y = p.y - from.y;
        return { to, match: (x * dx + y * dy) / (Math.hypot(x, y) * long) };
    });
    const best = matches.reduce((a, b) => (b.match > a.match ? b : a));
    return best.match > 0.7 ? best.to : null;
}

/** The boards of a game for this grade (src/data/trio.js). closed: topics the class has not had yet (src/storage/learned.js). */
export function boardsFor(grade, closed = []) {
    const number = Math.round(Number(grade)) || 1, { boards, without = {} } = TRIO_BY_GRADE.findLast((each) => each.fromGrade <= number) ?? TRIO_BY_GRADE[0];
    return without[Object.keys(without).find((topic) => closed.includes(topic))] ?? boards;
}

const ADDS = { plus: true, minus: true, times: false, divide: false };

/** Every number a stone of this board can show: what is added or multiplied, and what comes out. */
export function numbersOf(board) {
    const all = new Set();
    for (const a of board.first) {
        for (const b of board.second) {
            const c = ADDS[board.kind] ? a + b : a * b;
            if (c && c <= board.most) { all.add(a); all.add(b); all.add(c); }
        }
    }
    return [...all].sort((a, b) => a - b);
}

// asked many thousand times while a board is laid: no list is made for it
const makes = (adds, x, y, z) => (adds ? x + y === z || x + z === y || y + z === x : x * y === z || x * z === y || y * z === x);

/** Do these three numbers make a sum of this kind? -> { a, b, c } with a <= b and c what comes out, or null. */
export function sumOf(kind, x, y, z) {
    const adds = ADDS[kind], [one, other, c] = [[x, y, z], [x, z, y], [y, z, x]].find(([p, q, out]) => (adds ? p + q : p * q) === out) ?? [];
    return c == null ? null : { a: Math.min(one, other), b: Math.max(one, other), c };
}

/** Is the sum one of those the board is about? Others are just as true and count, but no hint shows them. */
export function isOwn(board, { a, b, c }) {
    return c <= board.most && ((board.first.includes(a) && board.second.includes(b)) || (board.first.includes(b) && board.second.includes(a)));
}

const RAISED = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const raised = (number) => (number < 0 ? '⁻' : '') + [...String(Math.abs(number))].map((digit) => RAISED[digit]).join('');
// stone: how a number stands there. reads: what is done with such stones when the numbers behind them are added or multiplied.
const WRITES = {
    power: { stone: (value) => `2${raised(value)}`, reads: { plus: 'times', minus: 'divide' } },
    root: { stone: (value) => `√${value}`, reads: {} },
    log: { stone: (value) => `ln\u00a0${value}`, reads: { times: 'plus', divide: 'minus' } },
};
/** What the child does on this board: 'plus', 'minus', 'times' or 'divide'. */
export const readAs = ({ kind, writes }) => WRITES[writes]?.reads[kind] ?? kind;

/** A number as it stands on a stone of this board. */
export const onStone = ({ tenths, writes }, value) => (writes ? WRITES[writes].stone(value) : tenths ? decimal(value * 10) : whole(value));

const SIGNS = { plus: '+', minus: '−', times: '·', divide: ':' };
const LIKE = { a: 3, b: 4 };
/** The sum as a child writes it; without one the example that says what counts on this board. */
export function written(board, sum = board.like ?? { ...LIKE, c: ADDS[board.kind] ? LIKE.a + LIKE.b : LIKE.a * LIKE.b }) {
    const { a, b, c } = sum, [first, second, out] = { plus: [a, b, c], times: [a, b, c], minus: [c, a, b], divide: [c, a, b] }[board.kind];
    return `${onStone(board, first)} ${SIGNS[readAs(board)]} ${second < 0 && !board.writes ? bracketed(second) : onStone(board, second)} = ${onStone(board, out)}`;
}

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

// Does any sum lie through this cell? Asked far more often than which one.
function hasSum(values, adds, cell) {
    for (const [a, b, c] of TRIPLES_AT[cell]) {
        const x = values[a], y = values[b], z = values[c];
        if (x != null && y != null && z != null && makes(adds, x, y, z)) return true;
    }
    return false;
}

/** No finished sum lies on the board. */
export const isCalm = (values, kind) => sumsAt(values, kind, EVERY_CELL).length === 0;

/** Every swap of two neighbours that makes a sum: [{ from, to, sums }]. */
export function movesOf(values, kind) {
    const moves = [], adds = ADDS[kind];
    for (let from = 0; from < values.length; from++) {
        for (const to of AROUND[from]) {
            if (to < from || values[from] === values[to] || values[from] == null || values[to] == null) continue;
            [values[from], values[to]] = [values[to], values[from]];
            if (hasSum(values, adds, from) || hasSum(values, adds, to)) moves.push({ from, to, sums: sumsAt(values, kind, [from, to]) });
            [values[from], values[to]] = [values[to], values[from]];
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
        if (hasSum(values, ADDS[board.kind], cell)) continue;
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
            if (hasSum(values, ADDS[board.kind], cell)) continue;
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
