// "Verliebte Zahlen", pure rules: two numbers are in love when together they make the target (10, 20, 100 …; 0 and 1 from class 5 on).
// A board is { target, stones: [number], texts: [what is written on each stone], heart: what is written in the heart, chapter: where it counts in the
// exercise book, from class 5 on } with a partner for every stone. Where the couples make 1 the numbers are hundredths, written as the board's `writes` say: as a comma number, a fraction or percent.
// Chance comes from the injected `random`.
import { LOVERS_BY_GRADE, LOVERS_RANGE, RANGE_TOPIC, LOVERS_CHAPTER } from '../../data/lovers.js';
import { shuffled } from '../../tasks/chance.js';
import { MINUS, decimal, whole } from '../../tasks/notation.js';
import { createFresh } from '../fresh.js';

export const PAIRS = 6; // pairs on a board (4 x 3 stones)
/** Whether a pair found now counts in the exercise book: only while half of the stones are still there. The last ones are found without reckoning. */
export const isReckoned = (game) => game.gone.length < PAIRS;
export const WRONG_ALLOWED = 4; // wrong pairs in a whole round that still count as won

const rowFor = (rows, grade) => rows.findLast((row) => row.from <= grade) ?? rows[0];

/**
 * Which boards a grade can get, one list for every board of a round. closed: ids of topics the class has not had yet (src/storage/learned.js).
 * With this year's larger numbers closed only boards within the numbers of the grade below are left; a board that needs a topic of its own waits for it.
 * A spare board (data/lovers.js) is only dealt where no other one is open.
 */
export function boardsFor(grade, closed = []) {
    const { boards } = rowFor(LOVERS_BY_GRADE, grade);
    const most = closed.includes(RANGE_TOPIC) ? rowFor(LOVERS_RANGE, grade - 1).most : Infinity;
    const open = (board) => board.target <= most && ![board.needs].flat().some((topic) => closed.includes(topic));
    const first = (list) => { const main = list.filter((board) => !board.spare); return main.length ? main : list; }, known = first(boards.flat().filter(open));
    return boards.map((list) => { const fits = list.filter(open); return fits.length ? first(fits) : known; });
}

const shared = (a, b) => (b ? shared(b, a % b) : a); // the largest number both can be divided by
// How hundredths are written on a stone.
const WRITTEN = {
    decimal,
    percent: (hundredths) => `${hundredths}\u00a0%`,
    fraction: (hundredths) => (hundredths % 100 ? `${hundredths / shared(hundredths, 100)}/${100 / shared(hundredths, 100)}` : String(hundredths / 100)),
};

/**
 * One board: PAIRS pairs that make the target, as different as the target allows, the stones mixed. from: the smallest stone, where it is not the step
 * (below 0; a couple with a 0 in it is left out). writes: how the hundredths of a board that makes 1 are written; the two of a couple differently where there is more than one way.
 */
export function newBoard({ target, step, from = step, writes, chapter }, random, fresh = createFresh()) {
    const smaller = [];
    for (let n = from; n <= target / 2; n += step) if (n && target - n) smaller.push(n);
    const pool = [];
    while (pool.length < PAIRS) pool.push(...fresh.take(random, smaller, PAIRS - pool.length, (n) => `${n}+${target - n}`));
    const couple = (n) => {
        const [first, second = first] = writes ? shuffled(random, writes).map((way) => WRITTEN[way]) : [whole];
        return [{ value: n, text: first(n) }, { value: target - n, text: second(target - n) }];
    };
    const stones = shuffled(random, pool.flatMap(couple));
    return { target, heart: writes ? '1' : whole(target), ...(writes && { writes }), ...(chapter && { chapter }), stones: stones.map((stone) => stone.value), texts: stones.map((stone) => stone.text) };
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
 * How the stones at `a` and `b` and what they make together are said: "5", "(−15)", "−10"; "1/4", "0,5", "0,75". Hundredths make a comma number
 * where the wall has comma numbers, else a fraction: nothing is said in a writing the wall does not show.
 */
/** The sum the child reckons for the stone at `a`, as a task would write it ("30 + ? = 100"); none where the stones are written as fractions, per cent or decimals. */
export const sumOf = (board, a) => (board.writes ? '' : `${board.stones[a]} + ? = ${board.target}`);

export function saidOf(board, a, b) {
    const sum = board.stones[a] + board.stones[b], second = board.texts[b];
    const written = !board.writes ? whole : board.writes.includes('decimal') ? decimal : WRITTEN[board.writes[0]];
    return { first: board.texts[a], second: second.startsWith(MINUS) ? `(${second})` : second, sum: written(sum) };
}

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
/** Of the exercise book: where a pair of this board counts. */
export const chapterOf = (board) => board.chapter ?? LOVERS_CHAPTER;
