// "Buchstaben-Brücke", pure rules. A word is asked for by a clue; the child taps letter stones for the places that
// are still empty, in the word's order. Every finished word lays one plank; six planks are the bridge. A wrong
// stone only wobbles, and the bridge is always finished: the round counts as won when few stones wobbled.
// Chance comes from the injected `random`.
// German dragons fill the gaps of a noun that a short clue describes (some letters stand there already and are
// not asked for again), build a plural, or build the whole described word; from grade 7 on the words are foreign words and,
// later, the terms of the German lessons, with gaps. English and Italian dragons build the translation of a German word.
// Every word has as many places as letters, and its clue fits no other word we know.
// In classes 1 and 2 a noun that is painted for the game (data/pictures.js) brings its picture along: the sign shows it in place of the words,
// and most words of a round are such ones. Only things with one everyday name: with nothing to choose from, "Möhre" would be built for the carrot.
import { NOUNS, VERBS, ADJECTIVES } from '../../data/words.js';
import { DEFINITIONS } from '../../data/definitions.js';
import { PICTURES } from '../../data/pictures.js';
import { PLURALS } from '../../data/german.js';
import { FOREIGN_WORDS, TERMS } from '../../data/german-secondary.js';
import { MORE_WORDS } from '../../data/english.js';
import { shuffled } from '../../tasks/chance.js';
import { unitsOf } from '../../tasks/units.js';
import { createFresh } from '../fresh.js';

export const WORDS = 6; // words, and planks, in a round
export const WOBBLES_ALLOWED = 6; // wrong stones a won round may have – tapping blindly wobbles far more often

const SHORTEST = 3;
const MORE_ENGLISH_FROM_GRADE = 5;
const FIRST_ENGLISH_TO_GRADE = 5; // like the tasks: after that only the later words
const PLURALS_FROM_GRADE = 2;
const DEFINITIONS_FROM_GRADE = 2;
const GAPS_TO_GRADE = 4; // later the described nouns are built whole
const PAINTED_WORDS = { 1: 4, 2: 3 }; // of a round's words so many are painted ones: who is just learning to read cannot read what describes a word
const PAINTED = PICTURES.filter(({ clear, article }) => clear && article);
const FOREIGN_FROM_GRADE = 7; // a year after the tasks begin with them; the terms, too, come a year after they were learnt
// letters for the stones that do not belong to the word
const ALPHABET = { german: 'abdefghiklmnoprstuwzäöü', english: 'abcdefghiklmnoprstuwy', italian: 'abcdefgilmnoprstuvz' };
const longest = (grade) => (grade <= 1 ? 5 : grade === 2 ? 6 : grade <= 4 ? 8 : 10);
const spare = (grade) => (grade <= 2 ? 2 : 3);
const FEWEST_STONES = 6; // a word with few gaps gets more stones that do not fit, so there is something to choose from

/** What a stone shows for a letter: capitals, so the child need not think about upper and lower case. */
export const stoneFor = (letter) => (letter === 'ß' ? letter : letter.toUpperCase());

const lettersOf = (word) => [...word.toLowerCase()];
/** Every German word of the game, as letters: a noun with gaps must not be mistaken for one of them. */
export const KNOWN = [...new Set([...NOUNS, ...VERBS, ...ADJECTIVES].map((word) => word.de).concat(PAINTED.map(({ word }) => word), PLURALS.flatMap(({ word, forms }) => [word, forms[0]]), FOREIGN_WORDS.map(({ word }) => word), TERMS.map(({ forms }) => forms[0])).map((word) => word.toLowerCase()))].map(lettersOf);

/**
 * "Hund" -> [1, 3] ("H_n_"): the places the child fills. The first letter stays, and of the others up to more than
 * half become gaps – but only as long as the letters that stay fit no other known word of the same length
 * ("St___" could be Stern, Stuhl, Stift or Stein, so one of the letters that tell them apart stays).
 */
