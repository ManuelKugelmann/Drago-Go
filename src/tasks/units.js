// Vocabulary in chapters: which words belong together, and which chapters a grade has reached. Pure.
// A chapter of words is closed until the school year or the child has come to it (src/storage/chapters.js keeps that). Its id stands in the same list as the topics (topics.js).
import { MORE_WORDS } from '../data/english.js';
import { THEMES } from '../data/englishThemes.js';
import { THEMES_ITALIAN } from '../data/italianThemes.js';
import { UNITS } from '../data/units.js';
import { isAdult, wordsClass } from './school.js';

const SIZE = 12; // words of a later chapter, about
const FIRST_LATER = 5;
const FIRST_ITALIAN = 8; // the class in which Italian can begin

/** The words that start in a grade and belong to no theme, cut into chapters of about the same length: the nouns first, then the verbs, then what they are like. */
function cut(grade) {
    const words = MORE_WORDS.flat().filter((word) => !word.theme && (word.from ?? FIRST_LATER) === grade), many = Math.max(1, Math.round(words.length / SIZE));
    return Array.from({ length: words.length ? many : 0 }, (_, n) => {
        const own = words.slice(Math.round((n * words.length) / many), Math.round(((n + 1) * words.length) / many));
        return { id: `later-${grade}-${n + 1}`, grade, name: `Neue Wörter ${n + 1}`, words: own.map(({ de }) => de) };
    });
}
const unitOf = ({ id, grade, name, words }) => ({ id, grade, name, words: words.map(({ de }) => de) }), themesOf = (grade) => THEMES.filter((theme) => theme.grade === grade).map(unitOf);
const LATER = Array.from({ length: 14 - FIRST_LATER }, (_, i) => FIRST_LATER + i).flatMap((grade) => [...themesOf(grade), ...cut(grade)]);

const LATER_ITALIAN = THEMES_ITALIAN.map(unitOf);

/** Task kind -> its chapters. */
const OF_KIND = { words: UNITS, italianWords: UNITS, italianMoreWords: LATER_ITALIAN, moreWords: LATER, upperWords: LATER };
const byWord = new Map([UNITS, LATER, LATER_ITALIAN].map((units) => [units, new Map(units.flatMap(({ id, words }) => words.map((word) => [word, id])))]));

export const isWords = (kind) => kind in OF_KIND;
/** The id of the chapter a word of such a kind is in. */
export const unitId = (subject, kind, word) => `${subject}:unit:${byWord.get(OF_KIND[kind]).get(word.de)}`;

/**
 * The chapters of words a subject brings in a grade, in the order in which they are opened: [{ id, name, kind, words: German }]. Adults have those of all classes up to their level.
 * Italian begins in another year at every school: it always has all of the first words, and the themes of every class up to the child's; those of its own come first once it has learned a year, for adults the first words do.
 */
export function unitsOf(subject, grade) {
    const as = (kind) => ({ id, name, words }) => ({ id: `${subject}:unit:${id}`, name, words, kind });
    if (subject === 'italian') {
        const first = UNITS.map(as('italianWords')), themes = LATER_ITALIAN.filter((unit) => unit.grade <= grade), isOwn = (unit) => unit.grade === grade && grade > FIRST_ITALIAN && !isAdult();
        return [...themes.filter(isOwn).map(as('italianMoreWords')), ...first, ...themes.filter((unit) => !isOwn(unit)).map(as('italianMoreWords'))];
    }
    if (subject !== 'english') return [];
    const own = wordsClass(grade), kind = grade < FIRST_LATER ? 'words' : own >= 9 ? 'upperWords' : 'moreWords';
    return OF_KIND[kind].filter((unit) => (isAdult() ? unit.grade <= own : unit.grade === own)).map(as(kind));
}
