// "Wörter sortieren", pure rules. One word at a time goes into one of three bins.
// German dragons sort by article and, from grade 2, by kind of word; English and Italian dragons
// sort a German word to its translation. Chance comes from the injected `random`.
import { NOUNS, ARTICLE_NOUNS, VERBS, ADJECTIVES } from '../../data/words.js';
import { MORE_WORDS } from '../../data/english.js';
import { ENGLISH_GAMES_UPPER_FROM } from '../../data/curriculum.js';
import { shuffled } from '../../tasks/chance.js';
import { createFresh } from '../fresh.js';
import { unlike } from '../../tasks/alike.js';

export const WORDS = 10; // words in a round
const EARLIER_WORDS = 2; // of them may be words from before the upper grades, once those have begun
export const NEEDED = 8; // right bins to win – tapping at random almost never gets there

const ARTICLES = ['der', 'die', 'das'];
const KINDS = [['Nomen', NOUNS], ['Verb', VERBS], ['Adjektiv', ADJECTIVES]];
// why a word is of its kind, in a child's words: shown with the right bin
const WHY = { Nomen: 'Das ist ein Ding oder ein Lebewesen: ein Nomen.', Verb: 'Das kann man tun: ein Verb.', Adjektiv: 'So kann etwas sein: ein Adjektiv.' };
const KINDS_FROM_GRADE = 2;
const MORE_ENGLISH_FROM_GRADE = 5;
const FIRST_ENGLISH_TO_GRADE = 5; // later the first words are too easy, as in the tasks
const FIRST_WORDS = [NOUNS, VERBS, ADJECTIVES];

const wordKey = (word) => word.de;

// Each mode returns { prompt, items }: an item is { word, bins: three texts, right, solved, why? }.
// `solved` is what the word card shows once the child has answered, `why` the reason said with it.
const MODES = {
    article(random, fresh) {
        // not the nouns whose plural reads the same: "die Fenster" would be right, too
        const items = fresh.take(random, ARTICLE_NOUNS, WORDS, wordKey).map((noun) => ({
            word: `___ ${noun.de}`, bins: [...ARTICLES], right: noun.article, solved: `${noun.article} ${noun.de}`,
        }));
        return { prompt: 'der, die oder das?', items };
    },
    kind(random, fresh) {
        const tagged = KINDS.flatMap(([name, words]) => words.map((word) => ({ word: word.de, right: name })));
        const names = KINDS.map(([name]) => name);
        const items = fresh.take(random, tagged, WORDS, (item) => item.word).map((item) => ({ ...item, bins: [...names], solved: `${item.word}: ${item.right}`, why: WHY[item.right] }));
        return { prompt: 'Welche Wortart ist das?', items };
    },
    // isNew(word): the words a round leans on; of the others only a few come, more if the new ones run out.
    translation(random, chance, lists, field, language, isNew = () => true) {
        // Each word comes with two other words of its own kind – new ones for a new word where the list has them.
        const all = chance.order(random, lists.flatMap((list) => list.map((word) => ({ word, list }))), ({ word }) => word.de);
        const fresh = all.filter(({ word }) => isNew(word)), earlier = all.filter(({ word }) => !isNew(word));
        const chosen = [...fresh.slice(0, WORDS - EARLIER_WORDS), ...earlier, ...fresh.slice(WORDS - EARLIER_WORDS)].slice(0, WORDS);
        chance.saw(chosen.map(({ word }) => word.de));
        const items = shuffled(random, chosen).map(({ word, list }) => {
            const wrong = unlike(word, list, field); // never a word that is right, too
            const near = wrong.filter((each) => isNew(each) === isNew(word));
            const others = shuffled(random, near.length >= 2 ? near : wrong).slice(0, 2);
            return { word: word.de, bins: shuffled(random, [word, ...others]).map((each) => each[field]), right: word[field], solved: `${word.de} = ${word[field]}` };
        });
        return { prompt: `Was heißt das auf ${language}?`, items };
    },
};

// -> { prompt, items } for one round. A subject or grade without words of its own sorts articles.
export function newRound({ subject, grade, random, fresh = createFresh() }) {
    const number = Math.round(Number(grade)) || 1;
    if (subject === 'english' && number >= 3) {
        // of the later words only those the grade has met; a list needs three words to fill the bins
        const more = number >= MORE_ENGLISH_FROM_GRADE
            ? MORE_WORDS.map((list) => list.filter((word) => (word.from ?? 1) <= number)).filter((list) => list.length >= 3) : [];
        const lists = [...(number <= FIRST_ENGLISH_TO_GRADE ? FIRST_WORDS : []), ...more];
        const isNew = number >= ENGLISH_GAMES_UPPER_FROM ? (word) => (word.from ?? 1) >= ENGLISH_GAMES_UPPER_FROM : undefined;
        return MODES.translation(random, fresh, lists, 'en', 'Englisch', isNew);
    }
    if (subject === 'italian' && number >= 3) return MODES.translation(random, fresh, FIRST_WORDS, 'it', 'Italienisch');
    const mode = number >= KINDS_FROM_GRADE ? fresh.one(random, ['article', 'kind']) : 'article';
    return MODES[mode](random, fresh);
}

export const isRight = (item, bin) => bin === item.right;
export const isWon = (rightAnswers) => rightAnswers >= NEEDED;