export function gapsFor(random, word) {
    const letters = lettersOf(word);
    const rivals = KNOWN.filter((other) => other.length === letters.length && other.some((letter, index) => letter !== letters[index]));
    const wanted = Math.ceil((letters.length - 1) * 0.6);
    const gaps = [];
    for (const index of shuffled(random, letters.map((_, at) => at).slice(1))) {
        if (gaps.length >= wanted) break;
        const told = (rival) => rival.some((letter, at) => at !== index && !gaps.includes(at) && letter !== letters[at]);
        if (rivals.every(told)) gaps.push(index);
    }
    return gaps.sort((a, b) => a - b);
}

// What can be asked: [{ prompt, clue, picture?, lead?, gaps?(random), answer, solved, chapter }]; without gaps() every letter is asked for.
// picture: a painting under public/art/ that shows the word, for the sign.
// chapter: of the exercise book, what a word that was built counts for (src/tasks/chapters.js); a translated word counts for the chapter of words it stands in, or for none.
function candidates(subject, grade) {
    // a word that is the same in both languages (warm = warm) would only be copied
    const units = unitsOf(subject, grade);
    const translated = (words, field, language) => words.filter((word) => word[field] && word[field].toLowerCase() !== word.de.toLowerCase()).map((word) => ({
        prompt: `Wie heißt das auf ${language}?`, clue: word.article ? `${word.article} ${word.de}` : word.de, answer: word[field], solved: `${word.de} = ${word[field]}`,
        chapter: units.find((unit) => unit.words.includes(word.de))?.id ?? null,
    }));
    const first = [...NOUNS, ...VERBS, ...ADJECTIVES];
    const later = grade >= MORE_ENGLISH_FROM_GRADE ? MORE_WORDS.flat().filter((word) => (word.from ?? 1) <= grade) : [];
    if (subject === 'english' && grade >= 3) return translated([...(grade <= FIRST_ENGLISH_TO_GRADE ? first : []), ...later], 'en', 'Englisch');
    if (subject === 'italian' && grade >= 3) return translated(first, 'it', 'Italienisch');
    if (grade >= FOREIGN_FROM_GRADE) return [
        ...FOREIGN_WORDS.map(({ word, forms }) => ({ prompt: 'Wie heißt das Fremdwort?', clue: `„${forms[0]}“`, answer: word, solved: `${word} = ${forms[0]}`, chapter: 'german:foreignWord' })),
        ...TERMS.filter(({ from }) => from < grade).map(({ word, forms }) => ({ prompt: 'Wie heißt das?', clue: word, answer: forms[0], solved: forms[0], chapter: 'german:term' })),
    ].map((word) => ({ ...word, gaps: (random) => gapsFor(random, word.answer) }));
    const articles = new Map([...PAINTED.map(({ word, article }) => [word, article]), ...NOUNS.map((noun) => [noun.de, noun.article])]); // some painted things stand in no list of words
    const painted = new Map(PAINTED_WORDS[grade] ? PAINTED.map(({ word, picture }) => [word, { picture }]) : []);
    const described = DEFINITIONS.filter(({ word }) => articles.has(word))
        .map(({ word, clue }) => ({ prompt: 'Was ist das?', clue, ...painted.get(word), lead: articles.get(word), answer: word, solved: `${articles.get(word)} ${word}`, chapter: 'german:spelling' }));
    const nouns = described.map((word) => ({ ...word, prompt: 'Welches Wort ist das?', gaps: (random) => gapsFor(random, word.answer) }));
    if (grade < PLURALS_FROM_GRADE) return nouns;
    const plurals = PLURALS.map(({ word, forms }) => ({ prompt: 'Wie heißt die Mehrzahl?', clue: `${word} – viele …`, answer: forms[0], solved: `${word} – viele ${forms[0]}`, chapter: 'german:plural' }));
    return [...(grade > GAPS_TO_GRADE ? [] : nouns), ...plurals, ...(grade < DEFINITIONS_FROM_GRADE ? [] : described)];
}

