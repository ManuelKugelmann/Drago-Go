// What lies on the stones of "Drachensteine": a board { mode, size, classes, targets? } (see rules.js). Pure.
// A class is { value, name, plain, forms }: `plain` is the stone that says it outright ("6"; words have none),
// `forms` are groups of other writings ("4+2", "9−3" | "2·3"), so no kind of writing crowds out another.
import { GEMS_BY_GRADE, GEMS_TRICKY_WORDS } from '../../data/curriculum.js';
import { NOUNS, VERBS, ADJECTIVES } from '../../data/words.js';
import { integer, pick, shuffled } from '../../tasks/chance.js';

export const NUMBER_CLASSES = 4; // different values on one board of numbers
// Letters of a word that fit a stone at 14 px on a 360 px screen, measured in the page ("montagna" does not).
export const LONGEST = { de: 8, it: 7 };
const SIZE = 6, WORD_SIZE = 5; // stones a side; words need wider stones
const SUM_GOALS = 4; // sums a board of sums can ask for
const SUM_BOARD = 2; // which board of a run asks for sums: one only, the search for a sum takes a child long
const PLAIN_SHARE = 0.15; // share of stones that show their value outright
// No English: "run", "drink", "play" and "cold" are of two kinds, so a child's right reading could lay no line.
const WORDS_FROM_GRADE = { german: 2, italian: 3 };
const FIELD = { german: 'de', italian: 'it' };
const KINDS = [['Nomen', NOUNS], ['Verben', VERBS], ['Adjektive', ADJECTIVES]];

const levelOf = (grade) => GEMS_BY_GRADE.findLast((level) => level.from <= grade) ?? GEMS_BY_GRADE[0];

// Every way the level allows to write `value`, grouped by the sign.
function writtenForms(value, level) {
    const forms = { plus: [], minus: [], times: [], divide: [] };
    for (let a = 1; a < value; a++) forms.plus.push(`${a}+${value - a}`);
    for (let b = 1; b <= 10; b++) forms.minus.push(`${value + b}−${b}`);
    for (let a = 2; a <= 10; a++) if (value % a === 0 && value / a >= 2 && value / a <= 10) forms.times.push(`${a}·${value / a}`);
    for (let d = 2; d <= 10; d++) if (value <= 10 && value * d < 100) forms.divide.push(`${value * d}:${d}`);
    return level.forms.map((kind) => forms[kind]).filter((list) => list.length);
}

function numberClasses(random, grade) {
    const level = levelOf(grade);
    const values = new Set();
    while (values.size < NUMBER_CLASSES) values.add(integer(random, 4, level.max));
    return [...values].map((value) => ({ value, name: String(value), plain: String(value), forms: writtenForms(value, level) }));
}

// The three kinds of words; every stone is another word of its kind, in the dragon's language.
function wordClasses(field, grade) {
    const tricky = field === 'de' && grade >= GEMS_TRICKY_WORDS.from ? GEMS_TRICKY_WORDS : {};
    return KINDS.map(([name, words]) => ({
        value: name,
        name,
        plain: null,
        forms: [[...new Set([...words.map((word) => word[field]), ...(tricky[name] ?? [])].filter((text) => text.length <= LONGEST[field]))]],
    }));
}

const range = ([from, to, step]) => Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, index) => from + index * step);

// A board of plain numbers: every number is a class of its own, three of them add up to a goal.
function sumBoard(random, grade) {
    const { stones, goals } = levelOf(grade).sums;
    return {
        mode: 'sums',
        size: SIZE,
        classes: range(stones).map((value) => ({ value, name: String(value), plain: String(value), forms: [] })),
        targets: shuffled(random, range(goals)).slice(0, SUM_GOALS),
    };
}

/**
 * The board number `index` of a run. -> { mode: 'numbers' | 'sums' | 'words', size, classes, targets? }
 * German and Italian dragons sort words by their kind (German from grade 2, Italian from grade 3);
 * everybody else, and they before that, get numbers: the same number written differently, and on the third
 * board three numbers that add up.
 */
export function newBoard({ subject, grade, random, index = 0 }) {
    const number = Math.round(Number(grade)) || 2;
    if (FIELD[subject] && number >= WORDS_FROM_GRADE[subject]) return { mode: 'words', size: WORD_SIZE, classes: wordClasses(FIELD[subject], number) };
    if (index === SUM_BOARD) return sumBoard(random, number);
    return { mode: 'numbers', size: SIZE, classes: numberClasses(random, number) };
}

/** Every writing of a class. */
export const textsOf = (cls) => [...(cls.plain ? [cls.plain] : []), ...cls.forms.flat()];

/**
 * A new stone of a class. `used`: the writings that already lie on the board – a new stone takes another one
 * while the class has one left, so three stones that belong together rarely look alike.
 */
export function stoneOf(random, cls, used = new Set()) {
    if (!cls.forms.length) return { value: cls.value, text: cls.plain };
    const free = cls.forms.map((list) => list.filter((text) => !used.has(text))).filter((list) => list.length);
    if (cls.plain && !used.has(cls.plain) && (random() < PLAIN_SHARE || !free.length)) return { value: cls.value, text: cls.plain };
    const text = free.length ? pick(random, pick(random, free)) : pick(random, pick(random, cls.forms));
    return { value: cls.value, text };
}
