// "Verliebte Zahlen", pure rules: two numbers are in love when together they make the target (10, 20, 100 …).
// A board is { target, stones: [number] } with a partner for every stone. Chance comes from the injected `random`.
import { LOVERS_BY_GRADE, LOVERS_RANGE, RANGE_TOPIC } from '../../data/lovers.js';
import { shuffled } from '../../tasks/chance.js';
import { createFresh } from '../fresh.js';

export const PAIRS = 6; // pairs on a board (4 x 3 stones)
export const WRONG_ALLOWED = 4; // wrong pairs in a whole round that still count as won

const rowFor = (rows, grade) => rows.findLast((row) => row.from <= grade) ?? rows[0];

/**
 * Which boards a grade can get, one list for every board of a round. closed: ids of topics the class has not had yet (src/storage/learned.js).
 * With this year's larger numbers closed only boards within the numbers of the grade below are left; a board that needs a topic of its own waits for it.
 */
export function boardsFor(grade, closed = []) {
    const { boards } = rowFor(LOVERS_BY_GRADE, grade);
    const most = closed.includes(RANGE_TOPIC) ? rowFor(LOVERS_RANGE, grade - 1).most : Infinity;
    const open = (board) => board.target <= most && !closed.includes(board.needs), known = boards.flat().filter(open);
    return boards.map((list) => { const fits = list.filter(open); return fits.length ? fits : known; });
}

/** One board: PAIRS pairs that make the target, as different as the target allows, the stones mixed. */
export function newBoard({ target, step }, random, fresh = createFresh()) {
    const smaller = [];
    for (let n = step; n <= target / 2; n += step) smaller.push(n);
    const pool = [];
    while (pool.length < PAIRS) pool.push(...fresh.take(random, smaller, PAIRS - pool.length, (n) => `${n}+${target - n}`));
    const stones = pool.flatMap((n) => [n, target - n]);
    return { target, stones: shuffled(random, stones) };
}

export function newRound({ grade, random, fresh = createFresh(), closed = [] }) {
    const boards = [];
    for (const list of boardsFor(grade, closed)) { // no board twice in a round
        const others = list.filter((one) => !boards.includes(one));
        boards.push(fresh.one(random, others.length ? others : list, ({ target, step }) => `${target} by ${step}`));
    }
    return { boards: boards.map((board) => newBoard(board, random, fresh)), current: 0, gone: [], wrong: 0, done: false };
}

export const isPair = (board, a, b) => a !== b && board.stones[a] + board.stones[b] === board.target;

/**
 * The child chose the stones at `a` and `b` of the current board.
 * -> { state, result: 'none' | 'wrong' | 'pair' | 'board' | 'round' }  (board: the board is cleared; round: it was the last)
 */
export function choose(state, a, b) {
    const board = state.boards[state.current];
    const free = (index) => Number.isInteger(index) && index >= 0 && index < board.stones.length && !state.gone.includes(index);
    if (state.done || a === b || !free(a) || !free(b)) return { state, result: 'none' };
    if (!isPair(board, a, b)) return { state: { ...state, wrong: state.wrong + 1 }, result: 'wrong' };
    const gone = [...state.gone, a, b];
    if (gone.length < board.stones.length) return { state: { ...state, gone }, result: 'pair' };
    const last = state.current === state.boards.length - 1;
    return { state: { ...state, gone: last ? gone : [], current: last ? state.current : state.current + 1, done: last }, result: last ? 'round' : 'board' };
}

export const isWon = (state) => state.done && state.wrong <= WRONG_ALLOWED;
