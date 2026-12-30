// Sums written down as at school, place under place, as data for sheet-drawing.js: the binding forms of written arithmetic in Bavaria (ISB, "Verbindliche Verfahren und Endformen des
// schriftlichen Rechnens"). Plus: a small 1 above the line; minus: a stroke in the upper number where one was unbundled, no carries below; times: a row for every place of the second
// number; dividing: step below step. Every sheet can be had half done, for the lessons. Pure.
//   { kind: 'written', columns, rows, cells: [[column, row, character, name]], small: [[column, row, digit]], strokes: [[left edge of a column, row]], lines: [[from, to, row]], here: [column, row] where one writes next, or null }
import { MINUS } from './notation.js';

const ALL = 99, CARRIED = 1.58, STROKE = 0.42, MINE = 'mine';
const long = (number) => String(number).length;
/** A number whose last digit stands in this column. */
const put = (number, last, row, name = '') => [...String(number)].map((digit, i, all) => [last - all.length + 1 + i, row, digit, name]);
/** So many of its digits, from the right. */
const putSome = (number, many, last, row) => put(number, last, row, MINE).slice(-many || long(number));
const sheet = (columns, rows, parts) => ({ kind: 'written', columns, rows, cells: [], small: [], strokes: [], lines: [], here: null, ...parts });
const power = (place) => 10 ** place;
const upTo = (many) => Array.from({ length: many }, (_, n) => n);

/** What is carried into a place (1: the tens) when a and b are added. */
export const carried = (a, b, place) => Number((a % power(place)) + (b % power(place)) >= power(place));
/** Whether a place (1: the tens) has to give one away when b is taken from a. */
export const gives = (a, b, place) => a % power(place) < b % power(place);

/** done: so many places of the result are written */
export function plusSheet(a, b, done = ALL) {
    const sum = a + b, last = long(sum), result = 2.72;
    return sheet(last + 1, result, {
        cells: [...put(a, last, 0), [0, 1, '+', ''], ...put(b, last, 1), ...(done ? putSome(sum, done, last, result) : [])],
        small: upTo(last).slice(1).filter((place) => place <= done && carried(a, b, place)).map((place) => [last - place, CARRIED, '1']),
        lines: [[0, last, 1.8]],
        here: done < last ? [last - done, result] : null,
    });
}

/** opened: up to this place the strokes stand there already */
export function minusSheet(a, b, done = ALL, opened = done) {
    const left = a - b, last = long(a), result = 2.4;
    return sheet(last + 1, result, {
        cells: [...put(a, last, 0), [0, 1.1, MINUS, ''], ...put(b, last, 1.1), ...(done ? putSome(left, done, last, result) : [])],
        strokes: upTo(last).slice(1).filter((place) => place <= opened && gives(a, b, place)).map((place) => [last - place + 1, STROKE]),
        lines: [[0, last, 1.45]],
        here: done < long(left) ? [last - done, result] : null,
    });
}

/** Times a number of one digit. */
export function timesSheet(a, b, done = ALL) {
    const all = a * b, last = long(a) + 1, result = 1.3;
    return sheet(last + 1, result, { cells: [...put(a, last - 2, 0), [last - 1, 0, '·', ''], ...put(b, last, 0), ...(done ? putSome(all, done, last, result) : [])], lines: [[0, last, 0.35]], here: done < long(all) ? [last - done, result] : null });
}

/** Times a number of two digits: first its tens, one place further to the left, then its ones. rows: so many of them stand there, 3: added up */
export function rowsSheet(a, b, rows = 3) {
    const tens = Math.floor(b / 10), ones = b % 10, last = long(a) + 2, ends = [[last - 1, 1.3], [last, 2.3], [last, 3.6]], numbers = [a * tens, a * ones, a * b];
    return sheet(last + 1, 3.6, { cells: [...put(a, last - 3, 0), [last - 2, 0, '·', ''], ...put(b, last, 0), ...numbers.slice(0, rows).flatMap((number, n) => put(number, ...ends[n], MINE))], lines: [[0, last, 0.35], ...(rows > 1 ? [[0, last, 2.65]] : [])], here: ends[rows] ?? null });
}

/** How a number is divided, digit by digit: -> [{ part: what is divided, times: how often it goes, product, left, place: of its last digit in the number }] */
export function divided(all, by) {
    const steps = [];
    let part = 0;
    for (const [place, digit] of [...String(all)].map(Number).entries()) {
        part = 10 * part + digit;
        if (part < by && !steps.length && place < long(all) - 1) continue;
        const times = Math.floor(part / by), product = times * by;
        steps.push({ part, times, product, left: part - product, place });
        part -= product;
    }
    return steps;
}

const DOWN = 2.3; // rows from one step to the next
/** written: how much of it stands there: three for every step, the digit of the result, its product, then what is left with the next digit beside it */
export function divideSheet(all, by, written = ALL) {
    const steps = divided(all, by), first = long(all) + 4, rest = steps.at(-1).left, digits = [...String(all)], full = written >= 3 * steps.length;
    const shown = steps.map((step, n) => ({ ...step, row: n * DOWN, found: written > 3 * n, multiplied: written > 3 * n + 1, taken: written > 3 * n + 2 })), minus = ({ product, place }) => place - long(product) + 1;
    const now = shown[Math.floor(written / 3)], next = now && [[first + shown.indexOf(now), 0], [now.place + 1, now.row + 1.1], [now.place + 1, now.row + DOWN]][written % 3];
    return sheet(first + steps.length + (rest ? 2.4 : 0), steps.length * DOWN, {
        cells: [
            ...put(all, digits.length, 0), [digits.length + 1, 0, ':', ''], [digits.length + 2, 0, String(by), ''], [digits.length + 3, 0, '=', ''],
            ...shown.flatMap(({ row, times, product, left, place, found, multiplied, taken }, n) => [
                ...(found ? [[first + n, 0, String(times), MINE]] : []),
                ...(multiplied ? [[minus({ product, place }), row + 1.1, MINUS, MINE], ...put(product, place + 1, row + 1.1, MINE)] : []),
                ...(taken ? [...put(left, place + 1, row + DOWN, MINE), ...(steps[n + 1] ? [[place + 2, row + DOWN, digits[place + 1], MINE]] : [])] : []),
            ]),
            ...(full && rest ? [[first + steps.length + 0.4, 0, 'R', MINE], [first + steps.length + 1.4, 0, String(rest), MINE]] : []),
        ],
        strokes: shown.filter(({ part, product, multiplied }) => multiplied && part % 10 < product % 10).map(({ row, place }) => [place + 1, row + STROKE]),
        lines: shown.filter(({ multiplied }) => multiplied).map((step) => [minus(step), step.place + 1, step.row + 1.45]),
        here: next ?? null,
    });
}
