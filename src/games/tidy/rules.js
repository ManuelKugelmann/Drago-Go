// "Aufräumhöhle", pure: shelves with gaps, and crates of which each shows only its number. How wide a crate is shows when it stands there: too wide sticks
// out, too narrow leaves a gap. Chance is injected.
import { TIDY_BY_GRADE } from '../../data/tidy.js';
import { integer, pick, shuffled } from '../../tasks/chance.js';
import { whole as grouped } from '../../tasks/notation.js';

/** So many gaps in a round, so many of them have to be filled at the first go; how they lie on the three shelves. */
export const ALL = 10, NEEDED = 8;
const GAPS = [3, 3, 4];
const TRIES = 200;
const LEAST = 0.12; // no crate on a board of a length is shorter than about this share of it: a finger has to find its gap, and a number its room

const shared = (a, b) => (b ? shared(b, a % b) : a); // the largest number both can be divided by
const FORMS = {
    decimal: (value) => (value / 100).toLocaleString('de-DE'),
    twelfths: (value) => (value === 12 ? '1' : `${value}/12`),
    shortened: (value) => { const by = shared(value, 24); return by === 24 ? `${value / 24}` : `${value / by}/${24 / by}`; }, // 24 places, every number of them as a fraction that cannot be shortened
    percent: (value) => `${value}\u00a0%`,
};
/** How a number is written on a crate or a board. */
export const written = (value, form) => (FORMS[form] ?? grouped)(value);

/** The three shelves a grade gets. closed: ids of topics the class has not had yet (src/storage/learned.js). */
export function plansFor(grade, closed = []) {
    const row = TIDY_BY_GRADE.findLast(({ from }) => grade >= from) ?? TIDY_BY_GRADE[0];
    return row.shelves.map((plan) => (plan.needs && closed.includes(plan.needs) ? plan.else : plan));
}

/** `count` whole numbers from least to most, all different while that is possible, that make `total`; null when there are none. */
function split(random, total, count, least, most) {
    for (let n = 0; n < TRIES; n++) {
        const parts = [];
        let left = total;
        for (let k = count - 1; k > 0; k--) {
            const from = Math.max(least, left - k * most), to = Math.min(most, left - k * least);
            if (from > to) break;
            parts.push(integer(random, from, to));
            left -= parts.at(-1);
        }
        if (parts.length === count - 1 && left >= least && left <= most && (n > TRIES / 2 || new Set([...parts, left]).size === count)) return shuffled(random, [...parts, left]);
    }
    return null;
}

/** The boards of a shelf in rows: all as wide as each other, about as wide as all together are high, so the shelf fills an upright window. */
function rowsShelf(random, { rows, places: [least, most] }, gaps) {
    for (let n = 0; n < TRIES; n++) {
        const all = shuffled(random, rows).slice(0, 3), high = all.reduce((sum, one) => sum + one, 0);
        const wide = Math.max(2 * least + 1, Math.min(2 * most, Math.round(high * (0.95 + 0.3 * random()))));
        const boards = all.map((one) => {
            const from = Math.ceil(wide / most), to = Math.min(4, Math.floor(wide / least));
            const parts = to < 2 ? null : split(random, wide, Math.max(2, Math.min(to, Math.max(from, integer(random, 2, 3)))), least, most);
            return parts && { rows: one, crates: parts.map((places) => ({ places, value: one * places, gap: false })) };
        });
        if (boards.some((board) => !board)) continue;
        const values = open(random, boards, gaps);
        if (values) return { kind: 'rows', wide, boards };
    }
    throw new Error('no shelf in rows');
}
/** Takes crates out of the boards, one of each at least, never all of a board, no number twice. -> were there enough? */
function open(random, boards, gaps) {
    const taken = new Set(), take = (board) => {
        if (board.crates.filter((one) => !one.gap).length < 2) return false;
        const free = shuffled(random, board.crates.filter((one) => !one.gap && !taken.has(one.value)))[0];
        if (!free) return false;
        free.gap = true;
        taken.add(free.value);
        return true;
    };
    if (!boards.every(take)) return false;
    for (let left = gaps - boards.length; left > 0; left--) if (!shuffled(random, boards).some(take)) return false;
    return true;
}

