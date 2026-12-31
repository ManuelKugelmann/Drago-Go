// The words of a foreign language a class has met, one list for each kind of word and each theme: what the games that deal words themselves
// take them from (Buchstaben-Brücke, Drachen-Paare, Wörter sortieren, Obstsalat), the same ones the tasks ask (data/tasks/english-5-13.js, italian-3-13.js). Pure.
import { NOUNS, VERBS, ADJECTIVES } from '../data/words.js';
import { MORE_WORDS } from '../data/english.js';
import { THEMES_ITALIAN } from '../data/italianThemes.js';

const FIRST = [NOUNS, VERBS, ADJECTIVES];
const LATER = { en: MORE_WORDS, it: THEMES_ITALIAN.map(({ words }) => words) };
const LATER_FROM_GRADE = 5; // the later words come in class 5 …
const FIRST_ENGLISH_TO_GRADE = 5; // … and the first English ones end after it. Italian begins late at every school: its first words stay for everybody (data/italianThemes.js)

/**
 * field: 'en' | 'it', the language as the lists name it; grade: a whole number.
 * -> lists of words { de, [field], from?, theme?, also? }, none of them empty. A word's wrong answers come out of its own list (tasks/alike.js).
 */
export function wordsMet(field, grade) {
    const first = field === 'it' || grade <= FIRST_ENGLISH_TO_GRADE ? FIRST : [];
    const later = grade >= LATER_FROM_GRADE ? LATER[field].map((list) => list.filter((word) => (word.from ?? 1) <= grade)) : [];
    return [...first, ...later].map((list) => list.filter((word) => word[field])).filter((list) => list.length);
}
