// "Drachen-Paare", pure rules. A memory board where a pair is two cards that belong together:
// a term and its result (now and then a drawing and its number: drawn.js), a word and its article or kind, a German word and its translation; in classes 1 and 2 also a painted thing and its word.
// Chance comes from the injected `random`.
import { NOUNS, ARTICLE_NOUNS, VERBS, ADJECTIVES } from '../../data/words.js';
import { MORE_WORDS } from '../../data/english.js';
import { PICTURES } from '../../data/pictures.js';
import { FOREIGN_WORDS, FOREIGN_ALIKE } from '../../data/german-secondary.js';
import { ENGLISH_GAMES_UPPER_FROM, GERMAN_GAMES_LATER_FROM } from '../../data/curriculum.js';
import { mathsTask } from '../../tasks/maths.js';
import { times } from '../../tasks/maths-primary.js';
import { shuffled } from '../../tasks/chance.js';
import { whyText } from '../../tasks/question.js';
import { alike } from '../../tasks/alike.js';
import { createFresh } from '../fresh.js';
import { drawnBoard } from './drawn.js';

/** How many cards lie side by side: by the subject and grade alone, so the cards can be measured before the board is drawn. */
export function columnsFor(subject, grade) {
    const number = Math.round(Number(grade)) || 1;
    if (subject === 'german') return number >= GERMAN_GAMES_LATER_FROM ? SMALL.columns : LARGE.columns;
    return number >= LARGE_FROM_GRADE ? LARGE.columns : SMALL.columns;
}

const SMALL = { pairs: 6, columns: 3 }; // 3 x 4 cards in grades 1 and 2
const LARGE = { pairs: 8, columns: 4 }; // 4 x 4 cards later
const LARGE_FROM_GRADE = 3;
const KINDS_FROM_GRADE = 2;
const PICTURES_TO_GRADE = 2; // a painted thing and its word: for who is just learning to read
const TRANSLATIONS_FROM_GRADE = 3;
const MORE_ENGLISH_FROM_GRADE = 5; // as in the tasks: the later words come in grade 5 …
const FIRST_ENGLISH_TO_GRADE = 5; // … and the first words end after it
const EARLIER_PAIRS = 1; // pairs of a board that may be words from before the upper grades, once those have begun
const FIRST_WORDS = [...NOUNS, ...VERBS, ...ADJECTIVES];
const englishWords = (grade) => [
    ...(grade <= FIRST_ENGLISH_TO_GRADE ? FIRST_WORDS : []),
    ...(grade >= MORE_ENGLISH_FROM_GRADE ? MORE_WORDS.flat().filter((word) => (word.from ?? 1) <= grade) : []),
];
const LONGEST_TERM = 9, LONGEST_RESULT = 5; // characters that still fit a card
/** Turns per pair within which the round counts as won: a child who knows the pairs needs about one and a half. */
const TURNS_PER_PAIR = 2.5;
// Where a word fits several answer cards (any "der" card, any "Verb" card) tapping blindly gets further, so
// those boards are always the large one and leave fewer turns.
const TURNS_PER_PAIR_GROUPED = 2;
const FINE_TURNS_PER_PAIR = 1.75;

// A pair before it is dealt: what one card asks, what the other answers, and the value both stand for.
// Two cards belong together when one asks, the other answers and their values are equal – so "Hund" goes
// with either "der" card.
const wordKey = (word) => word.de;
// The first `count` of a list that pass. Whether a word fits its card is measured on the page, a thousand words take seconds:
// so a board asks one word after the other and stops when it has enough. passes(one, found so far): what costs nothing is asked first.
function firstOf(list, count, passes) {
    const found = [];
    for (const one of list) {
        if (found.length >= count) break;
        if (passes(one, found)) found.push(one);
    }
    return found;
}
const pairOf = (ask, answer, value = answer, why = null) => ({ ask, answer, value, why }); // why: how a sum is worked out (tasks/why.js)

function mathsPairs(random, grade, count, closed, fresh) {
    const found = new Map(); // result -> pair, so no result comes twice
    const terms = new Set(), lately = new Set(fresh.seen);
    for (let tries = 0; found.size < count; tries++) {
        // after many tries (grades whose tasks are mostly too long for a card) the times tables fill up
        const task = tries < 200 ? mathsTask(grade, random, closed) : times(random);
        if (task.input !== 'number' || task.question.length > LONGEST_TERM || task.answer.length > LONGEST_RESULT) continue;
        if (found.has(task.answer) || terms.has(task.question) || (tries < 100 && lately.has(task.question))) continue;
        terms.add(task.question);
        found.set(task.answer, { ...pairOf(task.question, task.answer, task.answer, task.why ? whyText(task) : null), chapter: task.chapter });
    }
    fresh.saw(terms);
    return [...found.values()];
}

