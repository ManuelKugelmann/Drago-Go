// English task kinds that start in the Grundschule (grades 3–4). See index.js for the shapes.
import { NOUNS, VERBS, ADJECTIVES } from '../words.js';

export const KINDS = {
    words: { shape: 'translate', question: 'Was heißt „{de}“ auf Englisch?', field: 'en', lists: [NOUNS, VERBS, ADJECTIVES], source: 'first words of the game; not checked against the plan yet' },
};