/**
 * One round: { words: [{ prompt, clue, picture?, lead?, answer, solved, chapter, gaps, stones: [what each stone shows] }] }, WORDS of them.
 * lead: a word that stands before the places (the article). gaps: the places of the answer the child fills, in
 * order – the other letters stand there from the start. The stones are the letters of the gaps and a few that
 * are not in the word, mixed. A subject or grade without words of its own builds German nouns.
 */
export function newRound({ subject, grade, random, fresh = createFresh() }) {
    const number = Math.round(Number(grade)) || 1;
    const usable = candidates(subject, number).filter((word) => /^\p{L}+$/u.test(word.answer) && [...word.answer].length >= SHORTEST);
    const fitting = usable.filter((word) => [...word.answer].length <= longest(number));
    // too few short words: take the shortest there are
    const pool = fitting.length >= WORDS ? fitting : [...usable].sort((a, b) => a.answer.length - b.answer.length).slice(0, Math.max(WORDS, fitting.length));
    const alphabet = [...(ALPHABET[subject] ?? ALPHABET.german)];
    const seen = new Set();
    const words = [];
    // as many painted words as the class gets, and the others; where one kind runs out, the second go fills up with the other
    const ordered = fresh.order(random, pool, (one) => one.answer), lean = PAINTED_WORDS[number] ?? 0;
    for (const [word, filling] of [false, true].flatMap((second) => ordered.map((one) => [one, second]))) {
        if (words.length >= WORDS) break;
        const painted = words.filter((one) => one.picture).length;
        if (seen.has(word.answer) || (!filling && (word.picture ? painted >= lean : words.length - painted >= WORDS - lean))) continue;
        const letters = [...word.answer];
        const gaps = word.gaps ? word.gaps(random) : letters.map((_, index) => index);
        if (!gaps.length) continue; // no letter of it can be left out without another word fitting
        seen.add(word.answer);
        const own = new Set(letters.map((letter) => letter.toLowerCase()));
        const others = shuffled(random, alphabet.filter((letter) => !own.has(letter))).slice(0, Math.max(spare(number), FEWEST_STONES - gaps.length));
        const stones = shuffled(random, [...gaps.map((index) => letters[index]), ...others]).map(stoneFor);
        words.push({ prompt: word.prompt, clue: word.clue, ...(word.picture ? { picture: word.picture } : {}), lead: word.lead, answer: word.answer, solved: word.solved, chapter: word.chapter, gaps, stones });
    }
    fresh.saw(words.map((word) => word.answer));
    return { words: lean ? shuffled(random, words) : words }; // the painted ones are few in the list and would all come last
}

/** A fresh game on a round: { round, current: word, laid: gaps of it filled, used: stones of it used, wobbles, done }. */
/** Of the exercise book: a word counts there when it was built with so many wrong stones at the most (the second go). */
export const COUNTED_WOBBLES = 1;

export const newGame = (round) => ({ round, current: 0, laid: 0, used: [], wobbles: 0, done: false });

/**
 * The child taps stone `index` of the current word.
 * -> { state, result: 'none' (nothing to tap) | 'wobble' (wrong stone) | 'letter' | 'plank' (word finished) | 'bridge' (round finished) }
 * The stone must carry the letter of the next gap. Any stone with that letter fits, so a letter that comes
 * twice can be taken from either stone.
 */
export function tap(state, index) {
    const word = state.round.words[state.current];
    if (state.done || !word || !Number.isInteger(index) || index < 0 || index >= word.stones.length || state.used.includes(index)) return { state, result: 'none' };
    const letters = [...word.answer];
    if (word.stones[index] !== stoneFor(letters[word.gaps[state.laid]])) return { state: { ...state, wobbles: state.wobbles + 1 }, result: 'wobble' };
    if (state.laid + 1 < word.gaps.length) return { state: { ...state, laid: state.laid + 1, used: [...state.used, index] }, result: 'letter' };
    const done = state.current + 1 >= state.round.words.length;
    return { state: { ...state, current: state.current + 1, laid: 0, used: [], done }, result: done ? 'bridge' : 'plank' };
}

export const isWon = (state) => state.done && state.wobbles <= WOBBLES_ALLOWED;
