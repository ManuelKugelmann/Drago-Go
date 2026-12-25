// "Reihen-Rutsch" (times-table ride), pure rules: which numbers appear, what they are worth and
// when a round is won. Chance comes from the injected `random`.
import { integer, pick } from '../../tasks/chance.js';

export const ROWS = [2, 3, 4, 5, 6, 7, 8, 9, 10];
export const NEEDED = 6; // right numbers a won round needs at least
const RIGHT_PER_WRONG = 3; // and this many right ones for every wrong one
export const KINDS = ['boost', 'star']; // what a right number gives: a burst of speed, or points

export const COIN_POINTS = 10;
export const CHECKPOINT_POINTS = 25;
const STAR_POINTS = 50;
const FIRST_ROWS = [2, 5, 10]; // the rows grade 2 starts with

const gradeNumber = (grade) => Math.round(Number(grade)) || 1;

const LATER_ROWS = [3, 4, 5, 6, 7, 8, 9];

/** The row a round starts with; the child may pick another one. fresh (games/fresh.js): then it is seldom the row of last time. */
export function defaultRow(grade, random, fresh = null) {
    const rows = gradeNumber(grade) <= 2 ? FIRST_ROWS : LATER_ROWS;
    return fresh ? fresh.one(random, rows) : pick(random, rows);
}

/** How fast the ride is, 0..1: a number is in view for about 3 s in grade 2 and 2 s from grade 5 on. */
export function paceFor(grade) {
    const number = gradeNumber(grade);
    return number <= 2 ? 0.55 : number === 3 ? 0.62 : number === 4 ? 0.7 : 0.85;
}

export const inRow = (number, row) => number % row === 0;

/** A number of the row: row · 1 … row · 10. */
export function goodNumber(row, random) {
    return row * integer(random, 1, 10);
}

/** A number next to the row but not in it. */
export function badNumber(row, random) {
    const sign = integer(random, 0, 1) === 1 ? 1 : -1;
    return row * integer(random, 1, 10) + sign * integer(random, 1, row - 1);
}

/** What the child is told about a collected number. */
export function explain(number, row) {
    return inRow(number, row) ? `${number} = ${number / row} · ${row}` : `${number} ist nicht in der ${row}er-Reihe.`;
}

/** Points for a right "star" number; several right ones in a row are worth more. */
export function starPoints(streak) {
    return STAR_POINTS * Math.min(Math.max(streak, 1), 10);
}

/**
 * Won: enough right numbers and few wrong ones. Riding along and collecting everything never wins;
 * jumping about at random wins about one ride in nine (tests/games-ride.test.mjs keeps an eye on it).
 */
export function isWon({ good, bad }) {
    return good >= NEEDED && bad * RIGHT_PER_WRONG <= good;
}

/** What the child is told at the end of a round that was not won: what to do better next time. */
export function advice({ good, bad }, row) {
    return good < NEEDED
        ? `Sammle mindestens ${NEEDED} Zahlen aus der ${row}er-Reihe.`
        : `Spring über die Zahlen, die nicht in der ${row}er-Reihe sind.`;
}
