// German task kinds that start in the Grundschule (grades 1–4). See index.js for the shapes.
import { NOUNS, VERBS, ADJECTIVES } from '../words.js';
import { PLURALS, SPELLINGS, CASE_GAPS, TENSE_NAMES, TENSE_TIMES, TENSE_SENTENCES } from '../german.js';

const grouped = (words, group) => words.map((word) => ({ text: word.de, group }));
// Every sentence in every tense, sorted by the names in `names`.
const byTense = (names) => TENSE_SENTENCES.flatMap((sentence) => Object.keys(names).map((tense) => ({ text: sentence[tense], group: names[tense] })));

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
    // grades 3 and 4: when does it happen; the names of the tenses come from grade 5 on
    tenseTime: { shape: 'sort', question: 'Wann passiert das?  „{text}“', groups: ['jetzt', 'früher', 'später'], items: byTense(TENSE_TIMES) },
    tense: { shape: 'sort', question: 'Welche Zeit ist das?  „{text}“', groups: Object.values(TENSE_NAMES), items: byTense(TENSE_NAMES) },
};
