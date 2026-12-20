// "Wörter sortieren", pure rules. One word at a time goes into one of three bins.
// German dragons sort by article and, from grade 2, by kind of word; English and Italian dragons
// sort a German word to its translation. Chance comes from the injected `random`.
import { NOUNS, VERBS, ADJECTIVES } from '../../data/words.js';
import { MORE_WORDS } from '../../data/english.js';
import { pick, shuffled } from '../../tasks/chance.js';

export const WORDS = 10; // words in a round
export const NEEDED = 8; // right bins to win – tapping at random almost never gets there

const ARTICLES = ['der', 'die', 'das'];
const KINDS = [['Nomen', NOUNS], ['Verb', VERBS], ['Adjektiv', ADJECTIVES]];
const KINDS_FROM_GRADE = 2;
const MORE_ENGLISH_FROM_GRADE = 5;
const FIRST_ENGLISH_TO_GRADE = 5; // later the first words are too easy, as in the tasks
const FIRST_WORDS = [NOUNS, VERBS, ADJECTIVES];

// Each mode returns { prompt, items }: an item is { word, bins: three texts, right, solved }.
// `solved` is what the word card shows once the child has answered.
const MODES = {
    article(random) {
        const items = shuffled(random, NOUNS).slice(0, WORDS).map((noun) => ({
            word: `___ ${noun.de}`, bins: [...ARTICLES], right: noun.article, solved: `${noun.article} ${noun.de}`,
        }));
        return { prompt: 'der, die oder das?', items };
    },
    kind(random) {
        const tagged = KINDS.flatMap(([name, words]) => words.map((word) => ({ word: word.de, right: name })));
        const names = KINDS.map(([name]) => name);
        const items = shuffled(random, tagged).slice(0, WORDS).map((item) => ({ ...item, bins: [...names], solved: `${item.word}: ${item.right}` }));
        return { prompt: 'Welche Wortart ist das?', items };
    },
    translation(random, lists, field, language) {
        // Each word comes with two other words of its own kind.
        const all = lists.flatMap((list) => list.map((word) => ({ word, list })));
        const items = shuffled(random, all).slice(0, WORDS).map(({ word, list }) => {
            const others = shuffled(random, list.filter((each) => each !== word)).slice(0, 2);
            return { word: word.de, bins: shuffled(random, [word, ...others]).map((each) => each[field]), right: word[field], solved: `${word.de} = ${word[field]}` };
        });
        return { prompt: `Was heißt das auf ${language}?`, items };
    },
};

// -> { prompt, items } for one round. A subject or grade without words of its own sorts articles.
export function newRound({ subject, grade, random }) {
    const number = Math.round(Number(grade)) || 1;
    if (subject === 'english' && number >= 3) {
        // of the later words only those the grade has met; a list needs three words to fill the bins
        const more = number >= MORE_ENGLISH_FROM_GRADE
            ? MORE_WORDS.map((list) => list.filter((word) => (word.from ?? 1) <= number)).filter((list) => list.length >= 3) : [];
        const lists = [...(number <= FIRST_ENGLISH_TO_GRADE ? FIRST_WORDS : []), ...more];
        return MODES.translation(random, lists, 'en', 'Englisch');
    }
    if (subject === 'italian' && number >= 3) return MODES.translation(random, FIRST_WORDS, 'it', 'Italienisch');
    const mode = number >= KINDS_FROM_GRADE ? pick(random, ['article', 'kind']) : 'article';
    return MODES[mode](random);
}

export const isRight = (item, bin) => bin === item.right;
export const isWon = (rightAnswers) => rightAnswers >= NEEDED;
