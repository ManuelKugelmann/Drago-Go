// "Reihen-Rutsch" (times-table ride), pure rules: which numbers appear, what they are worth and
// when a round is won. Chance comes from the injected `random`. What is collected is a row of the times tables
// (a number, 2 to 19) or, from class 5 on, a kind of numbers (KINDS: squares, later cubes and powers of two, then the terms of a sequence).
import { integer, pick } from '../../tasks/chance.js';
import { CUBE, POWER_OF_TWO, SQUARE } from '../number-kinds.js';
import { RIDE_KINDS, RIDE_SEQUENCES } from '../../data/ride.js';

export const ROWS = [2, 3, 4, 5, 6, 7, 8, 9, 10];
export const NEEDED = 6; // right numbers a won round needs at least
const RIGHT_PER_WRONG = 3; // and this many right ones for every wrong one
const FIRST_ROWS = [2, 5, 10]; // the rows grade 2 starts with
const LATER_ROWS = [3, 4, 5, 6, 7, 8, 9];
const LARGE_ROWS = [11, 12, 13, 14, 15, 16, 17, 18, 19]; // class 5 goes on with these (LehrplanPLUS)
export const SQUARES = 'squares', CUBES = 'cubes', TWOS = 'twos'; // no rows: kinds of numbers (number-kinds.js)
const LARGE_FROM = 5, NEWER_FROM = 8; // from class 8 on a ride starts with what came after the squares
const RAISED = '⁰¹²³⁴⁵⁶⁷⁸⁹', MINUS = '−';
const either = (random) => (integer(random, 0, 1) === 1 ? 1 : -1);

// A kind of numbers as a ride needs it. has, one, near: as in number-kinds.js. why(number): how a number of the kind is made; not(number): what is said of another.
function numbersOf(id, kind, sign, first, why) {
    return {
        ...RIDE_KINDS[id], has: kind.has, one: kind.one, near: kind.near, why, not: (number) => `${number} ist ${kind.none}.`,
        words: { sign, name: kind.name, example: `${first} … ${kind.largest}`, all: `die ${kind.name}`, some: kind.name, others: `die keine ${kind.name} sind` },
    };
}
// The terms of a sequence: `values` are the ones that hang on the hill, `near` deals numbers that look like one of them, `made` writes how a term is reckoned.
function sequenceOf(id, term, sign, values, has, near, made) {
    return {
        ...RIDE_KINDS[id], has, one: (random) => pick(random, values), near, why: (number) => `${number} = ${made(number)}`, not: (number) => `${number} gehört nicht zur Folge ${term}.`,
        words: { sign, name: term, example: `${values.slice(0, 3).join(', ')} … ${values.at(-1)}`, all: `die Zahlen der Folge ${term}`, some: `Zahlen der Folge ${term}`, others: `die nicht zur Folge ${term} gehören` },
    };
}
function lineOf({ times, plus }) { // times · n + plus
    const added = `${plus < 0 ? MINUS : '+'} ${Math.abs(plus)}`, values = Array.from({ length: 10 }, (_, index) => times * (index + 1) + plus);
    const near = (random) => { const value = pick(random, values), off = integer(random, 1, times - 1), other = value + either(random) * off; return other > 0 ? other : value + off; };
    return sequenceOf('line', `${times} · n ${added}`, `${times}n${added.replace(' ', '')}`, values, (number) => number > plus && (number - plus) % times === 0, near, (number) => `${times} · ${(number - plus) / times} ${added}`);
}
function growthOf({ first, base, terms }) { // first · baseⁿ
    const values = Array.from({ length: terms }, (_, index) => first * base ** (index + 1)), power = (number) => Math.round(Math.log(number / first) / Math.log(base));
    // one step of the row too far or too short, or halfway to the next term: all of them can be divided by `first`
    const near = (random) => { const step = base ** integer(random, 1, terms - 1); return first * (integer(random, 0, 1) ? step + either(random) : step + step / base); };
    return sequenceOf('growth', `${first} · ${base}ⁿ`, `${first}·${base}ⁿ`, values, (number) => values.includes(number), near, (number) => `${first} · ${base}${[...String(power(number))].map((digit) => RAISED[digit]).join('')}`);
}
const idOf = (sequence) => ('times' in sequence ? `line:${sequence.times}:${sequence.plus}` : `growth:${sequence.first}:${sequence.base}`);
const KINDS = {
    [SQUARES]: numbersOf(SQUARES, SQUARE, 'n²', '1, 4, 9', (number) => `${number} = ${Math.sqrt(number)} · ${Math.sqrt(number)}`),
    [CUBES]: numbersOf(CUBES, CUBE, 'n³', '1, 8, 27', (number) => `${number} = ${CUBE.root(number)} · ${CUBE.root(number)} · ${CUBE.root(number)}`),
    [TWOS]: numbersOf(TWOS, POWER_OF_TWO, '2ⁿ', '2, 4, 8', (number) => `${number} = 2${[...String(POWER_OF_TWO.power(number))].map((digit) => RAISED[digit]).join('')}`),
    ...Object.fromEntries(RIDE_SEQUENCES.map((sequence) => [idOf(sequence), 'times' in sequence ? lineOf(sequence) : growthOf(sequence)])),
};
/** The ids of the sequences (data/ride.js), as rowsFor() offers them. */
export const SEQUENCES = RIDE_SEQUENCES.map(idOf);
const CALM = 0.65; // the pace of what lies beyond the times tables: 153 takes a longer look than 56

