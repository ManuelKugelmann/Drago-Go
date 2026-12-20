// "Drachen-Paare", pure rules. A memory board where a pair is two cards that belong together:
// a term and its result, a word and its article or kind, a German word and its translation.
// Chance comes from the injected `random`.
import { NOUNS, VERBS, ADJECTIVES } from '../../data/words.js';
import { mathsTask } from '../../tasks/maths.js';
import { times } from '../../tasks/maths-primary.js';
import { pick, shuffled } from '../../tasks/chance.js';

/** How many cards lie side by side: by the subject and grade alone, so the cards can be measured before the board is drawn. */
export function columnsFor(subject, grade) {
    const number = Math.round(Number(grade)) || 1;
    return subject === 'german' || number >= LARGE_FROM_GRADE ? LARGE.columns : SMALL.columns;
}

const SMALL = { pairs: 6, columns: 3 }; // 3 x 4 cards in grades 1 and 2
const LARGE = { pairs: 8, columns: 4 }; // 4 x 4 cards later
const LARGE_FROM_GRADE = 3;
const KINDS_FROM_GRADE = 2;
const TRANSLATIONS_FROM_GRADE = 3;
const LONGEST_TERM = 9, LONGEST_RESULT = 5; // characters that still fit a card
/** Turns per pair within which the round counts as won: a child who knows the pairs needs about one and a half. */
export const TURNS_PER_PAIR = 2.5;
// Where a word fits several answer cards (any "der" card, any "Verb" card) tapping blindly gets further, so
// those boards are always the large one and leave fewer turns.
export const TURNS_PER_PAIR_GROUPED = 2;
const FINE_TURNS_PER_PAIR = 1.75;

// A pair before it is dealt: what one card asks, what the other answers, and the value both stand for.
// Two cards belong together when one asks, the other answers and their values are equal – so "Hund" goes
// with either "der" card.
const pairOf = (ask, answer, value = answer) => ({ ask, answer, value });

function mathsPairs(random, grade, count) {
    const found = new Map(); // result -> pair, so no result comes twice
    const terms = new Set();
    for (let tries = 0; found.size < count; tries++) {
        // after many tries (grades whose tasks are mostly too long for a card) the times tables fill up
        const task = tries < 200 ? mathsTask(grade, random) : times(random);
        if (task.input !== 'number' || task.question.length > LONGEST_TERM || task.answer.length > LONGEST_RESULT) continue;
        if (found.has(task.answer) || terms.has(task.question)) continue;
        terms.add(task.question);
        found.set(task.answer, pairOf(task.question, task.answer));
    }
    return [...found.values()];
}

// Words spread evenly over the groups (the three articles, the three kinds), so every answer card has a partner.
function groupedPairs(random, groups, count, fits) {
    const lists = shuffled(random, groups).map(([name, words]) => ({ name, words: shuffled(random, words.filter((word) => fits(word.de))) }));
    return Array.from({ length: count }, (_, index) => {
        const group = lists[index % lists.length];
        return pairOf(group.words[Math.floor(index / lists.length)].de, group.name);
    });
}

const MODES = {
    maths: (random, grade, count) => ({ prompt: 'Welche Karten gehören zusammen? Aufgabe und Ergebnis!', pairs: mathsPairs(random, grade, count) }),
    article: (random, count, fits) => ({
        grouped: true,
        prompt: 'Finde zu jedem Wort den Artikel: der, die oder das!',
        pairs: groupedPairs(random, ['der', 'die', 'das'].map((article) => [article, NOUNS.filter((noun) => noun.article === article)]), count, fits),
    }),
    kind: (random, count, fits) => ({
        grouped: true,
        prompt: 'Finde zu jedem Wort die Wortart!',
        pairs: groupedPairs(random, [['Nomen', NOUNS], ['Verb', VERBS], ['Adjektiv', ADJECTIVES]], count, fits),
    }),
    // Words that read the same in both languages ("warm") or share a translation would make two cards alike.
    translation: (random, count, fits, field, language) => {
        const words = shuffled(random, [...NOUNS, ...VERBS, ...ADJECTIVES])
            .filter((word) => fits(word.de) && fits(word[field]))
            .filter((word, index, all) => word[field].toLowerCase() !== word.de.toLowerCase() && all.findIndex((other) => other[field] === word[field]) === index);
        return {
            prompt: `Finde zu jedem Wort das Wort auf ${language}!`,
            pairs: words.slice(0, count).map((word) => pairOf(word.de, word[field], word.de)),
        };
    },
};

function roundFor(subject, grade, random, count, fits) {
    if (subject === 'german') return MODES[grade >= KINDS_FROM_GRADE ? pick(random, ['article', 'kind']) : 'article'](random, LARGE.pairs, fits);
    if (subject === 'english' && grade >= TRANSLATIONS_FROM_GRADE) return MODES.translation(random, count, fits, 'en', 'Englisch');
    if (subject === 'italian' && grade >= TRANSLATIONS_FROM_GRADE) return MODES.translation(random, count, fits, 'it', 'Italienisch');
    return MODES.maths(random, grade, count); // maths dragons, and languages before their first words
}

/**
 * One board. -> { prompt, columns, pairs: how many, limit: turns within which it counts as won, cards: [{ text, side: 'ask' | 'answer', value }] } with the
 * cards already shuffled. fits(word): whether a word can be read on a card of this board; the others are left off.
 */
export function newBoard({ subject, grade, random, fits = () => true }) {
    const number = Math.round(Number(grade)) || 1;
    const size = number >= LARGE_FROM_GRADE ? LARGE : SMALL;
    const { prompt, pairs, grouped = false } = roundFor(subject, number, random, size.pairs, fits);
    const cards = pairs.flatMap((pair) => [
        { text: pair.ask, side: 'ask', value: pair.value },
        { text: pair.answer, side: 'answer', value: pair.value },
    ]);
    const limit = Math.floor(pairs.length * (grouped ? TURNS_PER_PAIR_GROUPED : TURNS_PER_PAIR));
    return { prompt, columns: pairs.length === LARGE.pairs ? LARGE.columns : SMALL.columns, pairs: pairs.length, limit, cards: shuffled(random, cards) };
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
