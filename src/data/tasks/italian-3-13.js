// Italian task kinds. See index.js for the shapes.
// School starts Italian in grade 8 at the earliest (Gymnasium, third foreign language), so the steps below are the
// game's own: words first, then topics, colours, days, numbers and phrases, the article from 5, plural and the
// present of essere, avere and a few verbs from 6. From grade 8 the grammar rows follow LehrplanPLUS Gymnasium
// Italienisch (3. Fremdsprache) 8, 9 and 10, "Verfügen über sprachliche Mittel", read in December 2026.
import { nextNumbers, sumsInWords, timesInWords } from './counting.js';
import { colourDayBack, nextAndBefore, numbersBack, phrasesBack } from './turned.js';
import { PICTURES_ITALIAN, SENTENCES_ITALIAN } from '../pictures.js';
import { NOUNS, VERBS, ADJECTIVES } from '../words.js';
import { TOPIC_NAMES, TOPIC_WORDS, COLOURS_DAYS, NUMBER_WORDS, PHRASES, ARTICLES, PLURALS, VERB_GAPS, GRAMMAR_GAPS } from '../italian.js';
import { TALK } from '../italianTalk.js';
import { THEMES_ITALIAN } from '../italianThemes.js';

const OWN = 'game\'s own steps; Italian is not a school subject before grade 8';
const EIGHT = 'game\'s own before grade 8; Gym Italienisch 8: articles, singular and plural, presente';

export const KINDS = {
    italianWords: { shape: 'translate', question: 'Was heißt „{de}“ auf Italienisch?', field: 'it', lists: [NOUNS, VERBS, ADJECTIVES], source: OWN },
    italianMoreWords: { shape: 'translate', question: 'Was heißt „{de}“ auf Italienisch?', field: 'it', lists: THEMES_ITALIAN.map(({ words }) => words), source: 'game\'s own word list; not checked against a plan' },
    italianPicture: { shape: 'picture', question: 'Che cos’è?', items: PICTURES_ITALIAN, source: OWN },
    italianSentence: { shape: 'picture', question: 'Che cosa è vero?  {text}', items: SENTENCES_ITALIAN, source: OWN },
    italianTopic: { shape: 'sort', question: 'Wozu gehört „{text}“?', turned: 'Welches Wort gehört zu „{group}“?', groups: TOPIC_NAMES, even: true, items: TOPIC_WORDS, source: OWN },
    italianColourDay: { shape: 'pick', question: 'Was heißt „{word}“ auf Italienisch?', items: [...COLOURS_DAYS, ...colourDayBack(COLOURS_DAYS, { rosa: 'rosa' }), ...nextAndBefore('italian')], source: OWN },
    italianNumber: { shape: 'pick', question: 'Welche Zahl ist „{word}“?', items: [...NUMBER_WORDS, ...numbersBack('italian', NUMBER_WORDS), ...nextNumbers('italian', 6), ...sumsInWords('italian'), ...timesInWords('italian', 5)], source: OWN },
    italianPhrase: { shape: 'pick', question: 'Was heißt „{word}“ auf Italienisch?', items: [...PHRASES, ...phrasesBack(PHRASES), ...TALK], source: OWN },
    italianArticle: { shape: 'gap', question: 'Welcher Artikel passt?  {text}', items: ARTICLES, source: EIGHT },
    italianPlural: { shape: 'pick', question: 'Mehrzahl von „{word}“?', items: PLURALS, source: EIGHT },
    italianVerb: { shape: 'gap', question: 'Welche Form passt?  {text}', items: VERB_GAPS, source: EIGHT },
    italianGrammar: {
        shape: 'gap', question: 'Was fehlt?  {text}', items: GRAMMAR_GAPS,
        source: 'Gym Italienisch 8: passato prossimo, preposizioni articolate, c’è / ci sono, pronouns, imperativo, condizionale; 9: imperfetto, futuro, congiuntivo, comparison, partitive, ci / ne; 10: periodo ipotetico, passive, pronomi doppi, trapassato',
    },
};
