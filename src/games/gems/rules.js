// "Drachensteine", pure rules: a board of stones; swapping two neighbours is a move when it lays three stones
// that belong together in a line. What belongs together is what the child has to know – nothing but the
// writing tells. A board is { mode, size, classes } (stones.js):
//   'numbers', 'words' – three stones of one class belong together, the goal is the class to collect;
//   'sums' – three stones whose numbers add up to the goal belong together.
// Chance comes from the injected `random`.
import { pick, shuffled } from '../../tasks/chance.js';
import { stoneOf } from './stones.js';

// A run is sized by reading, not by swaps: a child who reads stone by stone reads 200–240 number stones in a run.
export const BOARDS = 4; // boards in a run
export const GOALS = 2; // goals on each board, one after the other
export const COLLECT = 6; // stones to collect for a goal: two lines
export const TRIES = 5; // swaps the child may try for one goal, right or wrong
export const NEEDED = 6; // goals reached, of BOARDS * GOALS, for the run to count as won
const SCARCE = 5; // with fewer stones of the goal class than this on the board, new stones are of it more often
const REFILLS = 30; // new stones are drawn up to this often until the board is calm again
const CORNER_DRAWS = 40; // a fresh stone is drawn up to this often so that it closes no corner

const rowOf = (cell, size) => Math.floor(cell / size), columnOf = (cell, size) => cell % size;
export const areNeighbours = (a, b, size) => Math.abs(rowOf(a, size) - rowOf(b, size)) + Math.abs(columnOf(a, size) - columnOf(b, size)) === 1;

// Do these three stones belong together? -> what they lay (the class, or the sum), or null.
function laidBy(board, goal, a, b, c) {
    if (board.mode === 'sums') return a.value + b.value + c.value === goal ? goal : null;
    return a.value === b.value && b.value === c.value ? a.value : null;
}

/** Every line of three stones that belong together. -> [{ cells: [the three cells], laid: what the line lays }] */
export function triplesIn(cells, board, goal) {
    const { size } = board;
    const found = [];
    const check = (first, step) => {
        const laid = laidBy(board, goal, cells[first], cells[first + step], cells[first + 2 * step]);
        if (laid != null) found.push({ cells: [first, first + step, first + 2 * step], laid });
    };
    for (let row = 0; row < size; row++) {
        for (let column = 0; column < size; column++) {
            if (column + 2 < size) check(row * size + column, 1);
            if (row + 2 < size) check(row * size + column, size);
        }
    }
    return found;
}

/** The cells that lie in a line of three stones that belong together. -> Map of cell -> what the line lays */
export function linesIn(cells, board, goal) {
    const found = new Map();
    for (const line of triplesIn(cells, board, goal)) for (const cell of line.cells) found.set(cell, line.laid);
    return found;
}

/**
 * The lines that go together: lines of one kind that share a stone are one group (four in a row, an L, a T).
 * -> [{ laid, cells: its stones, lines }], groups of the goal first.
 */
export function groupsIn(cells, board, goal) {
    let groups = [];
    for (const line of triplesIn(cells, board, goal)) {
        const joined = groups.filter((group) => group.laid === line.laid && line.cells.some((cell) => group.cells.includes(cell)));
        groups = groups.filter((group) => !joined.includes(group));
        groups.push({
            laid: line.laid,
            cells: [...new Set([...joined.flatMap((group) => group.cells), ...line.cells])].sort((a, b) => a - b),
            lines: [...joined.flatMap((group) => group.lines), line],
        });
    }
    return groups.sort((a, b) => (b.laid === goal) - (a.laid === goal) || a.cells[0] - b.cells[0]);
}

/**
 * Do three stones of one class touch around a corner at this cell? That is no line and does not go, but to a child
 * it looks like stones that belong together already. (Boards of sums have no classes to look alike.)
 */
