// "Zahlenweg", pure rules. Numbers on stepping stones in a pond (pond.js; a small one to reckon on, a large one for the times-table rows); the child draws a way from
// the start (upper left) to the goal (lower right), from one stone to the next, never twice over a stone. The way is checked at the goal: the numbers
// on it must add up to the target, or all belong to one times-table row. Chance comes from the injected `random`.
import { PATH_BY_GRADE } from '../../data/curriculum.js';
import { PONDS } from '../../data/ponds.js';
import { integer, pick, weighted } from '../../tasks/chance.js';
import { whole } from '../../tasks/notation.js';
import { PRIME, SQUARE } from '../number-kinds.js';
import { neighboursOf, waysThrough } from './pond.js';

export const BOARDS = 5; // boards in a round
export const NEEDED = 4; // boards found to win
export const TRIES = 3; // ways a child may try on one board; after that the way is shown
// Reckoning ponds are small: a child has to find the way by adding, and there are about twelve ways to weigh up.
// In a pond of rows the child only has to know the row, so it can be larger.
export const POND_OF = { sum: 'small', signed: 'small', below: 'small', multiples: 'large', large: 'large', squares: 'large', primes: 'large' };
/** Of the exercise book: the chapter a way that was found counts for (src/tasks/chapters.js). */
export const CHAPTER_OF = { sum: 'math:plus', signed: 'math:minus', below: 'math:negativeSums', multiples: 'math:times', large: 'math:times', squares: 'math:power', primes: 'math:primes' };
export const COUNTED = 2; // a way found within so many goes counts there
const LONGEST_WAY = 11; // cells of the way the board is built around
const FEW = 0.06; // in a large pond at most this share of all ways may be right, so guessing does not get far
const FILLS = 40; // fillings tried to get there (a small pond is wanted with one right way only)

export const STEP_KINDS = 5; // shapes of stepping stones

// Which shape every stone has, 1 to STEP_KINDS: no two neighbours are alike, and all shapes are used about as often.
function looksOf(near) {
    const looks = [];
    near.forEach((links, stone) => {
        const used = (look) => looks.filter((other) => other === look).length, free = Array.from({ length: STEP_KINDS }, (_, n) => n + 1).filter((look) => !links.some((other) => looks[other] === look));
        looks[stone] = free.sort((a, b) => used(a) - used(b))[0] ?? 1;
    });
    return looks;
}

// the grade's boards, without the kinds whose topic the class has not had yet
function levelOf(grade, closed) {
    const level = PATH_BY_GRADE.findLast((each) => each.from <= (Math.round(Number(grade)) || 1)) ?? PATH_BY_GRADE[0];
    return level.needs ? { ...level, modes: Object.fromEntries(Object.entries(level.modes).filter(([mode]) => !closed.includes(level.needs[mode]))) } : level;
}

/** The ponds of a round's boards: { stones: [[x, y]], box: how wide and high the pond is, near: the neighbours of every stone, ways: all from start to goal, looks: which picture each stone has }. */
export const ponds = Object.fromEntries(Object.entries(PONDS).map(([kind, { box, ponds: all }]) => [kind, all.map((stones) => {
    const near = neighboursOf(stones);
    let ways = null;
    return { stones, box, near, looks: looksOf(near), get ways() { ways ??= waysThrough(stones); return ways; } }; // only a pond that is played is asked for its ways
})]));

export const isNextTo = (a, b, pond) => pond.near[a].includes(b);

const sumOf = (cells, way) => way.reduce((sum, cell) => sum + cells[cell].value, 0);
const cellOf = (value, text = String(value)) => ({ value, text });
// a stone that adds or takes away; plus: how often it adds
const stepOf = (random, plus = 0.5) => { const value = integer(random, 1, 9); return random() < plus ? cellOf(value, `+${value}`) : cellOf(-value, `−${value}`); };

