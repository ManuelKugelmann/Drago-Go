// "Buchstaben-Brücke", pure rules. A word is asked for by a clue; the child taps letter stones in the word's order.
// Every finished word lays one plank; six planks are the bridge. A wrong stone only wobbles, and the bridge is
// always finished: the round counts as won when few stones wobbled. Chance comes from the injected `random`.
// German dragons build a noun from its article and some of its letters, a plural, or the word a short clue
// describes; English and Italian dragons build the translation of a German word.
import { NOUNS, VERBS, ADJECTIVES } from '../../data/words.js';
import { DEFINITIONS } from '../../data/definitions.js';
import { PLURALS } from '../../data/german.js';
import { MORE_WORDS } from '../../data/english.js';
import { integer, shuffled } from '../../tasks/chance.js';

export const WORDS = 6; // words, and planks, in a round
export const WOBBLES_ALLOWED = 6; // wrong stones a won round may have – tapping blindly wobbles far more often

const SHORTEST = 3;
const MORE_ENGLISH_FROM_GRADE = 5;
const FIRST_ENGLISH_TO_GRADE = 5; // like the tasks: after that only the later words
const PLURALS_FROM_GRADE = 2;
const DEFINITIONS_FROM_GRADE = 2;
// letters for the stones that do not belong to the word
const ALPHABET = { german: 'abdefghiklmnoprstuwzäöü', english: 'abcdefghiklmnoprstuwy', italian: 'abcdefgilmnoprstuvz' };
const longest = (grade) => (grade <= 1 ? 5 : grade === 2 ? 6 : grade <= 4 ? 8 : 10);
const spare = (grade) => (grade <= 2 ? 2 : 3);

/** What a stone shows for a letter: capitals, so the child need not think about upper and lower case. */
export const stoneFor = (letter) => (letter === 'ß' ? letter : letter.toUpperCase());

// "Hund" -> "H_n_": the first letter stays, more than half of the others are gaps.
function gapped(random, word) {
    const letters = [...word];
    const hidden = new Set(shuffled(random, letters.map((_, index) => index).slice(1)).slice(0, Math.ceil((letters.length - 1) * 0.6)));
    return letters.map((letter, index) => (hidden.has(index) ? '_' : letter)).join('');
}

// What can be asked: [{ prompt, clue(random), answer, solved }]
function candidates(subject, grade) {
    // a word that is the same in both languages (warm = warm) would only be copied
    const translated = (words, field, language) => words.filter((word) => word[field] && word[field].toLowerCase() !== word.de.toLowerCase()).map((word) => ({
        prompt: `Wie heißt das auf ${language}?`, clue: () => (word.article ? `${word.article} ${word.de}` : word.de), answer: word[field], solved: `${word.de} = ${word[field]}`,
    }));
    const first = [...NOUNS, ...VERBS, ...ADJECTIVES];
    const later = grade >= MORE_ENGLISH_FROM_GRADE ? MORE_WORDS.flat().filter((word) => (word.from ?? 1) <= grade) : [];
    if (subject === 'english' && grade >= 3) return translated([...(grade <= FIRST_ENGLISH_TO_GRADE ? first : []), ...later], 'en', 'Englisch');
    if (subject === 'italian' && grade >= 3) return translated(first, 'it', 'Italienisch');
    const nouns = NOUNS.map((noun) => ({ prompt: 'Welches Wort ist das?', clue: (random) => `${noun.article} ${gapped(random, noun.de)}`, answer: noun.de, solved: `${noun.article} ${noun.de}` }));
    if (grade < PLURALS_FROM_GRADE) return nouns;
    const plurals = PLURALS.map(({ word, forms }) => ({ prompt: 'Wie heißt die Mehrzahl?', clue: () => `${word} – viele …`, answer: forms[0], solved: `${word} – viele ${forms[0]}` }));
    const articles = new Map(NOUNS.map((noun) => [noun.de, noun.article]));
    const described = grade < DEFINITIONS_FROM_GRADE ? [] : DEFINITIONS.filter(({ word }) => articles.has(word))
        .map(({ word, clue }) => ({ prompt: 'Was ist das?', clue: () => clue, answer: word, solved: `${articles.get(word)} ${word}` }));
    return [...nouns, ...plurals, ...described];
}

/**
 * One round: { words: [{ prompt, clue, answer, solved, stones: [what each stone shows] }] }, WORDS of them.
 * The stones are the word's letters and a few others, mixed. A subject or grade without words of its own
 * builds German nouns.
 */
export function newRound({ subject, grade, random }) {
    const number = Math.round(Number(grade)) || 1;
    const usable = candidates(subject, number).filter((word) => /^\p{L}+$/u.test(word.answer) && [...word.answer].length >= SHORTEST);
    const fitting = usable.filter((word) => [...word.answer].length <= longest(number));
    // too few short words: take the shortest there are
    const pool = fitting.length >= WORDS ? fitting : [...usable].sort((a, b) => a.answer.length - b.answer.length).slice(0, Math.max(WORDS, fitting.length));
    const alphabet = [...(ALPHABET[subject] ?? ALPHABET.german)];
    const seen = new Set();
    const words = shuffled(random, pool).filter((word) => !seen.has(word.answer) && seen.add(word.answer)).slice(0, WORDS).map((word) => {
        const letters = [...word.answer];
        const own = new Set(letters.map((letter) => letter.toLowerCase()));
        const others = shuffled(random, alphabet.filter((letter) => !own.has(letter))).slice(0, spare(number));
        return { prompt: word.prompt, clue: word.clue(random), answer: word.answer, solved: word.solved, stones: shuffled(random, [...letters, ...others]).map(stoneFor) };
    });
    return { words };
}

/** A fresh game on a round: { round, current: word, laid: letters of it laid, used: stones of it used, wobbles, done }. */
export const newGame = (round) => ({ round, current: 0, laid: 0, used: [], wobbles: 0, done: false });

/**
 * The child taps stone `index` of the current word.
 * -> { state, result: 'none' (nothing to tap) | 'wobble' (wrong stone) | 'letter' | 'plank' (word finished) | 'bridge' (round finished) }
 * Any stone with the right letter fits, so a letter that comes twice can be taken from either stone.
 */
export function tap(state, index) {
    const word = state.round.words[state.current];
    if (state.done || !word || !Number.isInteger(index) || index < 0 || index >= word.stones.length || state.used.includes(index)) return { state, result: 'none' };
    const letters = [...word.answer];
    if (word.stones[index] !== stoneFor(letters[state.laid])) return { state: { ...state, wobbles: state.wobbles + 1 }, result: 'wobble' };
    if (state.laid + 1 < letters.length) return { state: { ...state, laid: state.laid + 1, used: [...state.used, index] }, result: 'letter' };
    const done = state.current + 1 >= state.round.words.length;
    return { state: { ...state, current: state.current + 1, laid: 0, used: [], done }, result: done ? 'bridge' : 'plank' };
}

export const isWon = (state) => state.done && state.wobbles <= WOBBLES_ALLOWED;
