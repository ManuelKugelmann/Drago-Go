// Italian task kinds. See index.js for the shapes.
import { NOUNS, VERBS, ADJECTIVES } from '../words.js';

export const KINDS = {
    italianWords: { shape: 'translate', question: 'Was heißt „{de}“ auf Italienisch?', field: 'it', lists: [NOUNS, VERBS, ADJECTIVES] },
};
