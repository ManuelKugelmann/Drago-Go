// "Zahlenweg", pure rules. A square board of numbers; the child draws a way from the start (top left) to the
// goal (bottom right), one cell at a time, never twice over a cell. The way is checked at the goal: the numbers
// on it must add up to the target, or all belong to one times-table row. Chance comes from the injected `random`.
import { PATH_BY_GRADE } from '../../data/curriculum.js';
import { integer, pick, weighted } from '../../tasks/chance.js';

export const BOARDS = 5; // boards in a round
export const NEEDED = 4; // boards found to win
export const TRIES = 3; // ways a child may try on one board; after that the way is shown
export const SIZE = 4;
const LONGEST_WAY = 11; // cells of the way the board is built around
const FEW = 0.06; // at most this share of all ways may be right, so guessing does not get far
const FILLS = 30; // fillings tried to get there

const levelOf = (grade) => PATH_BY_GRADE.findLast((level) => level.from <= (Math.round(Number(grade)) || 1)) ?? PATH_BY_GRADE[0];

export const isNextTo = (a, b, size = SIZE) => Math.abs(a % size - b % size) + Math.abs(Math.floor(a / size) - Math.floor(b / size)) === 1;

let known = null;
/** Every way from the first to the last cell that uses no cell twice. */
export function allWays() {
    if (known) return known;
    const goal = SIZE * SIZE - 1, ways = [];
    const walk = (way) => {
        const head = way.at(-1);
        if (head === goal) { ways.push([...way]); return; }
        for (let cell = 0; cell <= goal; cell++) {
            if (!isNextTo(head, cell) || way.includes(cell)) continue;
            way.push(cell);
            walk(way);
            way.pop();
        }
    };
    walk([0]);
    known = ways;
    return ways;
}

const sumOf = (cells, way) => way.reduce((sum, cell) => sum + cells[cell].value, 0);
const cellOf = (value, text = String(value)) => ({ value, text });

const FILL = {
    sum(random, level, way) {
        const cells = Array.from({ length: SIZE * SIZE }, () => cellOf(integer(random, 1, level.max)));
        const target = sumOf(cells, way);
        return { cells, target, prompt: `Finde einen Weg, der zusammen ${target} ergibt!` };
    },
    // Cells add or take away. The start holds enough that no way ever falls below zero.
    signed(random, level, way) {
        const cells = Array.from({ length: SIZE * SIZE }, () => {
            const value = integer(random, 1, 9);
            return random() < 0.5 ? cellOf(value, `+${value}`) : cellOf(-value, `−${value}`);
        });
        const taken = cells.slice(1).reduce((sum, cell) => sum - Math.min(cell.value, 0), 0);
        cells[0] = cellOf(Math.max(20, Math.ceil(taken / 10) * 10));
        const target = sumOf(cells, way);
        return { cells, target, prompt: `Plus und minus: Finde einen Weg, der bei ${target} ankommt!` };
    },
    multiples(random, level, way) {
        const factor = integer(random, 2, 10);
        const other = () => { for (;;) { const value = integer(random, 1, factor * 10); if (value % factor) return value; } };
        const cells = Array.from({ length: SIZE * SIZE }, (_, cell) => cellOf(way.includes(cell) || random() < 0.2 ? factor * integer(random, 1, 10) : other()));
        return { cells, factor, target: null, prompt: `Geh nur über Zahlen aus der ${factor}er-Reihe!` };
    },
};

/** What the numbers on a way come to. */
export const totalOf = (board, way) => sumOf(board.cells, way);

/** Whether `way` is a whole way from start to goal over neighbouring cells, none twice. */
export function isWay(board, way) {
    return way[0] === board.start && way.at(-1) === board.goal && new Set(way).size === way.length
        && way.every((cell, index) => index === 0 || isNextTo(way[index - 1], cell));
}

/** Whether the way is the one asked for. Any way that fits is right, not only the one the board was built around. */
export function isRight(board, way) {
    if (!isWay(board, way)) return false;
    return board.mode === 'multiples' ? way.every((cell) => board.cells[cell].value % board.factor === 0) : totalOf(board, way) === board.target;
}

/**
 * The way after the finger reached `cell`: a neighbour of the head is added, a cell already on the way
 * takes the way back to it, anything else changes nothing.
 */
export function step(way, cell) {
    const at = way.indexOf(cell);
    if (at >= 0) return way.slice(0, at + 1);
    return isNextTo(way.at(-1), cell) ? [...way, cell] : way;
}

function newBoard(random, level) {
    const mode = weighted(random, level.modes);
    const ways = allWays();
    const solution = pick(random, ways.filter((way) => way.length <= LONGEST_WAY));
    let best = null;
    for (let fill = 0; fill < FILLS; fill++) {
        const board = { mode, size: SIZE, start: 0, goal: SIZE * SIZE - 1, solution, ...FILL[mode](random, level, solution) };
        const right = ways.filter((way) => isRight(board, way)).length;
        if (!best || right < best.right) best = { board, right };
        if (right <= ways.length * FEW) break;
    }
    return best.board;
}

/** One round. -> [{ mode, size, cells: [{ value, text }], start, goal, target, factor?, prompt, solution }] */
export function newRound({ grade, random }) {
    const level = levelOf(grade);
    return Array.from({ length: BOARDS }, () => newBoard(random, level));
}

export const isWon = (found) => found >= NEEDED;
