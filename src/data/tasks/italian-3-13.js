// Italian task kinds. See index.js for the shapes.
// School starts Italian in grade 8 at the earliest (Gymnasium, third foreign language), so the steps below are the
// game's own: words first, then topics, colours, days, numbers and phrases, the article from 5, plural and the
// present of essere, avere and a few verbs from 6. The plan for Italienisch 8 to 10 could not be read in
// December 2026 (lehrplanplus.bayern.de did not answer), so nothing here is checked against it.
import { NOUNS, VERBS, ADJECTIVES } from '../words.js';
import { TOPIC_NAMES, TOPIC_WORDS, COLOURS_DAYS, NUMBER_WORDS, PHRASES, ARTICLES, PLURALS, VERB_GAPS } from '../italian.js';

const OWN = 'game\'s own steps; Italian is not a school subject before grade 8, plan for 8–10 not retrieved';

export const KINDS = {
    italianWords: { shape: 'translate', question: 'Was heißt „{de}“ auf Italienisch?', field: 'it', lists: [NOUNS, VERBS, ADJECTIVES], source: OWN },
    italianTopic: { shape: 'sort', question: 'Wozu gehört „{text}“?', groups: TOPIC_NAMES, even: true, items: TOPIC_WORDS, source: OWN },
    italianColourDay: { shape: 'pick', question: 'Was heißt „{word}“ auf Italienisch?', items: COLOURS_DAYS, source: OWN },
    italianNumber: { shape: 'pick', question: 'Welche Zahl ist „{word}“?', items: NUMBER_WORDS, source: OWN },
    italianPhrase: { shape: 'pick', question: 'Was heißt „{word}“ auf Italienisch?', items: PHRASES, source: OWN },
    italianArticle: { shape: 'gap', question: 'Welcher Artikel passt?  {text}', items: ARTICLES, source: OWN },
    italianPlural: { shape: 'pick', question: 'Mehrzahl von „{word}“?', items: PLURALS, source: OWN },
    italianVerb: { shape: 'gap', question: 'Welche Form passt?  {text}', items: VERB_GAPS, source: OWN },
};
