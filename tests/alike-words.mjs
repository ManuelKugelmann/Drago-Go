// What the tests of "no second right answer" share: every word of the lists, and all texts that are right for one.
import { NOUNS, ARTICLE_NOUNS, VERBS, ADJECTIVES } from '../src/data/words.js';
import { MORE_WORDS } from '../src/data/english.js';
import { THEMES_ITALIAN } from '../src/data/italianThemes.js';

export const WORDS = [...NOUNS, ...VERBS, ...ADJECTIVES, ...MORE_WORDS.flat(), ...THEMES_ITALIAN.flatMap(({ words }) => words)];
export const FIELDS = { english: 'en', italian: 'it' };
export const SAME_PLURAL = NOUNS.filter((noun) => !ARTICLE_NOUNS.includes(noun)).map((noun) => noun.de);
/** Every text that is right for a German word: over all rows that carry it (Traum and träumen are both "dream"). */
export const rightFor = (de, field) => new Set(WORDS.filter((word) => word.de === de && word[field]).flatMap((word) => [word[field], ...(word.also?.[field] ?? [])]));
