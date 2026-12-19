// German, English and Italian tasks from the word lists in src/data/words.js.
// The child taps one of three answers. Question texts are German because the player reads them.
import { NOUNS, VERBS, ADJECTIVES } from '../data/words.js';
import { integer, pick, shuffled } from './chance.js';

const ARTICLES = ['der', 'die', 'das'];
const WORD_KINDS = [
    { name: 'Nomen', words: NOUNS },
    { name: 'Verb', words: VERBS },
    { name: 'Adjektiv', words: ADJECTIVES },
];
// Word kinds are named in class from this grade on; before that German asks for articles only.
const WORD_KINDS_FROM_GRADE = 3;
const LANGUAGES = { english: { field: 'en', name: 'Englisch' }, italian: { field: 'it', name: 'Italienisch' } };

function articleTask(random) {
    const noun = pick(random, NOUNS);
    return { question: `der, die oder das?  ___ ${noun.de}`, answer: noun.article, choices: [...ARTICLES] };
}

function wordKindTask(random) {
    const kind = pick(random, WORD_KINDS);
    const word = pick(random, kind.words);
    return { question: `Welche Wortart ist „${word.de}“?`, answer: kind.name, choices: WORD_KINDS.map((each) => each.name) };
}

// The right word plus two other words of the same kind, in random order.
function translationTask(random, { field, name }) {
    const { words } = pick(random, WORD_KINDS);
    const [word, ...others] = shuffled(random, words);
    const choices = shuffled(random, [word, others[0], others[1]]).map((each) => each[field]);
    return { question: `Was heißt „${word.de}“ auf ${name}?`, answer: word[field], choices };
}

function germanTask(grade, random) {
    const withKinds = Number(grade) >= WORD_KINDS_FROM_GRADE && integer(random, 0, 1) === 1;
    return withKinds ? wordKindTask(random) : articleTask(random);
}

// -> a task with input 'choice', or null when the subject is not a language.
export function languageTask(subject, grade, random) {
    const task = subject === 'german' ? germanTask(grade, random) : LANGUAGES[subject] && translationTask(random, LANGUAGES[subject]);
    return task ? { ...task, input: 'choice' } : null;
}