/** Boards as long as a number, with one crate missing on each. */
function wholeShelf(random, { whole, step, parts, form }, gaps) {
    for (let n = 0; n < TRIES; n++) {
        const lengths = Array.from({ length: gaps }, () => pick(random, whole)), taken = new Set();
        const boards = lengths.map((length) => {
            const all = length / step, least = Math.max(1, Math.round(all * LEAST)), steps = split(random, all, parts, least, all - (parts - 1) * least), values = steps?.map((one) => one * step), at = values ? integer(random, 0, parts - 1) : 0;
            if (!values || taken.has(values[at])) return null;
            taken.add(values[at]);
            return { rows: 1, whole: length, crates: values.map((value, i) => ({ places: value, value, gap: i === at })) };
        });
        if (boards.every(Boolean)) return { kind: 'whole', wide: Math.max(...lengths), form, step, boards };
    }
    throw new Error('no shelf of a length');
}

/** Numbers that nearly fit: one place too many or too few, a row more or less, two digits changed over. */
function nearly(shelf, { board, crate }) {
    const { rows } = shelf.boards[board], { places, value } = shelf.boards[board].crates[crate];
    if (shelf.kind === 'rows') return [rows * (places + 1), rows * (places - 1), (rows + 1) * places, (rows - 1) * places].filter((one) => one > 1);
    const { whole } = shelf.boards[board], { step } = shelf, turned = value >= 10 && value < 100 ? Number([...String(value)].reverse().join('')) : 0;
    return [value + step, value - step, value + 10 * step, value - 10 * step, turned].filter((one) => one > 0 && one < whole && one % step === 0);
}

/**
 * -> { kind, wide: places on its widest board, form, boards: [{ rows, whole, crates: [{ places, value, gap }] }], gaps: [{ board, crate, value }],
 *      loose: [{ value }] the crates on the floor: one for every gap and one or two too many, mixed }
 */
function newShelf(random, plan, count) {
    const shelf = (plan.kind === 'rows' ? rowsShelf : wholeShelf)(random, plan, count);
    const gaps = shelf.boards.flatMap(({ crates }, board) => crates.flatMap(({ gap, value }, crate) => (gap ? [{ board, crate, value }] : [])));
    const fit = new Set(gaps.map((one) => one.value)), others = [...new Set(gaps.flatMap((gap) => nearly(shelf, gap)))].filter((one) => !fit.has(one));
    const more = shuffled(random, others).slice(0, count > 3 ? 1 : integer(random, 1, 2));
    return { ...shelf, gaps, loose: shuffled(random, [...fit, ...more]).map((value) => ({ value })) };
}
export const newRound = ({ grade, random, closed = [] }) => plansFor(grade, closed).map((plan, i) => newShelf(random, plan, GAPS[i]));

/** A crate is put into a gap. -> { right, places: how wide it stands there (not always whole), and the numbers for the words about it } */
export function put(shelf, gap, value) {
    const { rows, whole, crates } = shelf.boards[gap.board], { places } = crates[gap.crate], right = value === gap.value, write = (one) => written(one, shelf.form);
    if (shelf.kind === 'rows') return { right, places: value / rows, says: { rows, places, value, needs: value % rows ? 0 : value / rows } };
    const stands = crates.filter((one) => !one.gap).map((one) => one.value);
    return { right, places: value, says: { stands: stands.map(write), value: write(value), sum: write(stands.reduce((sum, one) => sum + one, value)), whole: write(whole) } };
}

/** The size of the shelf in a window, px. -> { unit: a place, high: of every board } ; boards of a length are as high as the window has room, crates in rows are true to size. */
export function sizeOf(shelf, width, height, between) {
    const free = height - shelf.boards.length * between;
    if (shelf.kind === 'rows') {
        const unit = Math.min(width / shelf.wide, free / shelf.boards.reduce((sum, { rows }) => sum + rows, 0));
        return { unit, high: shelf.boards.map(({ rows }) => rows * unit) };
    }
    return { unit: width / shelf.wide, high: shelf.boards.map(() => Math.min(96, free / shelf.boards.length)) };
}

/** How near a point is to a box, 0 inside. */
export const awayFrom = ({ left, top, right, bottom }, x, y) => Math.hypot(Math.max(left - x, 0, x - right), Math.max(top - y, 0, y - bottom));
export const isWon = (right) => right >= NEEDED;