// Boards where every stone of the way is of one kind (number-kinds.js): a row of the times tables, the square numbers, the primes.
const rowOf = (factor) => ({
    name: `Zahlen aus der ${factor}er-Reihe`, none: `nicht in der ${factor}er-Reihe`,
    has: (number) => number % factor === 0,
    one: (random) => factor * integer(random, 1, 10),
    near: (random) => { for (;;) { const value = integer(random, 1, factor * 10); if (value % factor) return value; } },
});
const KIND_OF = { multiples: ({ factor }) => rowOf(factor), large: ({ factor }) => rowOf(factor), squares: () => SQUARE, primes: () => PRIME };
/** The kind every stone of the way has to be of, null on a board that is added up. */
export const kindOf = (board) => KIND_OF[board.mode]?.(board) ?? null;
// the way's stones are of the kind, and one in five of the others as well: more than one way may look right at first
function ofKind(random, kind, way, count) {
    const cells = Array.from({ length: count }, (_, cell) => cellOf(way.includes(cell) || random() < 0.2 ? kind.one(random) : kind.near(random)));
    return { cells, target: null, prompt: `Geh nur über ${kind.name}!` };
}
const rows = (from, to) => (random, level, way, count) => { const factor = integer(random, from, to); return { factor, ...ofKind(random, rowOf(factor), way, count) }; };

const FILL = {
    sum(random, level, way, count, most) {
        const cells = Array.from({ length: count }, () => cellOf(integer(random, 1, level.max)));
        if (most < Infinity) { // the way adds up to something within reach: every stone of it is 1, and what is left over is dealt out among them
            const values = way.map(() => 1), room = () => values.flatMap((value, at) => (value < level.max ? [at] : []));
            for (let left = integer(random, Math.ceil(most * 0.6), most) - way.length; left > 0 && room().length; left--) values[pick(random, room())] += 1;
            way.forEach((cell, at) => { cells[cell] = cellOf(values[at]); });
        }
        const target = sumOf(cells, way);
        return { cells, target, prompt: `Finde einen Weg, der zusammen ${target} ergibt!` };
    },
    // Cells add or take away. The start holds enough that no way ever falls below zero.
    signed(random, level, way, count) {
        const cells = Array.from({ length: count }, () => stepOf(random));
        const taken = cells.slice(1).reduce((sum, cell) => sum - Math.min(cell.value, 0), 0);
        cells[0] = cellOf(Math.max(20, Math.ceil(taken / 10) * 10));
        const target = sumOf(cells, way);
        return { cells, target, prompt: `Plus und minus: Finde einen Weg, der bei ${target} ankommt!` };
    },
    // The same below 0: more stones take away than add, and the start is so small that the way arrives below 0.
    below(random, level, way, count) {
        const cells = Array.from({ length: count }, () => stepOf(random, 0.4));
        const first = integer(random, 0, 9), rest = sumOf(cells, way.slice(1)), start = first + rest < 0 ? first : -rest - integer(random, 1, 9);
        cells[0] = cellOf(start, whole(start));
        const target = sumOf(cells, way);
        return { cells, target, prompt: `Plus und minus: Finde einen Weg, der bei ${whole(target)} ankommt!` };
    },
    multiples: rows(2, 10),
    large: rows(11, 19),
    squares: (random, level, way, count) => ofKind(random, SQUARE, way, count),
    primes: (random, level, way, count) => ofKind(random, PRIME, way, count),
};

/** What the numbers on a way come to. */
export const totalOf = (board, way) => sumOf(board.cells, way);

/** Whether `way` is a whole way from start to goal over neighbouring cells, none twice. */
export function isWay(board, way) {
    return way[0] === board.start && way.at(-1) === board.goal && new Set(way).size === way.length
        && way.every((cell, index) => index === 0 || isNextTo(way[index - 1], cell, board.pond));
}

/** Whether the way is the one asked for. Any way that fits is right, not only the one the board was built around. */
export function isRight(board, way) {
    if (!isWay(board, way)) return false;
    const kind = kindOf(board);
    return kind ? way.every((cell) => kind.has(board.cells[cell].value)) : totalOf(board, way) === board.target;
}

