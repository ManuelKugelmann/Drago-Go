// The number words an English or Italian dragon has written on planks, places and the board, by class. Pure.
import { BUILDER_WORDS } from '../../data/builder.js';
import { NUMBER_WORDS } from '../../data/numberwords.js';

// How a language says a number between the tens. Italian is left with its table: it does not simply join (ventuno, ventitré).
const JOIN = { english: (tens, ones) => `${tens}-${ones}` };
const joined = {};

/** Every number up to a hundred in words: those of the table, and the ones between the tens. */
function allWords(subject) {
    const table = NUMBER_WORDS[subject];
    joined[subject] ??= Object.fromEntries(Array.from({ length: 100 }, (_, index) => index + 1).map((value) => [value, table[value] ?? JOIN[subject](table[value - (value % 10)], table[value % 10])]));
    return joined[subject];
}

/**
 * number: the class as a number. -> { words: { 7: 'seven', … }, most: the largest number that is written so, units: what a cell of a plank can be worth },
 * or null where numbers stay digits: maths and German dragons, and classes that have no number words yet.
 */
export function numberWords(subject, number) {
    const row = BUILDER_WORDS.findLast((each) => each.from <= number);
    if (!NUMBER_WORDS[subject] || !row) return null;
    const own = row.joined?.[subject];
    return { words: own ? allWords(subject) : NUMBER_WORDS[subject], most: row.max, units: own?.units ?? row.units };
}
