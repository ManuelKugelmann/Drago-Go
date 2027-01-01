// How the answer to a maths task is typed: which numbers it has, and what stands between them ("7 Rest 3", "3/4", "4 h 20 min"). Pure.
// Where only a number is asked, the child writes it and does not pick it out of three; the choices stay on the task for the games whose stones and gates need them.
const NUMBER = /−?\d{1,3}(?:\u00a0\d{3})+(?!\d)|−?\d+(?:,\d+)?/g;
const PICKED = /^(Wo|Was ist|Welche[rsnm]?) |ungefähr/; // one of the things that lie there is asked for, or a guess: nobody can write that exactly
const UNIT = /\u00a0[cdkm]?m[²³]$/; // m², cm³: no power anybody has to write
const MOST = 3; // numbers in one answer

/** The numbers of an answer as they are written, and what stands between them. */
export const numbersIn = (text) => ({ between: text.split(NUMBER), numbers: text.match(NUMBER) ?? [] });
export const valueOf = (number) => Number(String(number).replace(/\u00a0| /g, '').replace('−', '-').replace(',', '.'));

/**
 * task: of a maths generator. -> { between: what stands before, between and behind the numbers, numbers: the right ones as they are written, signs: the keys it takes
 * beside the digits, '−' and ',' (also where only a wrong answer would have them, so they tell nothing) }, or null where the answer is picked: words, terms, or things
 * that differ in their unit. places: it is written like a sum on paper, the ones first, and there is room for so many digits. bits: a number of the binary system, whose digits are no thousands.
 */
export function entryOf(task) {
    if (task.input === 'number') return { between: ['', ''], numbers: [String(task.answer)], signs: [], ...(task.places && { places: task.places }), ...(task.bits && { bits: true }) };
    const right = numbersIn(task.answer), like = right.between.join('#');
    if (!right.numbers.length || right.numbers.length > MOST || PICKED.test(task.question) || task.answer.includes('|')) return null; // a point in space: three numbers and a minus have no room
    if (/[a-zα]²|[²³]\S|x/.test(right.between.join('').replace(UNIT, '')) || !task.choices.every((choice) => numbersIn(choice).between.join('#') === like)) return null;
    return { ...right, signs: ['−', ','].filter((sign) => task.choices.some((choice) => numbersIn(choice).numbers.some((number) => number.includes(sign)))) };
}

/** typed: what the child wrote, one text for every number. A fraction counts by its value, except where it is to be shortened; "7 und 8" is as right as "8 und 7". */
export function fits(task, typed) {
    const { between, numbers } = task.entry, given = typed.map((text) => (/^−?\d+(,\d+)?$/.test(text) ? valueOf(text) : NaN)), right = numbers.map(valueOf);
    if (given.length !== right.length || given.some(Number.isNaN)) return false;
    if (between.join('') === '/' && !task.question.startsWith('Kürze')) return given[1] !== 0 && Math.abs(given[0] * right[1] - given[1] * right[0]) < 1e-9;
    const [mine, theirs] = between[1] === ' und ' ? [given, right].map((all) => all.toSorted((a, b) => a - b)) : [given, right];
    return mine.every((number, i) => Math.abs(number - theirs[i]) < 1e-9);
}

/** What is being written: a text for every number of the answer, and which of them it is just now. */
export const blank = (entry) => ({ texts: entry.numbers.map(() => ''), at: 0 });

/** After a key, also 'ok': -> what is written now, with `ready` when that is the answer; the same object where the key does nothing. */
export function afterPress(entry, written, key) {
    const { texts, at } = written;
    if (/[−,]/.test(key) && !entry.signs.includes(key)) return written;
    if (key === 'ok') {
        const empty = texts.findIndex((text) => !/\d/.test(text));
        if (empty < 0) return { texts, at, ready: true };
        return texts.some(Boolean) ? { texts, at: empty } : written; // first the other number
    }
    const here = key === 'back' && !texts[at] && at ? at - 1 : at;
    return { texts: texts.map((text, i) => (i === here ? (entry.places ? fromOnes(text, key, entry.places) : afterKey(text, key)) : text)), at: here };
}
/** The key on the board for one of a keyboard, or null. */
export const keyOf = (name) => (/^\d$/.test(name) ? name : { Backspace: 'back', '-': '−', ',': ',', '.': ',', Enter: 'ok' }[name] ?? null);

const LONGEST = 9; // digits of a number that is written
/** The text of one number after a key: a digit, ',' , '−' (turns the sign round) or 'back'. */
export function afterKey(text, key) {
    if (key === 'back') return text.slice(0, -1);
    if (key === '−') return text.startsWith('−') ? text.slice(1) : `−${text}`;
    if (key === ',') return text.includes(',') ? text : `${/\d$/.test(text) ? text : `${text}0`},`;
    return text.replace(/\D/g, '').length >= LONGEST ? text : text === '0' || text === '−0' ? text.replace('0', key) : text + key;
}

/** The same for a number that is written from the right: every digit comes in front of the ones that stand there. */
export const fromOnes = (text, key, places) => (key === 'back' ? text.slice(1) : /\d/.test(key) && text.length < places ? key + text : text);

/** A number as it stands on the board while it is written: groups of three, as in the question. entry: of the task */
export const shownNumber = (text, entry = {}) => (entry.bits ? text : text.replace(/^(−?)(\d{4,})/, (_, sign, digits) => sign + digits.replace(/\B(?=(\d{3})+$)/g, '\u00a0')));
