// "Drachensteine", pure rules: a board of stones; swapping two neighbours is a move when it lays three stones
// that belong together in a line. What belongs together is what the child has to know – nothing but the
// writing tells. A board is { mode, size, classes } (stones.js):
//   'numbers', 'words' – three stones of one class belong together, the goal is the class to collect;
//   'sums' – three stones whose numbers add up to the goal belong together;
//   'pairs' – two stones side by side whose numbers make the goal together.
// Chance comes from the injected `random`.
import { pick, shuffled } from '../../tasks/chance.js';
import { stoneOf } from './stones.js';

// A run is sized by reading, not by swaps: a child who reads stone by stone reads 200–240 number stones in a run.
export const BOARDS = 4; // boards in a run
export const GOALS = 2; // goals on each board, one after the other
export const COLLECT = 6; // stones to collect for a goal: two lines
export const TRIES = 5; // swaps the child may try for one goal, right or wrong
export const NEEDED = 6; // goals reached, of BOARDS * GOALS, for the run to count as won
const PARTNERS = 0.3; // on a board of pairs so many new stones, beyond chance, are of those that make the goal
const SCARCE = 5; // with fewer stones of the goal class than this on the board, new stones are of it more often
const REFILLS = 30; // new stones are drawn up to this often until the board is calm again
const ENOUGH = 3, DRAWS = 30; // so many swaps for the goal a board should offer, so that the search does not get long; it is laid up to this often for that
const CORNER_DRAWS = 40; // a fresh stone is drawn up to this often so that it closes no corner

const rowOf = (cell, size) => Math.floor(cell / size), columnOf = (cell, size) => cell % size;
export const areNeighbours = (a, b, size) => Math.abs(rowOf(a, size) - rowOf(b, size)) + Math.abs(columnOf(a, size) - columnOf(b, size)) === 1;

/** So many stones make a line. */
export const lineOf = (board) => (board.mode === 'pairs' ? 2 : 3);
const addsUp = (board) => board.mode === 'sums' || board.mode === 'pairs';

// Do the stones from this cell on, one every `step` cells, belong together? The last one may be `last` instead of what lies there. -> what they lay (the class, or the sum), or null.
// It is asked many thousand times while a board is laid, so it makes nothing new.
function laidFrom(cells, board, goal, first, step, last = null) {
    const long = lineOf(board), end = last ?? cells[first + (long - 1) * step];
    if (addsUp(board)) {
        let sum = end.value;
        for (let i = 0; i < long - 1; i++) sum += cells[first + i * step].value;
        return sum === goal ? goal : null;
    }
    for (let i = 0; i < long - 1; i++) if (cells[first + i * step].value !== end.value) return null;
    return end.value;
}

// Would this stone close a line with those that lie already to its left or above it?
function closes(board, goal, cells, cell, stone) {
    const { size } = board, before = lineOf(board) - 1;
    return (columnOf(cell, size) >= before && laidFrom(cells, board, goal, cell - before, 1, stone) != null)
        || (rowOf(cell, size) >= before && laidFrom(cells, board, goal, cell - before * size, size, stone) != null);
}

