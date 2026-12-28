// "Zahlenweg", pure rules. Numbers on stepping stones in a pond (pond.js; a small one to reckon on, a large one for the times-table rows); the child draws a way from
// the start (upper left) to the goal (lower right), from one stone to the next, never twice over a stone. The way is checked at the goal: the numbers
// on it must add up to the target, or all belong to one times-table row. Chance comes from the injected `random`.
import { PATH_BY_GRADE } from '../../data/curriculum.js';
import { PONDS } from '../../data/ponds.js';
import { integer, pick, weighted } from '../../tasks/chance.js';
import { neighboursOf, waysThrough } from './pond.js';

export const BOARDS = 5; // boards in a round
export const NEEDED = 4; // boards found to win
export const TRIES = 3; // ways a child may try on one board; after that the way is shown
// Reckoning ponds are small: a child has to find the way by adding, and there are about twelve ways to weigh up.
// In a pond of rows the child only has to know the row, so it can be larger.
export const POND_OF = { sum: 'small', signed: 'small', multiples: 'large' };
/** Of the exercise book: the chapter a way that was found counts for (src/tasks/chapters.js). */
export const CHAPTER_OF = { sum: 'math:plus', signed: 'math:minus', multiples: 'math:times' };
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

const levelOf = (grade) => PATH_BY_GRADE.findLast((level) => level.from <= (Math.round(Number(grade)) || 1)) ?? PATH_BY_GRADE[0];

/** The ponds of a round's boards: { stones: [[x, y]], box: how wide and high the pond is, near: the neighbours of every stone, ways: all from start to goal, looks: which picture each stone has }. */
export const ponds = Object.fromEntries(Object.entries(PONDS).map(([kind, { box, ponds: all }]) => [kind, all.map((stones) => {
    const near = neighboursOf(stones);
    let ways = null;
    return { stones, box, near, looks: looksOf(near), get ways() { ways ??= waysThrough(stones); return ways; } }; // only a pond that is played is asked for its ways
})]));

export const isNextTo = (a, b, pond) => pond.near[a].includes(b);

const sumOf = (cells, way) => way.reduce((sum, cell) => sum + cells[cell].value, 0);
const cellOf = (value, text = String(value)) => ({ value, text });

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
        const cells = Array.from({ length: count }, () => {
            const value = integer(random, 1, 9);
            return random() < 0.5 ? cellOf(value, `+${value}`) : cellOf(-value, `−${value}`);
        });
        const taken = cells.slice(1).reduce((sum, cell) => sum - Math.min(cell.value, 0), 0);
        cells[0] = cellOf(Math.max(20, Math.ceil(taken / 10) * 10));
        const target = sumOf(cells, way);
        return { cells, target, prompt: `Plus und minus: Finde einen Weg, der bei ${target} ankommt!` };
    },
    multiples(random, level, way, count) {
        const factor = integer(random, 2, 10);
        const other = () => { for (;;) { const value = integer(random, 1, factor * 10); if (value % factor) return value; } };
        const cells = Array.from({ length: count }, (_, cell) => cellOf(way.includes(cell) || random() < 0.2 ? factor * integer(random, 1, 10) : other()));
        return { cells, factor, target: null, prompt: `Geh nur über Zahlen aus der ${factor}er-Reihe!` };
    },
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
    return board.mode === 'multiples' ? way.every((cell) => board.cells[cell].value % board.factor === 0) : totalOf(board, way) === board.target;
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
 * One round, never the same pond twice in a row; many: its boards (one as a leg of a way); most: the largest number the class reckons with (tasks/reach.js), where there is one.
 * -> [{ mode, chapter, pond, cells: [{ value, text }], start, goal, target, factor?, most?, prompt, solution }]
 */
export function newRound({ grade, random, many = BOARDS, most = Infinity }) {
    const level = levelOf(grade), boards = [];
    while (boards.length < many) boards.push(newBoard(random, level, boards.at(-1)?.pond, most));
    return boards;
}

export const isWon = (found, needed = NEEDED) => found >= needed;

export const GOAL_LINE = `Schaffst du ${NEEDED} von ${BOARDS}?`;
export const lostLine = (found, name) => `${found} von ${BOARDS} Wegen gefunden. ${name} hat gern mit dir gespielt. Schaffst du ${NEEDED}?`;
export const triesLine = (left) => (left === 0 ? 'Alle Versuche benutzt' : `Noch ${left} ${left === 1 ? 'Versuch' : 'Versuche'}`);

/** Why a way to the goal is not the one asked for. -> { line, cell: the first number that does not belong, null where only the total is off } */
export function whyWrong(board, way) {
    if (board.mode === 'multiples') {
        const cell = way.find((each) => board.cells[each].value % board.factor !== 0);
        return { line: `${board.cells[cell].text} ist nicht in der ${board.factor}er-Reihe.`, cell };
    }
    const total = totalOf(board, way);
    return { line: board.mode === 'signed' ? `Du kommst bei ${total} an, nicht bei ${board.target}.` : `Zusammen sind das ${total}, nicht ${board.target}.`, cell: null };
}

/** The pictures of a way being taken back to its start, and of a way being drawn, one cell at a time. */
export const takenBack = (way) => way.slice(1).map((_, index) => way.slice(0, way.length - 1 - index));
export const drawnOut = (way) => way.map((_, index) => way.slice(0, index + 1));
