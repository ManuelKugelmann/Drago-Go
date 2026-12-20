// "Drachen-Paare", pure rules. A memory board where a pair is two cards that belong together:
// a term and its result, a word and its article or kind, a German word and its translation.
// Chance comes from the injected `random`.
import { NOUNS, VERBS, ADJECTIVES } from '../../data/words.js';
import { mathsTask } from '../../tasks/maths.js';
import { times } from '../../tasks/maths-primary.js';
import { pick, shuffled } from '../../tasks/chance.js';

const SMALL = { pairs: 6, columns: 3 }; // 3 x 4 cards in grades 1 and 2
const LARGE = { pairs: 8, columns: 4 }; // 4 x 4 cards later
const LARGE_FROM_GRADE = 3;
const KINDS_FROM_GRADE = 2;
const TRANSLATIONS_FROM_GRADE = 3;
const LONGEST_TERM = 9, LONGEST_RESULT = 5; // characters that still fit a card
/** Turns per pair within which the round counts as won: a child who knows the pairs needs about one and a half. */
export const TURNS_PER_PAIR = 2.5;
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
function groupedPairs(random, groups, count) {
    const lists = shuffled(random, groups).map(([name, words]) => ({ name, words: shuffled(random, words) }));
    return Array.from({ length: count }, (_, index) => {
        const group = lists[index % lists.length];
        return pairOf(group.words[Math.floor(index / lists.length)].de, group.name);
    });
}

const MODES = {
    maths: (random, grade, count) => ({ prompt: 'Welche Karten gehören zusammen? Aufgabe und Ergebnis!', pairs: mathsPairs(random, grade, count) }),
    article: (random, grade, count) => ({
        prompt: 'Finde zu jedem Wort den Artikel: der, die oder das!',
        pairs: groupedPairs(random, ['der', 'die', 'das'].map((article) => [article, NOUNS.filter((noun) => noun.article === article)]), count),
    }),
    kind: (random, grade, count) => ({
        prompt: 'Finde zu jedem Wort die Wortart!',
        pairs: groupedPairs(random, [['Nomen', NOUNS], ['Verb', VERBS], ['Adjektiv', ADJECTIVES]], count),
    }),
    // Words that read the same in both languages ("warm") or share a translation would make two cards alike.
    translation: (random, count, field, language) => {
        const words = shuffled(random, [...NOUNS, ...VERBS, ...ADJECTIVES])
            .filter((word, index, all) => word[field].toLowerCase() !== word.de.toLowerCase() && all.findIndex((other) => other[field] === word[field]) === index);
        return {
            prompt: `Finde zu jedem Wort das Wort auf ${language}!`,
            pairs: words.slice(0, count).map((word) => pairOf(word.de, word[field], word.de)),
        };
    },
};

function roundFor(subject, grade, random, count) {
    if (subject === 'german') return MODES[grade >= KINDS_FROM_GRADE ? pick(random, ['article', 'kind']) : 'article'](random, grade, count);
    if (subject === 'english' && grade >= TRANSLATIONS_FROM_GRADE) return MODES.translation(random, count, 'en', 'Englisch');
    if (subject === 'italian' && grade >= TRANSLATIONS_FROM_GRADE) return MODES.translation(random, count, 'it', 'Italienisch');
    return MODES.maths(random, grade, count); // maths dragons, and languages before their first words
}

/**
 * One board. -> { prompt, columns, pairs: how many, cards: [{ text, side: 'ask' | 'answer', value }] } with the
 * cards already shuffled.
 */
export function newBoard({ subject, grade, random }) {
    const number = Math.round(Number(grade)) || 1;
    const size = number >= LARGE_FROM_GRADE ? LARGE : SMALL;
    const { prompt, pairs } = roundFor(subject, number, random, size.pairs);
    const cards = pairs.flatMap((pair) => [
        { text: pair.ask, side: 'ask', value: pair.value },
        { text: pair.answer, side: 'answer', value: pair.value },
    ]);
    return { prompt, columns: size.columns, pairs: size.pairs, cards: shuffled(random, cards) };
}

/** Whether two cards belong together. */
export const isPair = (a, b) => a !== b && a.side !== b.side && a.value === b.value;

/** The round counts as won when the board was cleared within this many turns. */
export const turnLimit = (pairs) => Math.floor(pairs * TURNS_PER_PAIR);
export const isWon = (turns, pairs) => turns <= turnLimit(pairs);

/** How well it went, for the dragon's line: 3 = hardly a wrong turn, 2 = won, 1 = cleared but with too many turns. */
export function rating(turns, pairs) {
    if (turns <= pairs * FINE_TURNS_PER_PAIR) return 3;
    return isWon(turns, pairs) ? 2 : 1;
}