export function cornerAt(cells, board, cell) {
    const { size } = board, row = rowOf(cell, size), column = columnOf(cell, size);
    if (board.mode === 'sums') return false;
    for (const top of [row - 1, row]) {
        for (const left of [column - 1, column]) {
            if (top < 0 || left < 0 || top + 1 >= size || left + 1 >= size) continue;
            const four = [top * size + left, top * size + left + 1, (top + 1) * size + left, (top + 1) * size + left + 1].map((each) => cells[each]?.value);
            if (four.some((value) => value != null && four.filter((each) => each === value).length >= 3)) return true;
        }
    }
    return false;
}

export const hasCorner = (cells, board) => cells.some((_, cell) => cornerAt(cells, board, cell));

const swapped = (cells, a, b) => { const next = [...cells]; [next[a], next[b]] = [next[b], next[a]]; return next; };

/** The cells a swap of two neighbours lays into lines (empty when it lays none, or they are no neighbours). */
export function linesOfSwap(cells, a, b, board, goal) {
    return areNeighbours(a, b, board.size) && cells[a].value !== cells[b].value ? linesIn(swapped(cells, a, b), board, goal) : new Map();
}

/** Every swap that lays a line: [{ a, b, values: what it lays }]. */
export function movesOn(cells, board, goal) {
    const moves = [];
    for (let a = 0; a < cells.length; a++) {
        for (const b of [a + 1, a + board.size]) {
            if (b >= cells.length) continue;
            const line = linesOfSwap(cells, a, b, board, goal);
            if (line.size) moves.push({ a, b, values: new Set(line.values()) });
        }
    }
    return moves;
}

export const goalMoves = (cells, board, goal) => movesOn(cells, board, goal).filter((move) => move.values.has(goal));

/** A calm board: no line lies ready, and the goal can be laid with one swap. */
export const isCalm = (cells, board, goal) => linesIn(cells, board, goal).size === 0 && goalMoves(cells, board, goal).length > 0;

function drawClass(random, board, cells, goal) {
    const goalClass = board.mode === 'sums' ? null : board.classes.find((cls) => cls.value === goal);
    const have = cells.filter((stone) => stone?.value === goal).length;
    return goalClass && have < SCARCE && random() < 0.5 ? goalClass : pick(random, board.classes);
}

/** A fresh board for a goal. */
export function newCells(random, board, goal) {
    const { size } = board;
    for (;;) {
        const cells = [];
        for (let cell = 0; cell < size * size; cell++) {
            // never a stone that completes a line: the board starts without lines. And none that closes a corner of
            // three of a class, as long as a few draws find another.
            let stone = null, draws = 0;
            do {
                stone = stoneOf(random, pick(random, board.classes), new Set(cells.map((each) => each.text)));
                draws += 1;
            } while ((columnOf(cell, size) >= 2 && laidBy(board, goal, cells[cell - 2], cells[cell - 1], stone) != null)
                || (rowOf(cell, size) >= 2 && laidBy(board, goal, cells[cell - 2 * size], cells[cell - size], stone) != null)
                || (draws < CORNER_DRAWS && cornerAt([...cells, stone], board, cell)));
            cells.push(stone);
        }
        if (isCalm(cells, board, goal)) return cells;
    }
}

// The stones in this order, cell by cell, but each cell takes the first stone left that closes no line and no
// corner there (failing that, no line; failing that, the next one).
function laidOut(stones, board, goal) {
    const { size } = board, left = [...stones], cells = [];
    const line = (cell, stone) => (columnOf(cell, size) >= 2 && laidBy(board, goal, cells[cell - 2], cells[cell - 1], stone) != null)
        || (rowOf(cell, size) >= 2 && laidBy(board, goal, cells[cell - 2 * size], cells[cell - size], stone) != null);
    for (let cell = 0; cell < stones.length; cell++) {
        let at = left.findIndex((stone) => !line(cell, stone) && !cornerAt([...cells, stone], board, cell));
        if (at < 0) at = left.findIndex((stone) => !line(cell, stone));
        cells.push(left.splice(Math.max(0, at), 1)[0]);
    }
    return cells;
}

