// "Wörter sortieren", pure rules. One word at a time goes into one of three bins.
// German dragons sort by article, by kind of word, and later sentences by their tense, their parts, their clauses (data/sorts.js);
// English and Italian dragons sort a German word to its translation. Chance comes from the injected `random`.
import { NOUNS, VERBS, ADJECTIVES } from '../../data/words.js';
import { MORE_WORDS } from '../../data/english.js';
import { ENGLISH_GAMES_UPPER_FROM } from '../../data/curriculum.js';
import { LONGEST_ON_A_SIGN, LONGEST_ON_THE_BOARD, SORTS, SORTS_BY_GRADE } from '../../data/sorts.js';
import { VERDICT_WORDS } from '../../data/verdicts.js';
import { LANGUAGE_KINDS } from '../../data/tasks/index.js';
import { explained } from '../../tasks/language.js';
import { pick, shuffled } from '../../tasks/chance.js';
import { createFresh } from '../fresh.js';
import { unlike } from '../../tasks/alike.js';

export const WORDS = 10; // words in a round
const EARLIER_WORDS = 2; // of them may be words from before the upper grades, once those have begun
export const NEEDED = 8; // right bins to win – tapping at random almost never gets there

const BINS = 3, FEWEST = 5; // a bin has so many words to choose from, or it is not among the three
const MORE_ENGLISH_FROM_GRADE = 5;
const FIRST_ENGLISH_TO_GRADE = 5; // later the first words are too easy, as in the tasks
const FIRST_WORDS = [NOUNS, VERBS, ADJECTIVES];

const threes = (names) => names.flatMap((a, at) => names.slice(at + 1).flatMap((b, on) => names.slice(at + on + 2).map((c) => [a, b, c])));
// The words of each bin, none that belongs to two of them ("auf" beside adverbs); the bin with the fewest words first.
const ownWords = (items, bins) => bins.map((name) => items.filter(({ group, also = [] }) => group === name && !also.some((other) => bins.includes(other)))).sort((a, b) => a.length - b.length);

// Each mode returns { prompt, items }: an item is { word, bins: three texts, right, solved, why? }.
// `solved` is what the board shows once the child has answered (a sentence stays as it is: the right sign says the rest), `why` the reason said after a miss.
const MODES = {
    // German: a kind of the tasks whose items lie in groups. Three of its groups are the bins of the round, and each gets as many words as the others.
    sorted(random, fresh, grade) {
        const id = fresh.one(random, SORTS_BY_GRADE.findLast(({ from }) => from <= grade).kinds), kind = LANGUAGE_KINDS[id], { ask, before = '' } = SORTS[id];
        const known = kind.items.filter(({ text, from = 1, to = Infinity }) => from <= grade && grade <= to && before.length + text.length <= LONGEST_ON_THE_BOARD);
        const names = kind.groups.filter((name) => name.split(' ').every((word) => word.length <= LONGEST_ON_A_SIGN));
        const { bins, own } = pick(random, threes(names).map((bins) => ({ bins, own: ownWords(known, bins) })).filter(({ own }) => own[0].length >= FEWEST));
        let left = WORDS; // the first bins may have too few: the others make up for it
        const items = own.flatMap((list, at) => {
            const taken = fresh.take(random, list, Math.round(left / (BINS - at)), ({ text }) => text);
            left -= taken.length;
            return taken;
        }).map((item) => ({
            word: `${before}${item.text}`, bins: [...bins], right: item.group, why: explained(kind, item, item.group),
            solved: before ? `${item.group} ${item.text}` : item.text.includes(' ') ? item.text : `${item.text}: ${item.group}`,
        }));
        return { prompt: ask, items: shuffled(random, items), chapter: `german:${id}` }; // the sort is a kind of task, and so a chapter of the exercise book
    },
    // isNew(word): the words a round leans on; of the others only a few come, more if the new ones run out.
    translation(random, chance, lists, field, language, isNew = () => true) {
        // Each word comes with two other words of its own kind – new ones for a new word where the list has them.
        // no sign says "right" or "wrong": it would look like the verdict, not like a word
        const told = lists.map((list) => list.filter((word) => !VERDICT_WORDS.includes(word.de)));
        const all = chance.order(random, told.flatMap((list) => list.map((word) => ({ word, list }))), ({ word }) => word.de);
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

// -> { prompt, items, chapter? } for one round. A subject or grade without words of its own sorts German ones.
// chapter: of the exercise book, where every word sorted right counts; translations count nowhere (their chapters go by lists of words).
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
    return MODES.sorted(random, fresh, Math.max(1, number));
}

export const isRight = (item, bin) => bin === item.right;
export const isWon = (rightAnswers) => rightAnswers >= NEEDED;
