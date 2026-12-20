// "Drachensteine", pure rules: a board of stones; swapping two neighbours is a move when it lays three or
// more stones of one class in a line. Which stones are one class is what the child has to know – nothing
// but the writing tells. Chance comes from the injected `random`.
import { pick, shuffled } from '../../tasks/chance.js';
import { stoneOf } from './stones.js';

export const SIZE = 6;
// A run is sized by reading, not by swaps: a child who reads stone by stone reads 200–240 of them in a run.
export const BOARDS = 4; // boards in a run
export const GOALS = 2; // classes to collect on each board, one after the other
export const COLLECT = 6; // stones of the goal class to collect: two lines
export const TRIES = 5; // swaps the child may try for one goal, right or wrong
export const NEEDED = 6; // goals reached, of BOARDS * GOALS, for the run to count as won
const SCARCE = 5; // with fewer goal stones than this on the board, new stones are goal stones more often
const CELLS = SIZE * SIZE;

const rowOf = (cell) => Math.floor(cell / SIZE), columnOf = (cell) => cell % SIZE;
export const areNeighbours = (a, b) => Math.abs(rowOf(a) - rowOf(b)) + Math.abs(columnOf(a) - columnOf(b)) === 1;

/** The cells that lie in a line of three or more stones of one class. -> Set of cells */
export function linesIn(cells) {
    const found = new Set();
    const scan = (start, step, length) => {
        for (let from = 0; from < length;) {
            let to = from + 1;
            while (to < length && cells[start + to * step].value === cells[start + from * step].value) to += 1;
            if (to - from >= 3) for (let at = from; at < to; at++) found.add(start + at * step);
            from = to;
        }
    };
    for (let line = 0; line < SIZE; line++) { scan(line * SIZE, 1, SIZE); scan(line, SIZE, SIZE); }
    return found;
}

const swapped = (cells, a, b) => { const next = [...cells]; [next[a], next[b]] = [next[b], next[a]]; return next; };

/** The cells a swap of two neighbours lays into lines (empty when it lays none, or they are no neighbours). */
export function linesOfSwap(cells, a, b) {
    return areNeighbours(a, b) && cells[a].value !== cells[b].value ? linesIn(swapped(cells, a, b)) : new Set();
}

/** Every swap that lays a line: [{ a, b, values: the classes it lays }]. */
export function movesOn(cells) {
    const moves = [];
    for (let a = 0; a < CELLS; a++) {
        for (const b of [a + 1, a + SIZE]) {
            if (b >= CELLS || !areNeighbours(a, b)) continue;
            const line = linesOfSwap(cells, a, b);
            if (line.size) moves.push({ a, b, values: new Set([...line].map((cell) => swapped(cells, a, b)[cell].value)) });
        }
    }
    return moves;
}

export const goalMoves = (cells, goal) => movesOn(cells).filter((move) => move.values.has(goal));

// A calm board: no line lies ready, and the goal class can be laid with one swap.
const isCalm = (cells, goal) => linesIn(cells).size === 0 && goalMoves(cells, goal).length > 0;

function drawClass(random, classes, cells, goal) {
    const have = cells.filter((stone) => stone?.value === goal).length;
    const goalClass = classes.find((cls) => cls.value === goal);
    return goalClass && have < SCARCE && random() < 0.5 ? goalClass : pick(random, classes);
}

/** A fresh board for a goal. */
export function newCells(random, classes, goal) {
    for (;;) {
        const cells = [];
        for (let cell = 0; cell < CELLS; cell++) {
            // never a third stone of a class behind two of it: the board starts without lines
            let stone = null;
            do {
                stone = stoneOf(random, pick(random, classes), new Set(cells.map((each) => each.text)));
            } while ((columnOf(cell) >= 2 && cells[cell - 1].value === stone.value && cells[cell - 2].value === stone.value)
                || (rowOf(cell) >= 2 && cells[cell - SIZE].value === stone.value && cells[cell - 2 * SIZE].value === stone.value));
            cells.push(stone);
        }
        if (isCalm(cells, goal)) return cells;
    }
}

/** The same stones laid out anew so that the board is calm again; a fresh board when that does not work out. */
export function reshuffled(random, cells, classes, goal) {
    for (let attempt = 0; attempt < 60; attempt++) {
        const next = shuffled(random, cells);
        if (isCalm(next, goal)) return next;
    }
    return newCells(random, classes, goal);
}

// Takes the cleared stones away, lets the others fall and fills up from the top.
function settled(random, cells, cleared, classes, goal) {
    const next = [...cells];
    for (const cell of cleared) next[cell] = null;
    for (let column = 0; column < SIZE; column++) {
        const kept = [];
        for (let row = SIZE - 1; row >= 0; row--) if (next[row * SIZE + column]) kept.push(next[row * SIZE + column]);
        for (let row = SIZE - 1, at = 0; row >= 0; row--, at++) next[row * SIZE + column] = kept[at] ?? null;
    }
    const used = new Set(next.filter(Boolean).map((stone) => stone.text));
    for (let cell = 0; cell < CELLS; cell++) {
        if (next[cell]) continue;
        next[cell] = stoneOf(random, drawClass(random, classes, next, goal), used);
        used.add(next[cell].text);
    }
    return next;
}

/**
 * One swap. -> { laid: false } when it lays no line, else
 * { laid: true, values: classes laid by the swap, gained: goal stones collected,
 *   steps: [{ cleared: cells, cells: the board afterwards }] (the swap's own lines first, then lines that fell
 *   together by themselves – those are cleared but collect nothing), mixed: the stones were laid out anew
 *   because no goal move was left, cells: the board the child plays on next }.
 */
export function swap(random, cells, a, b, classes, goal) {
    const first = linesOfSwap(cells, a, b);
    if (!first.size) return { laid: false };
    let board = swapped(cells, a, b);
    const values = new Set([...first].map((cell) => board[cell].value));
    const gained = [...first].filter((cell) => board[cell].value === goal).length;
    const steps = [];
    for (let cleared = first; cleared.size; cleared = linesIn(board)) {
        board = settled(random, board, cleared, classes, goal);
        steps.push({ cleared: [...cleared], cells: board });
    }
    const mixed = goalMoves(board, goal).length === 0;
    if (mixed) board = reshuffled(random, board, classes, goal);
    return { laid: true, values, gained, steps, mixed, cells: board };
}

/** A stone worth looking at: one that can be moved to lay a line of the goal class. Not where to. */
export function hintFor(random, cells, goal) {
    const moves = goalMoves(cells, goal);
    if (!moves.length) return null;
    const move = pick(random, moves);
    const after = swapped(cells, move.a, move.b);
    const line = linesIn(after);
    // the stone of the pair that ends up in the line is the one to move
    return line.has(move.b) && after[move.b].value === goal ? move.a : move.b;
}

/** The goals of a board: GOALS different classes, in the order they are collected. */
export const goalsFor = (random, classes) => shuffled(random, classes).slice(0, GOALS).map((cls) => cls.value);

/** How many stones on the board share their writing with another one. */
export const alike = (cells) => cells.length - new Set(cells.map((stone) => stone.text)).size;

export const isWon = (reached) => reached >= NEEDED;