const gradeNumber = (grade) => Math.round(Number(grade)) || 1;

/** What the signpost offers: the rows of the times tables; from class 5 on the larger rows and the kinds of numbers of the class, each once the class has had its chapter (closed: storage/learned.js). */
export function rowsFor(grade, closed = []) {
    const number = gradeNumber(grade);
    return number < LARGE_FROM ? ROWS : [...ROWS, ...LARGE_ROWS, ...Object.keys(KINDS).filter((id) => KINDS[id].from <= number && !closed.includes(KINDS[id].chapter))];
}

/** The row a round starts with; the child may pick another one. fresh (games/fresh.js): then it is seldom the row of last time. */
export function defaultRow(grade, random, fresh = null, closed = []) {
    const number = gradeNumber(grade);
    const beyond = number < LARGE_FROM ? [] : rowsFor(grade, closed).slice(ROWS.length), newer = beyond.filter((row) => KINDS[row]?.from >= NEWER_FROM);
    const rows = number <= 2 ? FIRST_ROWS : number < LARGE_FROM ? LATER_ROWS : number >= NEWER_FROM && newer.length ? newer : beyond;
    return fresh ? fresh.one(random, rows) : pick(random, rows);
}

/** How fast the ride is, 0..1: a number is in view for about 3 s in grade 2 and 2 s from grade 5 on; a larger row and the squares ride calmly. */
export function paceFor(grade, row = ROWS[0]) {
    const number = gradeNumber(grade);
    return !ROWS.includes(row) ? CALM : number <= 2 ? 0.55 : number === 3 ? 0.62 : number === 4 ? 0.7 : 0.85;
}

/** Of the exercise book (src/storage/chapters.js): where the numbers of a ride count. */
export const chapterOf = (row) => KINDS[row]?.chapter ?? 'math:times';

export const inRow = (number, row) => (KINDS[row] ? KINDS[row].has(number) : number % row === 0);

/** A number of the row: row · 1 … row · 10, or one of the kind. */
export function goodNumber(row, random) {
    return KINDS[row] ? KINDS[row].one(random) : row * integer(random, 1, 10);
}

/** A number next to the row but not in it. */
export function badNumber(row, random) {
    if (KINDS[row]) return KINDS[row].near(random);
    const sign = either(random);
    return row * integer(random, 1, 10) + sign * integer(random, 1, row - 1);
}

/** How a row is called: on the signs (sign, name, example) and in the dragon's lines (all of it, some of it, the others). */
export function wordsOf(row) {
    return KINDS[row] ? KINDS[row].words
        : { sign: `${row}er`, name: `${row}er-Reihe`, example: `${row}, ${row * 2}, ${row * 3} … ${row * 10}`, all: `die Zahlen der ${row}er-Reihe`, some: `Zahlen aus der ${row}er-Reihe`, others: `die nicht in der ${row}er-Reihe sind` };
}

/** What the child is told about a collected number. */
export function explain(number, row) {
    if (KINDS[row]) return inRow(number, row) ? KINDS[row].why(number) : KINDS[row].not(number);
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