/** Every line of stones that belong together, three or a pair. -> [{ cells: its cells, laid: what the line lays }] */
export function triplesIn(cells, board, goal) {
    const { size } = board, long = lineOf(board);
    const found = [];
    const check = (first, step) => {
        const laid = laidFrom(cells, board, goal, first, step);
        if (laid != null) found.push({ cells: Array.from({ length: long }, (_, i) => first + i * step), laid });
    };
    for (let row = 0; row < size; row++) {
        for (let column = 0; column < size; column++) {
            if (column + long <= size) check(row * size + column, 1);
            if (row + long <= size) check(row * size + column, size);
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
 * it looks like stones that belong together already. (Boards of sums and pairs have no classes to look alike.)
 */
export function cornerAt(cells, board, cell) {
    const { size } = board, row = rowOf(cell, size), column = columnOf(cell, size);
    if (addsUp(board)) return false;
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

// Does a line for the goal go through this cell?
function lineThrough(cells, board, goal, cell) {
    const { size } = board, long = lineOf(board), row = rowOf(cell, size), column = columnOf(cell, size);
    for (const [step, place] of [[1, column], [size, row]]) {
        for (let back = Math.min(place, long - 1); back >= 0 && place - back + long <= size; back--) {
            if (laidFrom(cells, board, goal, cell - back * step, step) === goal) return true;
        }
    }
    return false;
}

/** How many swaps lay a line for the goal, on a board where none lies yet: only the lines through the two stones are looked at. */
export function offers(cells, board, goal) {
    const next = [...cells];
    let count = 0;
    for (let a = 0; a < cells.length; a++) {
        for (const b of [a + 1, a + board.size]) {
            if (b >= cells.length || !areNeighbours(a, b, board.size) || cells[a].value === cells[b].value) continue;
            [next[a], next[b]] = [cells[b], cells[a]];
            if (lineThrough(next, board, goal, a) || lineThrough(next, board, goal, b)) count += 1;
            [next[a], next[b]] = [cells[a], cells[b]];
        }
    }
    return count;
}

/** A calm board: no line lies ready, and the goal can be laid with one swap. */
export const isCalm = (cells, board, goal) => linesIn(cells, board, goal).size === 0 && offers(cells, board, goal) > 0;

function drawClass(random, board, cells, goal) {
    if (board.mode === 'pairs' && random() < PARTNERS) return pick(random, board.classes.filter((cls) => cls.of === goal));
    const goalClass = addsUp(board) ? null : board.classes.find((cls) => cls.value === goal);
    const have = cells.filter((stone) => stone?.value === goal).length;
    return goalClass && have < SCARCE && random() < 0.5 ? goalClass : pick(random, board.classes);
}

/** A fresh board for a goal. */
export function newCells(random, board, goal) {
    const { size } = board;
    let best = null, most = 0;
    for (let draw = 1; ; draw++) {
        const cells = [];
        for (let cell = 0; cell < size * size; cell++) {
            // never a stone that completes a line: the board starts without lines. And none that closes a corner of
            // three of a class, as long as a few draws find another.
            let stone = null, draws = 0;
            do {
                stone = stoneOf(random, board.mode === 'pairs' ? drawClass(random, board, cells, goal) : pick(random, board.classes), new Set(cells.map((each) => each.text)));
                draws += 1;
            } while (closes(board, goal, cells, cell, stone)
                || (draws < CORNER_DRAWS && cornerAt([...cells, stone], board, cell)));
            cells.push(stone);
        }
        const moves = linesIn(cells, board, goal).size ? 0 : offers(cells, board, goal);
        if (moves > most) [best, most] = [cells, moves];
        if (most >= ENOUGH || (best && draw >= DRAWS)) return best;
    }
}

// The stones in this order, cell by cell, but each cell takes the first stone left that closes no line and no
// corner there (failing that, no line; failing that, the next one).
function laidOut(stones, board, goal) {
    const left = [...stones], cells = [], line = (cell, stone) => closes(board, goal, cells, cell, stone);
    for (let cell = 0; cell < stones.length; cell++) {
        let at = left.findIndex((stone) => !line(cell, stone) && !cornerAt([...cells, stone], board, cell));
        if (at < 0) at = left.findIndex((stone) => !line(cell, stone));
        cells.push(left.splice(Math.max(0, at), 1)[0]);
    }
    return cells;
}

/** The same stones laid out anew so that the board is calm again; a fresh board when that does not work out. */
export function reshuffled(random, cells, board, goal) {
    let calm = null, best = null, most = 0;
    for (let attempt = 0; attempt < 60 && most < ENOUGH; attempt++) {
        const next = laidOut(shuffled(random, cells), board, goal);
        if (!isCalm(next, board, goal)) continue;
        calm = calm ?? next;
        const moves = hasCorner(next, board) ? 0 : offers(next, board, goal);
        if (moves > most) [best, most] = [next, moves];
    }
    return best ?? calm ?? newCells(random, board, goal);
}

// settle(), with new stones chosen so that the board is calm again whenever a few draws find such stones;
// failing that, so that at least no line lies ready.
function settled(random, cells, cleared, board, goal) {
    let next = null, best = null, most = -1;
    for (let attempt = 0; attempt < REFILLS && most < ENOUGH; attempt++) {
        next = settle(random, cells, cleared, board, goal);
        const moves = linesIn(next, board, goal).size ? -1 : offers(next, board, goal);
        if (moves > most) [best, most] = [next, moves];
    }
    return best ?? next;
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
    if (board.mode === 'pairs') return board.targets.slice(0, GOALS); // the easier one first
    if (board.mode === 'sums') return shuffled(random, board.targets).slice(0, GOALS);
    return shuffled(random, board.classes).slice(0, GOALS).map((cls) => cls.value);
}

/** How many stones on the board share their writing with another one. */
export const alike = (cells) => cells.length - new Set(cells.map((stone) => stone.text)).size;

export const isWon = (reached) => reached >= NEEDED;
