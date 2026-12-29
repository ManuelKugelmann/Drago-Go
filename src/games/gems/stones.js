// What lies on the stones of "Drachensteine": a board { mode, size, classes, targets? } (see rules.js). Pure.
// A class is { value, name, plain, forms }: `plain` is the stone that says it outright ("6"; words have none),
// `forms` are groups of other writings ("4+2", "9−3" | "2·3"), so no kind of writing crowds out another.
import { GEMS_BY_GRADE, GEMS_NUMBER_WORDS, GEMS_TRICKY_WORDS, GEMS_LATER_KINDS, GERMAN_GAMES_LATER_FROM } from '../../data/curriculum.js';
import { NUMBER_WORDS } from '../../data/numberwords.js';
import { ARTICLE_NOUNS, NOUNS, VERBS, ADJECTIVES } from '../../data/words.js';
import { WORDS_BY_KIND } from '../../data/german-secondary.js';
import { integer, pick, shuffled } from '../../tasks/chance.js';
import { createFresh } from '../fresh.js';
import { UPPER } from './upper.js';

export const NUMBER_CLASSES = 4; // different values on one board of numbers
export const ROW_CLASSES = 5; // on a board of products: each has only a few writings, so there are more of them
export const SLABS = 4; // kinds of paving stones a board is laid with

/** Which kind of slab carries this writing, 1 to SLABS: the same writing lies on the same kind wherever it moves. */
export function slabOf(text) {
    let sum = 0;
    for (const letter of String(text)) sum = (sum * 31 + letter.codePointAt(0)) % 9973;
    return 1 + (sum % SLABS);
}
// Letters of a word that fit a stone at 14 px on a 360 px screen, measured in the page with some room to
// spare, as phones set other fonts ("montagna", "eighteen" and "quaranta" do not fit).
export const LONGEST = { de: 8, en: 7, it: 7 };
const SIZE = 6, WORD_SIZE = 5; // stones a side; words need wider stones
const SUM_GOALS = 4; // sums a board of sums can ask for
const LOWEST = 3; // factors on a board of products: this and more, up to 9 (a row of the core comes with any)
const PLAIN_SHARE = 0.15; // share of stones that show their value outright
// No English: "run", "drink", "play" and "cold" are of two kinds, so a child's right reading could lay no line.
const WORDS_FROM_GRADE = { german: 2, italian: 3 };
const FIELD = { german: 'de', italian: 'it' };
// Which boards of a run show numbers as words: all the number boards of an English dragon, every second
// board of an Italian one.
const NUMBER_WORD_BOARDS = { english: [0, 1, 3], italian: [1, 3] };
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

// German from grade 6: the later kinds of word instead of noun, verb and adjective.
function laterClasses(grade) {
    return GEMS_LATER_KINDS.map(([name, group]) => ({
        value: name,
        name,
        plain: null,
        forms: [WORDS_BY_KIND.filter((row) => row.group === group && (row.from ?? 1) <= grade && row.text.length <= LONGEST.de).map((row) => row.text)],
    }));
}

// Products of the times tables: "7·8" and "8·7" are 56. Different ones on every board.
function rowClasses(random, { core }) {
    const values = new Set();
    while (values.size < ROW_CLASSES) {
        const product = (core ? pick(random, core) : integer(random, LOWEST, 9)) * integer(random, LOWEST, 9);
        if (product > 10) values.add(product);
    }
    const factors = (value) => range([2, 10, 1]).filter((a) => value % a === 0 && value / a >= 2 && value / a <= 10 && (!core || core.includes(a) || core.includes(value / a)));
    return [...values].map((value) => ({ value, name: String(value), plain: String(value), forms: [factors(value).map((a) => `${a}·${value / a}`)] }));
}

// The way back: every stone is a task of dividing, "56:7", and what comes out is what counts.
function backClasses(random, { core }) {
    return shuffled(random, range([2, 9, 1])).slice(0, NUMBER_CLASSES)
        .map((value) => ({ value, name: String(value), plain: String(value), forms: [range([2, 10, 1]).filter((by) => !core || core.includes(by) || core.includes(value)).map((by) => `${value * by}:${by}`)] }));
}

// From class 5 on: the same number with powers, below 0, as a part, with a root (upper.js).
function upperClasses(random, { values, plain, forms }, closed) {
    return shuffled(random, values).slice(0, NUMBER_CLASSES)
        .map((value) => ({ value, name: plain(value), plain: plain(value), forms: forms(value).filter(({ texts, needs }) => texts.length && !closed.includes(needs)).map(({ texts }) => texts) }));
}

// Couples of numbers that make a round number together; the board asks for one round number after the other. of: which one this stone goes with.
function pairBoard(random, { pairs }) {
    const classes = new Map();
    for (const { whole, step, couples } of pairs) {
        const smaller = shuffled(random, range([step, whole / 2 - step / 2, step]));
        for (const part of smaller.filter((each) => !classes.has(each) && !classes.has(whole - each)).slice(0, couples)) {
            for (const value of [part, whole - part]) classes.set(value, { value, name: String(value), plain: String(value), forms: [], of: whole });
        }
    }
    return { mode: 'pairs', size: SIZE, classes: [...classes.values()], targets: pairs.map(({ whole }) => whole) };
}

