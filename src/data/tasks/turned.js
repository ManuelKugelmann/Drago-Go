// Colours, days, months and numbers of a foreign language asked in other ways than "Was heißt „rot“ auf Englisch?": the other way round, and which day or month comes next.
// An item made here has its own question (`asks`), its own words after a miss (`why`, `hint`), and a `set`: only answers of the same set can stand beside its own.
import { inWords } from '../numberwords.js';

const HERE = { english: 'Englisch', italian: 'Italienisch' };
export const DAYS = {
    german: 'Montag Dienstag Mittwoch Donnerstag Freitag Samstag Sonntag'.split(' '),
    english: 'Monday Tuesday Wednesday Thursday Friday Saturday Sunday'.split(' '),
    italian: 'lunedì martedì mercoledì giovedì venerdì sabato domenica'.split(' '),
};
export const MONTHS = {
    german: 'Januar Februar März April Mai Juni Juli August September Oktober November Dezember'.split(' '),
    english: 'January February March April May June July August September October November December'.split(' '),
    italian: 'gennaio febbraio marzo aprile maggio giugno luglio agosto settembre ottobre novembre dicembre'.split(' '),
};
const LATER = 4; // the class from which on the months are asked, and what came before

/** rows: { word: 'rot', forms: ['red', 'green', 'blue'] } -> "Was heißt „red“ auf Deutsch?"; alone: words that are only ever a wrong answer, with what they mean. */
export function colourDayBack(rows, alone = {}) {
    const german = new Map([...Object.entries(alone), ...rows.map(({ word, forms }) => [forms[0], word])]);
    return rows.filter(({ word, forms }) => word !== forms[0]).map(({ word, forms, ...rest }) => ({ ...rest, word: forms[0], forms: forms.map((one) => german.get(one)), asks: 'Was heißt „{word}“ auf Deutsch?', set: 'back' }));
}

const LONGEST = 18; // letters of an answer
const CLOSE = [['Bis bald', 'Bis später'], ['Natürlich!', 'Einverstanden'], ['Gern geschehen', 'Kein Problem'], ['Schönen Abend!', 'Guten Abend'], ['Gern geschehen', 'Natürlich!'], ['Guten Abend', 'Auf Wiedersehen'], ['Es ist mir egal', 'Kein Problem']]; // never beside each other: either could be meant
const mark = (text) => (/[?!]$/.exec(text) ?? [''])[0], STEP = 5; // through the list, for other answers
/** rows: { word: 'Guten Morgen', forms: ['buongiorno', 'buonanotte', 'buonasera'] } -> "Was heißt „buongiorno“ auf Deutsch?"; the wrong answers are what those two mean, or other phrases of that kind for the class. */
export function phrasesBack(rows) {
    const german = new Map(rows.map(({ word, forms }) => [forms[0], word])), short = rows.filter(({ word }) => word.length <= LONGEST);
    return short.map(({ word, forms: [said, ...wrong], ...rest }, at) => {
        const known = short.filter((one) => (one.from ?? 1) <= (rest.from ?? 1)), others = [...known.filter((one) => mark(one.word) === mark(word)), ...known].map((one) => one.word), turned = others.map((_, i) => others[(at + i * STEP) % others.length]);
        const fits = [...new Set([...wrong.map((one) => german.get(one)).filter((one) => one?.length <= LONGEST), ...turned.filter((one) => mark(one) === mark(word)), ...others])].filter((one) => one !== word && !CLOSE.some((pair) => pair.includes(one) && pair.includes(word)));
        return { ...rest, word: said, forms: [word, ...fits.slice(0, 2)], asks: 'Was heißt „{word}“ auf Deutsch?', set: 'back', why: '„{word}“ heißt „{answer}“.' };
    });
}

/** "Welcher Tag kommt nach „Monday“?" and "vor", the same with months. */
export function nextAndBefore(language) {
    const row = (names, what) => names[language].flatMap((word, at) => [1, -1].map((step) => {
        const one = (list, by) => list[(at + by * step + 2 * list.length) % list.length], before = step < 0;
        const here = `„${word}“ ist der ${names.german[at]}.`;
        return {
            word, forms: [one(names[language], 1), one(names[language], -1), one(names[language], 2)], set: 'next',
            asks: `Welcher ${what} kommt ${before ? 'vor' : 'nach'} „{word}“?`, hint: here, why: `${here} ${before ? 'Davor' : 'Danach'} kommt der ${one(names.german, 1)}: „{answer}“.`,
            ...(before || what === 'Monat' ? { from: LATER } : {}),
        };
    }));
    return [...row(DAYS, 'Tag'), ...row(MONTHS, 'Monat')];
}

/** rows: { word: 'fourteen', forms: ['14', '4', '15'] } -> "Wie heißt die 14 auf Englisch?"; numbers above a hundred are only read. */
export function numbersBack(language, rows) {
    const most = 100, value = (text) => Number(text.replace(/\D/g, ''));
    return rows.filter(({ forms }) => value(forms[0]) <= most).map(({ word, forms: [right, ...wrong], ...rest }) => {
        const near = [...wrong.map(value), value(right) + 1, value(right) - 10].filter((one, at, all) => one > 0 && one <= most && one !== value(right) && all.indexOf(one) === at);
        return { ...rest, word: right, said: word, forms: [word, ...near.slice(0, 2).map((one) => inWords(language, one))], asks: `Wie heißt die {word} auf ${HERE[language]}?`, why: 'Die {word} heißt „{answer}“.{made}', set: 'back' };
    });
}