// Words spread evenly over the groups (the three articles, the three kinds), so every answer card has a partner. A group with too few
// words that fit a card (a very narrow window, very large writing) takes its shortest ones: small letters rather than no board.
function groupedPairs(random, groups, count, fits, fresh) {
    const each = Math.ceil(count / groups.length);
    const lists = shuffled(random, groups).map(([name, words]) => {
        const fitting = firstOf(fresh.order(random, words, wordKey), each, (word) => fits(word.de));
        return { name, words: fitting.length >= each ? fitting : fresh.order(random, [...words].sort((a, b) => a.de.length - b.de.length).slice(0, each), wordKey) };
    });
    const pairs = Array.from({ length: count }, (_, index) => {
        const group = lists[index % lists.length];
        return pairOf(group.words[Math.floor(index / lists.length)].de, group.name);
    });
    fresh.saw(pairs.map((pair) => pair.ask));
    return pairs;
}

// The painted things a board may show: on a board every word lies beside every picture, so none whose word could be said of another picture, too (`beside`).
const paintedFor = (grade) => PICTURES.filter(({ beside, from }) => beside && (from ?? 1) <= grade);
/** The pictures a board of this subject and grade may ask for: names under public/art/. */
export const picturesFor = (subject, grade) => (subject === 'german' && (Math.round(Number(grade)) || 1) <= PICTURES_TO_GRADE ? paintedFor(Math.round(Number(grade)) || 1).map(({ picture }) => picture) : []);
// So many things for a board, or null where too few can be shown: never two that could be taken for each other (they share a number of their `group`).
function paintedThings(random, grade, fresh, count, fits, shown) {
    const things = firstOf(fresh.order(random, paintedFor(grade).filter(({ picture }) => shown(picture)), ({ word }) => word), count,
        (thing, found) => !found.some((other) => [...other.group].some((one) => thing.group.includes(one))) && fits(thing.word));
    return things.length === count ? things : null;
}

const MODES = {
    maths: (random, fresh, grade, count, closed) => ({
        prompt: 'Aufgabe und Ergebnis',
        same: { ask: 'Das sind zwei Aufgaben. Such ein Ergebnis dazu!', answer: 'Das sind zwei Ergebnisse. Such eine Aufgabe dazu!' },
        pairs: mathsPairs(random, grade, count, closed, fresh),
    }),
    article: (random, fresh, count, fits) => ({
        grouped: true, chapter: 'german:article',
        prompt: 'Wort und Artikel: der, die, das',
        same: { ask: 'Das sind zwei Wörter. Such einen Artikel dazu!', answer: 'Das sind zwei Artikel. Such ein Wort dazu!' },
        pairs: groupedPairs(random, ['der', 'die', 'das'].map((article) => [article, ARTICLE_NOUNS.filter((noun) => noun.article === article)]), count, fits, fresh),
    }),
    kind: (random, fresh, count, fits) => ({
        grouped: true, chapter: 'german:wordKind',
        prompt: 'Wort und Wortart',
        same: { ask: 'Das sind zwei Wörter. Such eine Wortart dazu!', answer: 'Das sind zwei Wortarten. Such ein Wort dazu!' },
        pairs: groupedPairs(random, [['Nomen', NOUNS], ['Verb', VERBS], ['Adjektiv', ADJECTIVES]], count, fits, fresh),
    }),
    picture: (fresh, things) => {
        fresh.saw(things.map(({ word }) => word));
        return {
            chapter: 'german:pictureWord',
            prompt: 'Bild und Wort',
            same: { ask: 'Das sind zwei Bilder. Such ein Wort dazu!', answer: 'Das sind zwei Wörter. Such ein Bild dazu!' },
            pairs: things.map(({ picture, word }) => ({ ...pairOf('', word), picture })),
        };
    },
    // A foreign word and what it means: long words, so the board with the wide cards. No meaning comes twice,
    // and no two words whose meanings come close.
    foreign: (random, fresh, grade, fits) => {
        const group = (row) => FOREIGN_ALIKE.find((names) => names.includes(row.word));
        const rows = firstOf(fresh.order(random, FOREIGN_WORDS, (row) => row.word), SMALL.pairs, (row, found) => (row.from ?? 1) <= grade
            && !found.some((other) => other.forms[0] === row.forms[0] || (group(row) && group(other) === group(row))) && fits(row.word) && fits(row.forms[0]));
        fresh.saw(rows.map((row) => row.word));
        return {
            chapter: 'german:foreignWord',
            prompt: 'Fremdwort und Bedeutung',
            same: { ask: 'Das sind zwei Fremdwörter. Such eine Bedeutung dazu!', answer: 'Das sind zwei Bedeutungen. Such ein Fremdwort dazu!' },
            pairs: rows.map((row) => pairOf(row.word, row.forms[0], row.word)),
        };
    },
    // Words that read the same in both languages ("warm"), share a translation or fit each other's translation
    // ("schwer" – heavy, difficult) would make two cards alike.
    // isNew(word): the words a board leans on; of the others only a few come, more if the new ones run out.
    translation: (random, chance, count, fits, list, field, language, isNew = () => true) => {
        const mixed = chance.order(random, list, wordKey);
        const unlike = (word, others) => others.every((other) => !alike(word, other, field));
        const passes = (word) => word[field].toLowerCase() !== word.de.toLowerCase() && fits(word.de) && fits(word[field]);
        const fresh = firstOf(mixed.filter(isNew), count, (word, found) => unlike(word, found) && passes(word));
        const earlier = firstOf(mixed.filter((word) => !isNew(word)), count - Math.min(fresh.length, count - EARLIER_PAIRS), (word, found) => unlike(word, [...fresh, ...found]) && passes(word));
        const chosen = [...fresh.slice(0, count - EARLIER_PAIRS), ...earlier, ...fresh.slice(count - EARLIER_PAIRS)].slice(0, count);
        chance.saw(chosen.map(wordKey));
        return {
            prompt: `Deutsch und ${language}`,
            same: { ask: `Das sind zwei deutsche Wörter. Such ein Wort auf ${language} dazu!`, answer: `Das sind zwei Wörter auf ${language}. Such ein deutsches Wort dazu!` },
            pairs: chosen.map((word) => pairOf(word.de, word[field], word.de)),
        };
    },
};

