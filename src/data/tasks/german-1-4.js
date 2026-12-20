// German task kinds that start in the Grundschule (grades 1–4). See index.js for the shapes.
import { NOUNS, VERBS, ADJECTIVES } from '../words.js';
import { PLURALS, SPELLINGS, CASE_GAPS, TENSE_NAMES, TENSE_SENTENCES } from '../german.js';

const grouped = (words, group) => words.map((word) => ({ text: word.de, group }));

export const KINDS = {
    article: {
        shape: 'sort', question: 'der, die oder das?  ___ {text}', groups: ['der', 'die', 'das'],
        items: NOUNS.map((noun) => ({ text: noun.de, group: noun.article })),
    },
    plural: { shape: 'pick', question: 'Was ist die Mehrzahl von „{word}“?', items: PLURALS },
    wordKind: {
        shape: 'sort', question: 'Welche Wortart ist „{text}“?', groups: ['Nomen', 'Verb', 'Adjektiv'], even: true,
        items: [...grouped(NOUNS, 'Nomen'), ...grouped(VERBS, 'Verb'), ...grouped(ADJECTIVES, 'Adjektiv')],
    },
    spelling: { shape: 'gap', question: 'Welches Wort ist richtig geschrieben?', items: SPELLINGS },
    caseGap: { shape: 'gap', question: 'Welches Wort passt?  {text}', items: CASE_GAPS },
    tense: {
        shape: 'sort', question: 'Welche Zeit ist das?  „{text}“', groups: Object.values(TENSE_NAMES),
        items: TENSE_SENTENCES.flatMap((sentence) => Object.keys(TENSE_NAMES).map((tense) => ({ text: sentence[tense], group: TENSE_NAMES[tense] }))),
    },
};
