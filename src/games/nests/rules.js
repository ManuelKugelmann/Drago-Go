// "Zahlennester", pure rules: a square board on which every number lies once in each row and each column. The cells belong to
// nests, and every nest comes to its number when its cells are added (or multiplied, taken away, divided).
// A board is only given out when look() gets to its end: then there is one solution, and nobody has to guess.
// Chance comes from the injected `random`.
import { NESTS_BY_GRADE } from '../../data/nests.js';
import { pick, shuffled, weighted } from '../../tasks/chance.js';

export const TIPS = 2; // more tips than this and the round is not won
const TURNS = 400; // boards drawn until one is as hard as wanted
export const TINTS = 6; // colours of the nests
const SPARE = 1; // cells more than planned that may stay alone: a board does not always come out even

const RESULT = {
    plus: (values) => values.reduce((sum, value) => sum + value, 0),
    times: (values) => values.reduce((product, value) => product * value, 1),
    minus: (values) => Math.max(...values) - Math.min(...values),
    divide: (values) => { const share = Math.max(...values) / Math.min(...values); return Number.isInteger(share) ? share : NaN; },
};
export const resultOf = (kind, values) => RESULT[kind](values);

const same = (size, a, b) => a !== b && (Math.floor(a / size) === Math.floor(b / size) || a % size === b % size);
const besides = (size, cell) => [cell % size ? cell - 1 : -1, cell % size < size - 1 ? cell + 1 : -1, cell - size, cell + size].filter((one) => one >= 0 && one < size * size);

/** The boards of a round for a grade. closed: ids of topics the class has not had yet (src/storage/learned.js). */
export function boardsFor(grade, closed = []) {
    const number = Math.round(Number(grade)) || 1;
    const row = NESTS_BY_GRADE.findLast(({ from }) => from <= number) ?? NESTS_BY_GRADE[0];
    return row.boards.map(({ without = {}, ...board }) => Object.entries(without).reduce((now, [topic, less]) => (closed.includes(topic) ? { ...now, ...less } : now), board));
}

/** A square of numbers, each once in every row and column. */
function square(random, numbers) {
    const size = numbers.length, rows = shuffled(random, [...numbers.keys()]), columns = shuffled(random, [...numbers.keys()]), names = shuffled(random, numbers);
    return Array.from({ length: size * size }, (_, cell) => names[(rows[Math.floor(cell / size)] + columns[cell % size]) % size]);
}

/** The board cut into nests of two or three cells; `single` cells stay alone. */
function cut(random, size, { large, single }) {
    const alone = new Set(shuffled(random, Array.from({ length: size * size }, (_, cell) => cell)).slice(0, single));
    const nests = [...alone].map((cell) => [cell]), taken = new Set(alone);
    for (const start of shuffled(random, Array.from({ length: size * size }, (_, cell) => cell))) {
        if (taken.has(start)) continue;
        const nest = [start], most = random() < large ? 3 : 2;
        taken.add(start);
        while (nest.length < most) {
            const next = nest.flatMap((cell) => besides(size, cell)).filter((cell) => !taken.has(cell));
            if (!next.length) break;
            nest.push(pick(random, next));
            taken.add(nest.at(-1));
        }
        nests.push(nest);
    }
    return nests;
}

function named(random, kinds, cells, solution) {
    const values = cells.map((cell) => solution[cell]);
    if (cells.length === 1) return { cells, kind: 'open', target: values[0] };
    const fits = Object.fromEntries(Object.entries(kinds).filter(([kind]) => (kind !== 'minus' && kind !== 'divide') || (cells.length === 2 && (kind === 'minus' || resultOf(kind, values) > 1))));
    const kind = Object.keys(fits).length ? weighted(random, fits) : 'plus';
    return { cells, kind, target: resultOf(kind, values) };
}

/** Every way to fill a nest so that it comes to its number, beside what lies in the rows and columns. -> [[value]] */
function ways({ size, numbers }, { cells, kind, target }, filled) {
    const found = [];
    const fill = (at, values) => {
        if (at === cells.length) { if (resultOf(kind, values) === target) found.push(values); return; }
        const cell = cells[at];
        for (const value of filled[cell] !== null ? [filled[cell]] : numbers) {
            const taken = filled.some((other, one) => other === value && same(size, cell, one)) || values.some((other, one) => other === value && same(size, cells[one], cell));
            if (!taken) fill(at + 1, [...values, value]);
        }
    };
    fill(0, []);
    return found;
}

/**
 * What can be found by one look at the board: the cells whose nest leaves one number only, and those that are the last place for a
 * number in their row or column. -> Map cell -> number
 */
