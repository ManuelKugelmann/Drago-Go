// German, English and Italian tasks from the lists in src/data/. The child taps one of three answers.
// Which kinds a grade gets is in src/data/curriculum.js. Question texts are German because the
// player reads them. Each generator takes (random, grade) and returns a task.
import { LANGUAGE_BY_GRADE } from '../data/curriculum.js';
import { NOUNS, VERBS, ADJECTIVES } from '../data/words.js';
import { PLURALS, SPELLINGS, CASE_GAPS, TENSE_NAMES, TENSE_SENTENCES } from '../data/german.js';
import { MORE_WORDS, GRAMMAR_GAPS } from '../data/english.js';
import { pick, shuffled, weighted } from './chance.js';
import { tapped } from './answers.js';

const ARTICLES = ['der', 'die', 'das'];
const WORD_KINDS = [
    { name: 'Nomen', words: NOUNS },
    { name: 'Verb', words: VERBS },
    { name: 'Adjektiv', words: ADJECTIVES },
];
const FIRST_WORDS = [NOUNS, VERBS, ADJECTIVES];

// An entry with `forms`: the right one first, then two wrong ones.
function fromForms(random, question, [right, ...wrong]) {
    return tapped(random, question, right, wrong);
}

const upTo = (list, grade) => list.filter((entry) => entry.from <= grade);

// The right word plus two other words of the same kind.
function translation(random, lists, field, language) {
    const [word, ...others] = shuffled(random, pick(random, lists));
    return tapped(random, `Was heißt „${word.de}“ auf ${language}?`, word[field], others.map((each) => each[field]));
}

const GENERATORS = {
    article(random) {
        const noun = pick(random, NOUNS);
        return { question: `der, die oder das?  ___ ${noun.de}`, answer: noun.article, input: 'choice', choices: [...ARTICLES] };
    },
    plural(random) {
        const { word, forms } = pick(random, PLURALS);
        return fromForms(random, `Was ist die Mehrzahl von „${word}“?`, forms);
    },
    wordKind(random) {
        const kind = pick(random, WORD_KINDS);
        const word = pick(random, kind.words);
        return { question: `Welche Wortart ist „${word.de}“?`, answer: kind.name, input: 'choice', choices: WORD_KINDS.map((each) => each.name) };
    },
    spelling(random, grade) {
        return fromForms(random, 'Welches Wort ist richtig geschrieben?', pick(random, upTo(SPELLINGS, grade)).forms);
    },
    caseGap(random) {
        const { text, forms } = pick(random, CASE_GAPS);
        return fromForms(random, `Welches Wort passt?  ${text}`, forms);
    },
    tense(random) {
        const sentence = pick(random, TENSE_SENTENCES);
        const [tense, ...others] = shuffled(random, Object.keys(TENSE_NAMES));
        return tapped(random, `Welche Zeit ist das?  „${sentence[tense]}“`, TENSE_NAMES[tense], others.map((each) => TENSE_NAMES[each]));
    },
    words: (random) => translation(random, FIRST_WORDS, 'en', 'Englisch'),
    moreWords: (random) => translation(random, MORE_WORDS, 'en', 'Englisch'),
    italianWords: (random) => translation(random, FIRST_WORDS, 'it', 'Italienisch'),
    grammar(random, grade) {
        const { text, forms } = pick(random, upTo(GRAMMAR_GAPS, grade));
        return fromForms(random, `Welches Wort passt?  ${text}`, forms);
    },
};

// -> a task with input 'choice', or null when the subject has no language tasks for this grade.
export function languageTask(subject, grade, random) {
    const number = Math.round(Number(grade)) || 1;
    const level = LANGUAGE_BY_GRADE[subject]?.findLast((row) => row.from <= number);
    return level ? GENERATORS[weighted(random, level.kinds)](random, number) : null;
}
