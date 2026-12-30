// Sums that stand as rows in the data: { from: grade, chapter, draw: { name: what the number is drawn from }, fits, … } (data/workSums.js, data/olderSums.js). Pure; chance comes from the injected `random`.
import { integer, pick } from './chance.js';
import { decimal, whole } from './notation.js';
import { chapterOf } from './chapters.js';
import { euros, moneyEntry } from './money.js';

const TRIES = 200;
const inCents = (number) => Math.round(number * 100);
/** A number as it is written: 0,35 or 1 080. */
export const say = (number) => (inCents(number) % 100 ? decimal(inCents(number)) : whole(Math.round(number)));
/** One number, out of a list or a range (data/workRanges.js). */
const drawn = (random, from) => (Array.isArray(from) ? pick(random, from) : inCents(from.least + from.step * integer(random, 0, Math.round((from.most - from.least) / from.step))) / 100);

/** The numbers of a row that fit together, or null where there are none. about: what is known already */
export function numbersOf({ draw, fits = () => true }, random, about = {}) {
    for (let i = 0; i < TRIES; i++) {
        const numbers = { ...about, ...Object.fromEntries(Object.entries(draw).map(([name, from]) => [name, drawn(random, from)])) };
        if (fits(numbers)) return numbers;
    }
    return null;
}

const NEWEST = 3; // of so many rows one is drawn
/** One of the newest sums of a grade out of such rows. Where a grade has fewer than that, null comes in between: then the caller asks what it asks younger ones. open: whether the class has had a chapter; about: as in numbersOf(). -> { text, how, shown: its last step, right, chapter, row, numbers }, or null */
export function newestSum(rows, { grade, open, random, about }) {
    const known = rows.filter(({ from, chapter }) => from <= grade && (!chapter || open(chapter))).slice(-NEWEST);
    if (random() * NEWEST >= known.length) return null;
    while (known.length) {
        const [row] = known.splice(integer(random, 0, known.length - 1), 1), numbers = numbersOf(row, random, about);
        if (!numbers) continue;
        const steps = row.how(numbers, say, euros);
        return { text: row.text(numbers, say, euros), how: steps.join('. '), shown: steps.at(-1), right: row.right(numbers), chapter: row.chapter && chapterOf(row.chapter, grade) ? row.chapter : null, row, numbers };
    }
    return null;
}

/** The same as a question whose number is typed (clear/ask.js), or null. */
export function typedSum(rows, about) {
    const sum = newestSum(rows, about);
    if (!sum) return null;
    const { row, numbers, right, text, how, shown, chapter } = sum;
    return { text, entry: row.money ? moneyEntry(right) : { between: row.between, numbers: [say(right)], signs: [] }, shown, how, steps: row.how(numbers, say, euros), key: text, chapter, ...(row.ticket && { ticket: row.ticket(numbers, euros) }), ...(row.stands && { stands: row.stands(numbers) }), ...(row.alone && { alone: true }) };
}
