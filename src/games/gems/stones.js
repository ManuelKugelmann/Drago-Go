// What lies on the stones of "Drachensteine": classes of stones that belong together. Pure.
// A class is { value, name, plain, forms }: `plain` is the stone that says it outright ("6"; words have none),
// `forms` are groups of other writings ("4+2", "9−3" | "2·3"), so no kind of writing crowds out another.
import { GEMS_BY_GRADE } from '../../data/curriculum.js';
import { NOUNS, VERBS, ADJECTIVES } from '../../data/words.js';
import { integer, pick } from '../../tasks/chance.js';

export const NUMBER_CLASSES = 5; // different values on one board of numbers
const LONGEST = 8; // characters that fit a stone
const PLAIN_SHARE = 0.15; // share of stones that show their value outright
const WORDS_FROM_GRADE = { german: 2, english: 3, italian: 3 };
const FIELD = { german: 'de', english: 'en', italian: 'it' };
const KINDS = [['Nomen', NOUNS], ['Verben', VERBS], ['Adjektive', ADJECTIVES]];

const levelOf = (grade) => GEMS_BY_GRADE.findLast((level) => level.from <= grade) ?? GEMS_BY_GRADE[0];

// Every way the level allows to write `value`, grouped by the sign.
function writtenForms(value, level) {
    const forms = { plus: [], minus: [], times: [], divide: [] };
    for (let a = 1; a < value; a++) forms.plus.push(`${a}+${value - a}`);
    for (let b = 1; b <= 10; b++) forms.minus.push(`${value + b}−${b}`);
    for (let a = 2; a <= 10; a++) if (value % a === 0 && value / a >= 2 && value / a <= 10) forms.times.push(`${a}·${value / a}`);
    for (let d = 2; d <= 10; d++) if (value <= 10 && value * d <= 100) forms.divide.push(`${value * d}:${d}`);
    return level.forms.map((kind) => forms[kind]).filter((list) => list.length);
}

function numberClasses(random, grade) {
    const level = levelOf(grade);
    const values = new Set();
    while (values.size < NUMBER_CLASSES) values.add(integer(random, 4, level.max));
    return [...values].map((value) => ({ value, name: String(value), plain: String(value), forms: writtenForms(value, level) }));
}

// The three kinds of words; every stone is another word of its kind, in the dragon's language.
function wordClasses(field) {
    return KINDS.map(([name, words]) => ({
        value: name,
        name,
        plain: null,
        forms: [[...new Set(words.map((word) => word[field]).filter((text) => text.length <= LONGEST))]],
    }));
}

/**
 * The classes of one board. -> { mode: 'numbers' | 'words', classes }
 * Language dragons sort words by their kind (German from grade 2, English and Italian from grade 3);
 * everybody else, and they before that, collect numbers.
 */
export function newClasses({ subject, grade, random }) {
    const number = Math.round(Number(grade)) || 2;
    if (FIELD[subject] && number >= WORDS_FROM_GRADE[subject]) return { mode: 'words', classes: wordClasses(FIELD[subject]) };
    return { mode: 'numbers', classes: numberClasses(random, number) };
}

/** Every writing of a class. */
export const textsOf = (cls) => [...(cls.plain ? [cls.plain] : []), ...cls.forms.flat()];

/**
 * A new stone of a class. `used`: the writings that already lie on the board – a new stone takes another one
 * while the class has one left, so three stones that belong together rarely look alike.
 */
export function stoneOf(random, cls, used = new Set()) {
    const free = cls.forms.map((list) => list.filter((text) => !used.has(text))).filter((list) => list.length);
    if (cls.plain && !used.has(cls.plain) && (random() < PLAIN_SHARE || !free.length)) return { value: cls.value, text: cls.plain };
    const text = free.length ? pick(random, pick(random, free)) : pick(random, pick(random, cls.forms));
    return { value: cls.value, text };
}

/** What a stone's writing comes to: the number behind "2·3" or "12:2". For tests and for nothing else. */
export function worth(text) {
    const parts = text.match(/^(\d+)(?:([+−·:])(\d+))?$/);
    if (!parts) return NaN;
    const a = Number(parts[1]), b = Number(parts[3]);
    return { undefined: a, '+': a + b, '−': a - b, '·': a * b, ':': a / b }[parts[2]];
}