function roundFor(subject, grade, random, fresh, count, fits, closed, shown, drawn) {
    if (subject === 'german' && grade >= GERMAN_GAMES_LATER_FROM) return MODES.foreign(random, fresh, grade, fits);
    if (subject === 'german') {
        const things = grade <= PICTURES_TO_GRADE ? paintedThings(random, grade, fresh, SMALL.pairs, fits, shown) : null;
        const kind = fresh.one(random, ['article', ...(grade >= KINDS_FROM_GRADE ? ['kind'] : []), ...(things ? ['picture'] : [])]);
        return kind === 'picture' ? MODES.picture(fresh, things) : MODES[kind](random, fresh, LARGE.pairs, fits);
    }
    if (subject === 'english' && grade >= TRANSLATIONS_FROM_GRADE) return MODES.translation(random, fresh, count, fits, englishWords(grade), 'en', 'Englisch',
        grade >= ENGLISH_GAMES_UPPER_FROM ? (word) => (word.from ?? 1) >= ENGLISH_GAMES_UPPER_FROM : undefined);
    if (subject === 'italian' && grade >= TRANSLATIONS_FROM_GRADE) return MODES.translation(random, fresh, count, fits, FIRST_WORDS, 'it', 'Italienisch');
    // maths dragons, and languages before their first words
    return (drawn && drawnBoard(random, fresh, grade, SMALL.pairs, closed, fits)) || MODES.maths(random, fresh, grade, count, closed);
}

/**
 * One board. -> { prompt, same: { ask, answer }: what to say when two cards of that side were turned, columns,
 * pairs: how many, limit: turns within which it counts as won, cards: [{ text, picture?, seen?, side: 'ask' | 'answer', value, why?, chapter?: where the pair counts in the exercise book; of a maths task, whose numbers are shown with tasks/question.js grouped }] } with the
 * cards already shuffled; a card with a picture (a painting under public/art/) or with something `seen` (a drawing, kit/seen.js) has no words. closed (optional): maths topics of this grade the class has not had yet – they stay off the cards.
 * fits(word): whether a word can be read on a card of this board; the others are left off. shown(picture): whether that painting can be shown;
 * without enough of them there is no board of pictures. drawn: the caller draws what a card has `seen`; without it no maths board asks for that.
 */
export function newBoard({ subject, grade, random, fresh = createFresh(), fits = () => true, closed, shown = () => false, drawn = false }) {
    const number = Math.round(Number(grade)) || 1;
    const size = number >= LARGE_FROM_GRADE ? LARGE : SMALL;
    const { prompt, same, pairs, grouped = false, chapter: whole } = roundFor(subject, number, random, fresh, size.pairs, fits, closed, shown, drawn);
    const cards = pairs.flatMap(({ chapter = whole, ...pair }) => [ // of the exercise book: a pair of sums has its task's chapter, the pairs of a board of words that board's; translations have none
        { text: pair.ask, ...(pair.picture ? { picture: pair.picture } : {}), ...(pair.seen ? { seen: pair.seen } : {}), side: 'ask', value: pair.value, why: pair.why, ...(chapter ? { chapter } : {}) },
        { text: pair.answer, side: 'answer', value: pair.value, ...(chapter ? { chapter } : {}) },
    ]);
    const limit = Math.floor(pairs.length * (grouped ? TURNS_PER_PAIR_GROUPED : TURNS_PER_PAIR));
    return { prompt, same, columns: pairs.length === LARGE.pairs ? LARGE.columns : SMALL.columns, pairs: pairs.length, limit, cards: shuffled(random, cards) };
}

/** Whether two cards belong together. */
export const isPair = (a, b) => a !== b && a.side !== b.side && a.value === b.value;

/** The round counts as won when the board was cleared within its limit of turns. */
export const isWon = (turns, board) => turns <= board.limit;

/** How well it went, for the dragon's line: 3 = hardly a wrong turn, 2 = won, 1 = cleared but with too many turns. */
export function rating(turns, board) {
    if (turns <= board.pairs * FINE_TURNS_PER_PAIR) return 3;
    return isWon(turns, board) ? 2 : 1;
}
