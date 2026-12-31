// Vocabulary in chapters: which words belong together, and which chapters a grade has reached. Pure.
// A chapter of words is closed until the school year or the child has come to it (src/storage/chapters.js keeps that). Its id stands in the same list as the topics (topics.js).
import { MORE_WORDS } from '../data/english.js';
import { THEMES } from '../data/englishThemes.js';
import { UNITS } from '../data/units.js';
import { isAdult, wordsClass } from './school.js';

const SIZE = 12; // words of a later chapter, about
const FIRST_LATER = 5;

/** The words that start in a grade and belong to no theme, cut into chapters of about the same length: the nouns first, then the verbs, then what they are like. */
function cut(grade) {
    const words = MORE_WORDS.flat().filter((word) => !word.theme && (word.from ?? FIRST_LATER) === grade), many = Math.max(1, Math.round(words.length / SIZE));
    return Array.from({ length: words.length ? many : 0 }, (_, n) => {
        const own = words.slice(Math.round((n * words.length) / many), Math.round(((n + 1) * words.length) / many));
        return { id: `later-${grade}-${n + 1}`, grade, name: `Neue Wörter ${n + 1}`, words: own.map(({ de }) => de) };
    });
}
const themesOf = (grade) => THEMES.filter((theme) => theme.grade === grade).map(({ id, name, words }) => ({ id, grade, name, words: words.map(({ de }) => de) }));
const LATER = Array.from({ length: 14 - FIRST_LATER }, (_, i) => FIRST_LATER + i).flatMap((grade) => [...themesOf(grade), ...cut(grade)]);

/** Task kind -> its chapters. */
const OF_KIND = { words: UNITS, italianWords: UNITS, moreWords: LATER, upperWords: LATER };
const byWord = new Map([UNITS, LATER].map((units) => [units, new Map(units.flatMap(({ id, words }) => words.map((word) => [word, id])))]));

export const isWords = (kind) => kind in OF_KIND;
/** The id of the chapter a word of such a kind is in. */
export const unitId = (subject, kind, word) => `${subject}:unit:${byWord.get(OF_KIND[kind]).get(word.de)}`;

/**
 * The chapters of words a subject brings in a grade, in the order in which they are opened: [{ id, name, kind, words: German }]
 * Italian begins in another year at every school: it always has all of the first words. Adults have those of all classes up to their level.
 */
export function unitsOf(subject, grade) {
    const kind = subject === 'italian' ? 'italianWords' : subject !== 'english' ? null : grade < FIRST_LATER ? 'words' : 'moreWords';
    if (!kind) return [];
    const own = wordsClass(grade), isOwn = isAdult() ? (unit) => unit.grade <= own : (unit) => unit.grade === own;
    return OF_KIND[kind].filter((unit) => subject === 'italian' || isOwn(unit)).map(({ id, name, words }) => ({ id: `${subject}:unit:${id}`, name, words, kind: kind === 'moreWords' && own >= 9 ? 'upperWords' : kind }));
}