export function look(board, filled) {
    const { size, numbers, nests } = board, seen = new Map();
    for (const nest of nests) {
        if (nest.cells.every((cell) => filled[cell] !== null)) continue;
        const all = ways(board, nest, filled);
        nest.cells.forEach((cell, at) => { if (filled[cell] === null && new Set(all.map((way) => way[at])).size === 1) seen.set(cell, all[0][at]); });
    }
    for (let n = 0; n < size; n++) {
        for (const line of [Array.from({ length: size }, (_, k) => n * size + k), Array.from({ length: size }, (_, k) => k * size + n)]) {
            for (const number of numbers) {
                if (line.some((cell) => filled[cell] === number)) continue;
                const places = line.filter((cell) => filled[cell] === null && !filled.some((other, one) => other === number && same(size, cell, one)));
                if (places.length === 1) seen.set(places[0], number);
            }
        }
    }
    return seen;
}

/** How many looks a board takes until it is full; null where looking is not enough. */
export function looksOf(board) {
    let filled = laid(board), count = 0;
    while (filled.includes(null)) {
        const seen = look(board, filled);
        if (!seen.size) return null;
        for (const [cell, value] of seen) filled = filled.with(cell, value);
        count += 1;
    }
    return count;
}

/** One board. -> { size, numbers, fractions, nests: [{ cells, kind, target }], solution: [number], looks } */
export function newBoard(random, plan) {
    const { numbers, kinds, single, looks: [least, most], fractions = false } = plan, size = numbers.length;
    let nearest = null;
    for (let turn = 0; turn < TURNS || !nearest; turn++) {
        const solution = square(random, numbers), cells = cut(random, size, plan);
        if (cells.filter(({ length }) => length === 1).length > single + SPARE) continue;
        const board = { size, numbers, fractions, nests: cells.map((nest) => named(random, kinds, nest, solution)), solution }, looks = looksOf(board);
        if (looks === null) continue;
        const off = Math.max(least - looks, looks - most, 0);
        if (!nearest || off < nearest.off) nearest = { board: { ...board, looks }, off };
        if (!off) break;
    }
    return nearest.board;
}

/** One round. -> [board] */
export const newRound = ({ grade, random, closed = [] }) => boardsFor(grade, closed).map((plan) => newBoard(random, plan));

/** The board as it lies at the start: the open cells filled, the others null. */
export const laid = ({ size, nests }) => nests.reduce((cells, { cells: [cell], kind, target }) => (kind === 'open' ? cells.with(cell, target) : cells), Array(size * size).fill(null));

/** What a nest comes to with these cells. -> 'open' while a cell is empty, 'right' or 'wrong' */
export function stateOf({ cells, kind, target }, filled) {
    const values = cells.map((cell) => filled[cell]);
    if (values.includes(null)) return 'open';
    return kind === 'open' || resultOf(kind, values) === target ? 'right' : 'wrong';
}

/** Cells that hold a number twice in a row or column. -> Set of cells */
export function twice(size, filled) {
    const found = new Set();
    filled.forEach((value, cell) => { if (value !== null && filled.some((other, at) => other === value && same(size, cell, at))) found.add(cell); });
    return found;
}

export const isSolved = ({ size, nests }, filled) => !filled.includes(null) && !twice(size, filled).size && nests.every((nest) => stateOf(nest, filled) === 'right');

/** The cell a tip shows: one that is wrong, else one that can be found by a look. */
export function tipFor(board, filled) {
    const { solution } = board;
    const wrong = filled.findIndex((value, cell) => value !== null && value !== solution[cell]);
    if (wrong >= 0) return wrong;
    const empty = filled.flatMap((value, cell) => (value === null ? [cell] : []));
    if (!empty.length) return -1;
    return [...look(board, filled).keys()][0] ?? empty[0];
}

export const isWon = (tips) => tips <= TIPS;

/** Which of the few colours each nest gets, so that nests side by side differ. -> [index of the colour] */
export function tintsOf({ size, nests }) {
    const nestOf = Array(size * size), tints = [];
    nests.forEach(({ cells }, index) => cells.forEach((cell) => { nestOf[cell] = index; }));
    const near = nests.map(({ cells }) => [...new Set(cells.flatMap((cell) => besides(size, cell)).map((cell) => nestOf[cell]))]);
    // one after the other; where no colour is left, the nest before takes another one
    const paint = (index) => index === nests.length || Array.from({ length: TINTS }, (_, turn) => (index + turn) % TINTS).some((tint) => {
        if (near[index].some((other) => other < index && tints[other] === tint)) return false;
        tints[index] = tint;
        return paint(index + 1);
    });
    paint(0);
    return tints;
}
