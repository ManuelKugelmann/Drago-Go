// "Sudoku", pure rules: every number stands once in each row, each column and each block. Some fields show a sum instead of their number.
// A board is only given out when the fields left empty can be found one after the other, each by one look: nobody has to guess, and the
// game can always say why it is this number. Chance comes from the injected `random`.
import { SUDOKU_BY_GRADE } from '../../data/sudoku.js';
import { shuffled, weighted } from '../../tasks/chance.js';
import { SUMS } from './sums.js';

const SHARE = 0.8; // of the fields to fill that must be right at the first try
const ROWS = { 4: 2, 6: 2 }; // rows of a block; it is as many columns wide as makes it whole
const TURNS = 60; // boards tried until so many fields can be left empty

/** The lines a field stands in: { row, column, block } -> the numbers of their fields */
export function linesOf(size, cell) {
    const row = Math.floor(cell / size), column = cell % size, high = ROWS[size], wide = size / high;
    const top = Math.floor(row / high) * high, left = Math.floor(column / wide) * wide, all = Array.from({ length: size }, (_, at) => at);
    return {
        row: all.map((at) => row * size + at),
        column: all.map((at) => at * size + column),
        block: all.map((at) => (top + Math.floor(at / wide)) * size + left + (at % wide)),
    };
}
const LINES = ['row', 'column', 'block'];

/** Where a number stands already in the lines of a field: 'row', 'column', 'block' or null */
export const clash = (size, filled, cell, value) => LINES.find((line) => linesOf(size, cell)[line].some((one) => one !== cell && filled[one] === value)) ?? null;
const fits = (size, filled, cell) => Array.from({ length: size }, (_, at) => at + 1).filter((value) => !clash(size, filled, cell, value));

/**
 * Why a field can only hold one number, by one look at the board, or null when that cannot be seen yet.
 * -> { value, by: 'last' (all others of its line are there) | 'only' (all others stand in its three lines) | 'place' (it fits nowhere else in its line), line }
 */
export function reasonFor(size, filled, cell) {
    const lines = linesOf(size, cell), all = fits(size, filled, cell);
    if (all.length === 1) {
        const last = LINES.find((line) => lines[line].every((one) => one === cell || filled[one] !== null));
        return last ? { value: all[0], by: 'last', line: last } : { value: all[0], by: 'only', line: null };
    }
    for (const line of ['block', 'row', 'column']) {
        const here = all.find((value) => lines[line].every((one) => one === cell || filled[one] !== null || clash(size, filled, one, value)));
        if (here) return { value: here, by: 'place', line };
    }
    return null;
}

const EASE = ['last', 'only', 'place'];
/** The empty field that is found most easily now, sums first. -> cell or -1 */
export function nextCell({ size, sums }, filled) {
    const open = filled.flatMap((value, cell) => (value === null ? [cell] : [])), sum = open.find((cell) => sums[cell]);
    if (sum !== undefined) return sum;
    const seen = open.map((cell) => ({ cell, at: EASE.indexOf(reasonFor(size, filled, cell)?.by) })).filter(({ at }) => at >= 0);
    return seen.sort((a, b) => a.at - b.at)[0]?.cell ?? -1;
}

/** Can all empty fields be found by looking, one after the other? */
export function solvable(size, start) {
    let filled = start;
    while (filled.includes(null)) {
        const cell = filled.findIndex((value, one) => value === null && reasonFor(size, filled, one));
        if (cell < 0) return false;
        filled = filled.with(cell, reasonFor(size, filled, cell).value);
    }
    return true;
}

/** A full board: a plain one whose numbers, rows and columns are mixed within their blocks. */
export function fullBoard(random, size) {
    const high = ROWS[size], wide = size / high, names = shuffled(random, Array.from({ length: size }, (_, at) => at + 1));
    const mixed = (count, each) => shuffled(random, [...Array(count).keys()]).flatMap((group) => shuffled(random, [...Array(each).keys()]).map((one) => group * each + one));
    const rows = mixed(size / high, high), columns = mixed(size / wide, wide);
    return rows.flatMap((row) => columns.map((column) => names[((row % high) * wide + Math.floor(row / high) + column) % size]));
}

/** The kinds of sums of a grade without those the class has not had; closed: ids of topics (src/storage/learned.js). */
export function kindsFor(grade, closed = []) {
    const number = Math.round(Number(grade)) || 1, row = SUDOKU_BY_GRADE.findLast(({ from }) => from <= number) ?? SUDOKU_BY_GRADE[0];
    const open = Object.fromEntries(Object.entries(row.kinds).filter(([kind]) => !closed.includes(`math:${kind}`)));
    return { ...row, kinds: Object.keys(open).length ? open : { minus: 1 } };
}

function sumFor(random, { kinds, to }, value, taken) {
    for (let turn = 0; ; turn++) {
        const kind = turn > 60 ? 'minus' : weighted(random, kinds), sum = SUMS[kind](random, value, to);
        if (sum && (turn > 30 || !taken.has(sum.text))) return { ...sum, kind };
    }
}

/** One board. -> { size, solution: [number], given: [number or null], sums: [sum or null] }; the fields with neither are empty. */
export function newBoard(random, { size, sums: many, empty }, plan) {
    let best = null;
    for (let turn = 0; turn < TURNS && (best?.open.length ?? 0) < empty; turn++) {
        const solution = fullBoard(random, size);
        let filled = solution;
        const open = [];
        for (const cell of shuffled(random, [...solution.keys()])) {
            if (open.length === empty) break;
            const without = filled.with(cell, null);
            if (solvable(size, without)) { filled = without; open.push(cell); }
        }
        if (open.length > (best?.open.length ?? -1)) best = { solution, open };
    }
    const { solution, open } = best, sums = Array(size * size).fill(null), taken = new Set();
    for (const cell of shuffled(random, [...solution.keys()].filter((one) => !open.includes(one))).slice(0, many)) {
        sums[cell] = sumFor(random, plan, solution[cell], taken);
        taken.add(sums[cell].text);
    }
    return { size, solution, sums, given: solution.map((value, cell) => (open.includes(cell) || sums[cell] ? null : value)) };
}

/** The chapter of the exercise book a sum belongs to. */
export const chapterOf = ({ kind }) => `math:${kind === 'tens' ? 'timesTens' : kind}`;

/** One round. -> [board] */
export function newRound({ grade, random, closed = [] }) {
    const plan = kindsFor(grade, closed);
    return plan.boards.map((board) => newBoard(random, board, plan));
}

export const toFill = (round) => round.reduce((sum, { given }) => sum + given.filter((value) => value === null).length, 0);
export const neededOf = (all) => Math.ceil(all * SHARE);
export const isWon = (right, all) => right >= neededOf(all);
