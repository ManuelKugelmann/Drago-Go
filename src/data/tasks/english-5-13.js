// English task kinds from grade 5 on. See index.js for the shapes.
import { MORE_WORDS, GRAMMAR_GAPS } from '../english.js';

export const KINDS = {
    moreWords: { shape: 'translate', question: 'Was heißt „{de}“ auf Englisch?', field: 'en', lists: MORE_WORDS, source: 'not checked against the plan yet' },
    grammar: { shape: 'gap', question: 'Welches Wort passt?  {text}', items: GRAMMAR_GAPS, source: 'not checked against the plan yet' },
};