// The three kinds of words; every stone is another word of its kind, in the dragon's language.
function wordClasses(field, grade) {
    if (field === 'de' && grade >= GERMAN_GAMES_LATER_FROM) return laterClasses(grade);
    const tricky = field === 'de' && grade >= GEMS_TRICKY_WORDS.from ? GEMS_TRICKY_WORDS : {};
    return KINDS.map(([name, words]) => ({
        value: name,
        name,
        plain: null,
        forms: [[...new Set([...words.map((word) => word[field]), ...(tricky[name] ?? [])].filter((text) => text.length <= LONGEST[field]))]],
    }));
}

// The nouns of the first grades by their article.
const articleClasses = () => ['der', 'die', 'das'].map((article) => ({
    value: article, name: article, plain: null, forms: [ARTICLE_NOUNS.filter((noun) => noun.article === article && noun.de.length <= LONGEST.de).map((noun) => noun.de)],
}));

// A smaller board of numbers for a language: the goal and one kind of stone name the number as a word.
function numberWordBoard(random, grade, subject) {
    const level = GEMS_NUMBER_WORDS.findLast((each) => each.from <= grade);
    const words = Object.entries(NUMBER_WORDS[subject]).map(([value, word]) => [Number(value), word])
        .filter(([value, word]) => value >= 4 && value <= level.max && word.length <= LONGEST[subject === 'english' ? 'en' : 'it']);
    const forms = levelOf(grade);
    return {
        mode: 'numbers',
        size: WORD_SIZE,
        classes: shuffled(random, words).slice(0, NUMBER_CLASSES)
            .map(([value, word]) => ({ value, name: word, plain: String(value), forms: [[word], ...writtenForms(value, forms)] })),
    };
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
 * The board number `index` of a run. -> { mode: 'numbers' | 'pairs' | 'sums' | 'words', size, classes, targets?, chapter }
 * German and Italian dragons sort words by their kind (German from grade 2, Italian from grade 3). English
 * dragons, and Italian ones on every second board, get numbers named in their language from grade 3.
 * Everybody else, and they before that, get the boards of their grade (GEMS_BY_GRADE). closed: topics the class has not had yet: without the
 * times tables there are number pairs instead of products, without dividing instead of the way back; from class 5 on a board of the four signs.
 */
export const RUN = 4; // boards in a run
/** Which of the grade's boards comes when: never the same one first twice in a row; the very first run goes from the easiest on. */
export function boardOrder(random, fresh = createFresh(), first = false) {
    const all = Array.from({ length: RUN }, (_, at) => at);
    if (first) return all;
    const start = fresh.one(random, all, (at) => `board ${at}`);
    return [start, ...shuffled(random, all.filter((at) => at !== start))];
}

const NEEDS = { rows: 'math:times', back: 'math:divide', powers: 'math:power', below: 'math:negativeSums', signed: 'math:negativeSums', parts: 'math:shortenFraction', roots: 'math:squareRoot', logs: 'math:squareRoot' };
const CHAPTERS = { ...NEEDS, pairs: 'math:numberPairs', article: 'german:article', words: 'german:wordKind', later: 'german:wordKindMore', english: 'english:numberWord', italian: 'italian:italianNumber' };
/** Of the exercise book, where the goals of a board count (src/tasks/chapters.js); null: Italian kinds of words. */
const chapterFor = ({ mode, by, kind }, subject, grade) => (kind ? CHAPTERS[kind] ?? 'math:plus' : mode === 'numbers' ? CHAPTERS[subject] : subject !== 'german' ? null : CHAPTERS[by ?? (grade < GERMAN_GAMES_LATER_FROM ? 'words' : 'later')]);
export function newBoard({ subject, grade, random, index = 0, closed = [] }) {
    const number = Math.round(Number(grade)) || 2, { kind, ...board } = laid({ subject, number, random, index, closed });
    return { ...board, chapter: chapterFor({ kind, ...board }, subject, number) };
}

function laid({ subject, number, random, index, closed }) {
    if (number >= GEMS_NUMBER_WORDS[0].from && NUMBER_WORD_BOARDS[subject]?.includes(index)) return numberWordBoard(random, number, subject);
    if (subject === 'german' && number >= WORDS_FROM_GRADE.german && number < GERMAN_GAMES_LATER_FROM && index % 2) return { mode: 'words', by: 'article', size: WORD_SIZE, classes: articleClasses() };
    if (FIELD[subject] && number >= WORDS_FROM_GRADE[subject]) return { mode: 'words', size: WORD_SIZE, classes: wordClasses(FIELD[subject], number) };
    const level = levelOf(number), wanted = level.boards[index % level.boards.length], kind = !closed.includes(NEEDS[wanted]) ? wanted : level.pairs.length ? 'pairs' : 'mixed';
    if (kind === 'pairs') return { kind, ...pairBoard(random, level) };
    if (kind === 'sums') return { kind, ...sumBoard(random, number) };
    const classes = UPPER[kind] ? upperClasses(random, UPPER[kind], closed) : { rows: rowClasses, back: backClasses }[kind]?.(random, level) ?? numberClasses(random, number);
    return { kind, mode: 'numbers', size: SIZE, classes };
}

/**
 * The board without the writings that do not fit a stone (`fits(text)`, measured in the page). The stone
 * that says a number outright always stays, and so does a class of words of which none fits.
 */
export function fitted(board, fits) {
    return {
        ...board,
        classes: board.classes.map((cls) => {
            const forms = cls.forms.map((list) => list.filter(fits)).filter((list) => list.length);
            return forms.length || cls.plain ? { ...cls, forms } : cls;
        }),
    };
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
