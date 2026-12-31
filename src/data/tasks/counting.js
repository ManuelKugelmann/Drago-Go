// The number words of a foreign language in use: counting on, small sums, and the time of day. Items like those in turned.js: each has its own question, its words after a miss, and a `set`.
import { inWords } from '../numberwords.js';

const COUNTED = 20; // the numbers of the first year
const range = (first, last) => Array.from({ length: last - first + 1 }, (_, at) => first + at);

/** "Welche Zahl kommt nach „seven“?" and "vor", up to twenty; later: the class from which on it goes over the tens up to a hundred ("thirty-nine", "forty"). */
export function nextNumbers(language, later) {
    const say = (value) => inWords(language, value);
    const row = (value, step, rest) => {
        const here = `„${say(value)}“ ist die ${value}.`, right = value + step;
        return {
            word: say(value), forms: [right, value - step, right + step].map((one) => say(one > 0 ? one : 4)), set: 'count', asks: `Welche Zahl kommt ${step > 0 ? 'nach' : 'vor'} „{word}“?`,
            hint: here, why: `${here} ${step > 0 ? 'Danach' : 'Davor'} kommt die ${right}: „{answer}“.`, ...rest,
        };
    };
    return [
        ...range(1, COUNTED - 1).flatMap((value) => [row(value, 1), row(value + 1, -1)]),
        ...range(3, 9).flatMap((tens) => [row(10 * tens - 1, 1, { from: later }), row(10 * tens, -1, { from: later })]),
    ];
}

/** "six + two = ?": answered with the word. Up to twenty. */
export function sumsInWords(language) {
    const say = (value) => inWords(language, value);
    const row = (a, sign, b, sum) => ({
        word: `${say(a)} ${sign} ${say(b)}`, forms: [sum, sum + (sum === COUNTED ? -2 : 1), sum - 1].map(say), set: 'sum', asks: '{word} = ?',
        hint: `„${say(a)}“ ist die ${a}, „${say(b)}“ ist die ${b}.`, why: `${a} ${sign} ${b} = ${sum}. Die ${sum} heißt „{answer}“.`,
    });
    const plus = range(3, 12).flatMap((a) => range(2, Math.min(a, COUNTED - a)).filter((b) => (a + b) % 2 || a === b).map((b) => row(a, '+', b, a + b)));
    // never what is taken away as the answer: it would stand in the question
    const minus = range(5, 15).flatMap((a) => range(2, 5).filter((b) => (a + b) % 2 && a - b > 1 && a - b !== b).map((b) => row(a, '−', b, a - b)));
    return [...plus, ...minus];
}

const LONGEST = 18; // letters of an answer
const hourAfter = (hour) => hour % 12 + 1, hourBefore = (hour) => (hour + 10) % 12 + 1;
// german(hour), said(hour): the hour that is named in it (never on a line of its own: a no-break space); tip: what the words say; far: how far that is from the full hour
const WAYS = {
    half: { german: (hour) => `halb\u00a0${hourAfter(hour)}`, far: (hour) => `eine halbe Stunde nach ${hour} Uhr` },
    after: { german: (hour) => `Viertel nach\u00a0${hour}`, far: (hour) => `eine Viertelstunde nach ${hour} Uhr` },
    before: { german: (hour) => `Viertel vor\u00a0${hour}`, far: (hour) => `eine Viertelstunde vor ${hour} Uhr` },
};
const SAID = {
    english: {
        half: { said: (hour) => `half past ${hour}`, tip: '„half past“ heißt: eine halbe Stunde danach.' },
        after: { said: (hour) => `quarter past ${hour}`, tip: '„quarter past“ heißt: eine Viertelstunde danach.' },
        before: { said: (hour) => `quarter to ${hour}`, tip: '„quarter to“ heißt: eine Viertelstunde davor.' },
    },
    italian: {
        half: { said: (hour) => `${hour} e mezza`, tip: '„e mezza“ heißt: und eine halbe Stunde.' },
        after: { said: (hour) => `${hour} e un quarto`, tip: '„e un quarto“ heißt: und eine Viertelstunde.' },
        before: { said: (hour) => `${hour} meno un quarto`, tip: '„meno un quarto“ heißt: eine Viertelstunde weniger.' },
    },
};
const HOURS = { english: (hour) => inWords('english', hour), italian: (hour) => (hour === 1 ? 'l’una' : `le ${inWords('italian', hour)}`) };
const ASKS = { english: 'Englisch', italian: 'Italienisch' };

/** "Wie spät ist es?  „half past seven“" -> "halb 8", and the other way round; from: the class. */
export function timesInWords(language, from) {
    const [half, after, before] = ['half', 'after', 'before'].map((way) => ({ ...WAYS[way], ...SAID[language][way] })), name = HOURS[language];
    const say = (way, hour) => way.said(hour).replace(String(hour), name(hour));
    const row = (way, hour, near, nearSaid) => {
        const said = say(way, hour), german = way.german(hour), why = (one, other) => `„${one}“ ist ${other}. ${way.tip}`;
        const forth = { word: said, forms: [german, ...near.map(([one, at]) => one.german(at))], set: 'time', asks: 'Wie spät ist es?  „{word}“', hint: way.tip, why: why('{word}', german), from };
        const back = {
            word: german, forms: [said, ...nearSaid.map(([one, at]) => say(one, at))], set: 'timeBack', asks: `Wie heißt „{word}“ auf ${ASKS[language]}?`,
            hint: `Das ist ${way.far(hour)}.`, why: why('{answer}', '{word}'), from,
        };
        return back.forms.every((form) => form.length <= LONGEST) ? [forth, back] : [forth];
    };
    return range(1, 12).flatMap((hour) => [
        // "halb 7" and "half past eight" are what one says too soon for half past seven
        ...row(half, hour, [[half, hourBefore(hour)], [after, hour]], [[half, hourAfter(hour)], [half, hourBefore(hour)]]),
        ...row(after, hour, [[before, hour], [half, hour]], [[before, hour], [half, hour]]),
        ...row(before, hour, [[after, hour], [half, hour]], [[after, hour], [half, hour]]),
    ]);
}
