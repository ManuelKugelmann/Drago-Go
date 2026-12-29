// "Reihen-Rutsch" (times-table ride), pure rules: which numbers appear, what they are worth and
// when a round is won. Chance comes from the injected `random`. What is collected is a row of the times tables
// (a number, 2 to 19) or, from class 5 on, the square numbers (SQUARES).
import { integer, pick } from '../../tasks/chance.js';
import { SQUARE } from '../number-kinds.js';

export const ROWS = [2, 3, 4, 5, 6, 7, 8, 9, 10];
export const NEEDED = 6; // right numbers a won round needs at least
export const PER_LAMP = 2; // so many numbers of the row count in the exercise book like one right answer
const RIGHT_PER_WRONG = 3; // and this many right ones for every wrong one
const FIRST_ROWS = [2, 5, 10]; // the rows grade 2 starts with
const LATER_ROWS = [3, 4, 5, 6, 7, 8, 9];
const LARGE_ROWS = [11, 12, 13, 14, 15, 16, 17, 18, 19]; // class 5 goes on with these (LehrplanPLUS)
export const SQUARES = 'squares'; // no row: the square numbers (number-kinds.js)
const POWERS = 'math:power', LARGE_FROM = 5;
const CALM = 0.65; // the pace of what lies beyond the times tables: 153 takes a longer look than 56

const gradeNumber = (grade) => Math.round(Number(grade)) || 1;

/** What the signpost offers: the rows of the times tables; from class 5 on the larger rows and, once the class has had powers (closed: storage/learned.js), the square numbers as well. */
export function rowsFor(grade, closed = []) {
    return gradeNumber(grade) < LARGE_FROM ? ROWS : [...ROWS, ...LARGE_ROWS, ...(closed.includes(POWERS) ? [] : [SQUARES])];
}

/** The row a round starts with; the child may pick another one. fresh (games/fresh.js): then it is seldom the row of last time. */
export function defaultRow(grade, random, fresh = null, closed = []) {
    const number = gradeNumber(grade);
    const rows = number <= 2 ? FIRST_ROWS : number < LARGE_FROM ? LATER_ROWS : rowsFor(grade, closed).slice(ROWS.length);
    return fresh ? fresh.one(random, rows) : pick(random, rows);
}

/** How fast the ride is, 0..1: a number is in view for about 3 s in grade 2 and 2 s from grade 5 on; a larger row and the squares ride calmly. */
export function paceFor(grade, row = ROWS[0]) {
    const number = gradeNumber(grade);
    return !ROWS.includes(row) ? CALM : number <= 2 ? 0.55 : number === 3 ? 0.62 : number === 4 ? 0.7 : 0.85;
}

/** Of the exercise book (src/storage/chapters.js): where the numbers of a ride count. */
export const chapterOf = (row) => (row === SQUARES ? POWERS : 'math:times');

export const inRow = (number, row) => (row === SQUARES ? SQUARE.has(number) : number % row === 0);

/** A number of the row: row · 1 … row · 10, or a square number. */
export function goodNumber(row, random) {
    return row === SQUARES ? SQUARE.one(random) : row * integer(random, 1, 10);
}

/** A number next to the row but not in it. */
export function badNumber(row, random) {
    if (row === SQUARES) return SQUARE.near(random);
    const sign = integer(random, 0, 1) === 1 ? 1 : -1;
    return row * integer(random, 1, 10) + sign * integer(random, 1, row - 1);
}

/** How a row is called: on the signs (sign, name, example) and in the dragon's lines (all of it, some of it, the others). */
export function wordsOf(row) {
    return row === SQUARES
        ? { sign: 'n²', name: 'Quadratzahlen', example: `1, 4, 9 … ${SQUARE.largest}`, all: 'die Quadratzahlen', some: 'Quadratzahlen', others: 'die keine Quadratzahlen sind' }
        : { sign: `${row}er`, name: `${row}er-Reihe`, example: `${row}, ${row * 2}, ${row * 3} … ${row * 10}`, all: `die Zahlen der ${row}er-Reihe`, some: `Zahlen aus der ${row}er-Reihe`, others: `die nicht in der ${row}er-Reihe sind` };
}

/** What the child is told about a collected number. */
export function explain(number, row) {
    if (row === SQUARES) return inRow(number, row) ? `${number} = ${Math.sqrt(number)} · ${Math.sqrt(number)}` : `${number} ist keine Quadratzahl.`;
    return inRow(number, row) ? `${number} = ${number / row} · ${row}` : `${number} ist nicht in der ${row}er-Reihe.`;
}

/**
 * Won: enough right numbers and few wrong ones. Riding along and collecting everything never wins;
 * jumping about at random wins about one ride in nine (tests/games-ride.test.mjs keeps an eye on it).
 */
export function isWon({ good, bad }, needed = NEEDED) {
    return good >= needed && bad * RIGHT_PER_WRONG <= good;
}

/** What the child is told at the end of a round that was not won: what to do better next time. */
export function advice({ good, bad }, row) {
    const { some, others } = wordsOf(row);
    return good < NEEDED ? `Sammle mindestens ${NEEDED} ${some}.` : `Spring über die Zahlen, ${others}.`;
}