/** Whether the way may go on to this stone: on a board with `most` (class 1) the sum never goes past it. */
export const fitsOn = (board, way, cell) => !(board.most < Infinity) || totalOf(board, way) + board.cells[cell].value <= board.most;
export const tooMuchLine = (most) => `Mehr als ${most} geht hier nicht.`;

/**
 * The way after the finger reached `cell`: a neighbour of the head is added, a cell already on the way
 * takes the way back to it, anything else changes nothing. board: where its sum has a limit (fitsOn), a stone past it is not added either.
 */
export function step(way, cell, pond, board = null) {
    const at = way.indexOf(cell);
    if (at >= 0) return way.slice(0, at + 1);
    return isNextTo(way.at(-1), cell, pond) && (!board || fitsOn(board, way, cell)) ? [...way, cell] : way;
}

function newBoard(random, level, before, most) {
    const mode = weighted(random, level.modes), pond = pick(random, ponds[POND_OF[mode]].filter((one) => one !== before)), { ways, stones } = pond;
    const inReach = ways.filter((way) => way.length <= (level.longest ?? LONGEST_WAY)), few = Math.max(1, Math.floor(ways.length * FEW));
    let best = null;
    for (let fill = 0; fill < FILLS; fill++) {
        const solution = pick(random, inReach); // another one each time: one that winds past its own stones leaves many short cuts
        const board = { mode, chapter: CHAPTER_OF[mode], pond, start: 0, goal: stones.length - 1, solution, ...(most < Infinity ? { most } : {}), ...FILL[mode](random, level, solution, stones.length, most) };
        const right = ways.filter((way) => isRight(board, way)).length;
        if (!best || right < best.right) best = { board, right };
        if (right <= few) break;
    }
    return best.board;
}

/**
 * One round, never the same pond twice in a row; many: its boards (one as a leg of a way); most: the largest number the class reckons with (tasks/reach.js), where there is one;
 * closed: the topics the class has not had (storage/learned.js).
 * -> [{ mode, chapter, pond, cells: [{ value, text }], start, goal, target, factor?, most?, prompt, solution }]
 */
export function newRound({ grade, random, many = BOARDS, most = Infinity, closed = [] }) {
    const level = levelOf(grade, closed), boards = [];
    while (boards.length < many) boards.push(newBoard(random, level, boards.at(-1)?.pond, most));
    return boards;
}

export const isWon = (found, needed = NEEDED) => found >= needed;

export const GOAL_LINE = `Schaffst du ${NEEDED} von ${BOARDS}?`;
export const lostLine = (found, name) => `${found} von ${BOARDS} Wegen gefunden. ${name} hat gern mit dir gespielt. Schaffst du ${NEEDED}?`;
export const triesLine = (left) => (left === 0 ? 'Alle Versuche benutzt' : `Noch ${left} ${left === 1 ? 'Versuch' : 'Versuche'}`);

/** Why a way to the goal is not the one asked for. -> { line, cell: the first number that does not belong, null where only the total is off } */
export function whyWrong(board, way) {
    const kind = kindOf(board);
    if (kind) {
        const cell = way.find((each) => !kind.has(board.cells[each].value));
        return { line: `${board.cells[cell].text} ist ${kind.none}.`, cell };
    }
    const total = whole(totalOf(board, way)), target = whole(board.target);
    return { line: board.mode === 'sum' ? `Zusammen sind das ${total}, nicht ${target}.` : `Du kommst bei ${total} an, nicht bei ${target}.`, cell: null };
}

/** The pictures of a way being taken back to its start, and of a way being drawn, one cell at a time. */
export const takenBack = (way) => way.slice(1).map((_, index) => way.slice(0, way.length - 1 - index));
export const drawnOut = (way) => way.map((_, index) => way.slice(0, index + 1));