/** The same stones laid out anew so that the board is calm again; a fresh board when that does not work out. */
export function reshuffled(random, cells, board, goal) {
    let calm = null;
    for (let attempt = 0; attempt < 60; attempt++) {
        const next = laidOut(shuffled(random, cells), board, goal);
        if (!isCalm(next, board, goal)) continue;
        if (!hasCorner(next, board)) return next;
        calm = calm ?? next;
    }
    return calm ?? newCells(random, board, goal);
}

// settle(), with new stones chosen so that the board is calm again whenever a few draws find such stones;
// failing that, so that at least no line lies ready.
function settled(random, cells, cleared, board, goal) {
    let next = null, quiet = null;
    for (let attempt = 0; attempt < REFILLS; attempt++) {
        next = settle(random, cells, cleared, board, goal);
        if (linesIn(next, board, goal).size) continue;
        if (goalMoves(next, board, goal).length) return next;
        quiet = quiet ?? next;
    }
    return quiet ?? next;
}

// Takes the cleared stones away, lets the others fall and fills up from the top.
function settle(random, cells, cleared, board, goal) {
    const { size } = board;
    const next = [...cells];
    for (const cell of cleared) next[cell] = null;
    for (let column = 0; column < size; column++) {
        const kept = [];
        for (let row = size - 1; row >= 0; row--) if (next[row * size + column]) kept.push(next[row * size + column]);
        for (let row = size - 1, at = 0; row >= 0; row--, at++) next[row * size + column] = kept[at] ?? null;
    }
    const used = new Set(next.filter(Boolean).map((stone) => stone.text));
    for (let cell = 0; cell < next.length; cell++) {
        if (next[cell]) continue;
        next[cell] = stoneOf(random, drawClass(random, board, next, goal), used);
        used.add(next[cell].text);
    }
    return next;
}

/**
 * One swap. -> { laid: false } when it lays no line, else
 * { laid: true, gained: stones collected for the goal,
 *   steps: [{ cleared: cells, lines: the lines they lay in (see triplesIn), groups: the same as groups that go one
 *   after the other (see groupsIn) – what the screen names before they go, cells: the board afterwards }] (the swap's own lines first; then lines of stones
 *   that met while dropping – those are cleared but collect nothing; new stones are chosen not to make lines), mixed: the stones were laid out anew
 *   because no goal move was left, cells: the board the child plays on next }.
 */
export function swap(random, cells, a, b, board, goal) {
    const first = linesOfSwap(cells, a, b, board, goal);
    if (!first.size) return { laid: false };
    let next = swapped(cells, a, b);
    const gained = [...first.values()].filter((laid) => laid === goal).length;
    const steps = [];
    for (let cleared = first; cleared.size; cleared = linesIn(next, board, goal)) {
        const lines = triplesIn(next, board, goal), groups = groupsIn(next, board, goal);
        next = settled(random, next, [...cleared.keys()], board, goal);
        steps.push({ cleared: [...cleared.keys()], lines, groups, cells: next });
    }
    const mixed = goalMoves(next, board, goal).length === 0;
    if (mixed) next = reshuffled(random, next, board, goal);
    return { laid: true, gained, steps, mixed, cells: next };
}

/** A stone worth looking at: one that can be moved to lay a line for the goal. Not where to. */
export function hintFor(random, cells, board, goal) {
    const moves = goalMoves(cells, board, goal);
    if (!moves.length) return null;
    const move = pick(random, moves);
    // the stone of the pair that ends up in the line is the one to move
    return linesIn(swapped(cells, move.a, move.b), board, goal).get(move.b) === goal ? move.a : move.b;
}

/** The goals of a board, in the order they are played: classes to collect, or sums to lay. */
export function goalsFor(random, board) {
    if (board.mode === 'sums') return shuffled(random, board.targets).slice(0, GOALS);
    return shuffled(random, board.classes).slice(0, GOALS).map((cls) => cls.value);
}

/** How many stones on the board share their writing with another one. */
export const alike = (cells) => cells.length - new Set(cells.map((stone) => stone.text)).size;

export const isWon = (reached) => reached >= NEEDED;
