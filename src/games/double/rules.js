// "Schneeball-Doppel": a round, what the child is asked, and what its answers are worth. Pure; chance is handed in.
// The rows of each grade stand in src/data/double.js, the field the balls roll on in board.js.
import { integer, shuffled } from '../../tasks/chance.js';
import { MINUS, decimal, whole } from '../../tasks/notation.js';
import { DOUBLE_BANDS } from '../../data/double.js';
import { firstField } from './board.js';
import { createFresh } from '../fresh.js';

export const SIZE = 4; // places a side
export const DROPS = 2; // new smallest balls after a move: with one a round takes twice as long
export const ASKS = 2; // the first times a value is made the child names it every time (the largest ball: once, it ends the round)
const SHORT = 5, ASKS_SHORT = 3; // a row of so few values is named once more: a round has enough to work out
/** How often the child names a value of this round. */
export const asksOf = (round) => (round.values.length <= SHORT ? ASKS_SHORT : ASKS);
const FEWEST = 2, MOST = 4; // answers to a question
const AGAIN = 3; // a value the child has named is asked once more every so many times it is made after that
const FORGIVEN = 4; // of so many questions one may go wrong

/** The band of the grade: the last one that has begun and whose topic the class has had. closed: topics of the running year. */
export function bandFor(grade, closed = []) {
    const open = DOUBLE_BANDS.filter((band) => band.fromGrade <= grade && !(band.fromGrade === grade && [band.needs].flat().some((id) => closed.includes(id))));
    return open.at(-1) ?? DOUBLE_BANDS[0];
}

/** The values of a row: the start and its doubles. */
export const rowOf = (start, steps) => Array.from({ length: steps + 1 }, (_, step) => start * 2 ** step);

/** A round: { band, per, values, field }. values[step] is the number on a ball of that step. */
export function newRound({ grade, random, fresh = createFresh(), closed = [] }) {
    const band = bandFor(grade, closed);
    return { band, per: band.per ?? 1, values: rowOf(fresh.one(random, band.starts), band.steps), field: firstField(random, SIZE) };
}

/** A value as the child reads it. */
export function shown(round, value) {
    if (round.per === 1) return whole(value);
    return value < 0 ? MINUS + decimal(-value) : decimal(value);
}

/** The same after a plus sign: a number below zero stands in brackets. */
export const added = (round, value) => (value < 0 ? `(${shown(round, value)})` : shown(round, value));

/** How many of the questions a round came to ask may go wrong. */
export const forgiven = (asked) => Math.floor(asked / FORGIVEN);
export const isWon = (asked, missed) => missed <= forgiven(asked);

export const isLast = (round, step) => step === round.values.length - 1;
/**
 * Is the child asked when balls join into `step`? made: how often each step has been made before (a list by step).
 * The first times always, after that every third time: most of a round is working out. The largest ball is asked once;
 * then the round is over.
 */
export function isAsked(round, made, step) {
    const before = made[step] ?? 0, first = isLast(round, step) ? 1 : asksOf(round);
    return before < first || (before - first) % AGAIN === AGAIN - 1;
}

/**
 * What a move that joined balls means: -> { asks, made, over }. joined: of roll() in board.js. asks: the steps the child is
 * asked about, the smaller first, each once however many pairs joined; made: the count after the move; over: the largest
 * ball is there.
 */
export function joinedTo(round, made, joined) {
    const steps = [...new Set(joined.map((one) => one.step))].sort((a, b) => a - b), after = [...made];
    const asks = steps.filter((step) => isAsked(round, made, step));
    for (const step of steps) after[step] = (after[step] ?? 0) + 1;
    return { asks, made: after, over: steps.some((step) => isLast(round, step)) };
}

const place = (number, least) => { // the power of ten of the lowest (or highest) digit that is not 0
    let power = 1;
    if (least) while (number % (power * 10) === 0) power *= 10;
    else while (power * 10 <= number) power *= 10;
    return power;
};

/**
 * What children make of a + a, the telling mistakes first (for a above zero):
 *   carry – the ten that was carried is lost (26 + 26 = 42);  half – only the front digit is doubled (25 + 25 = 45);
 *   near  – the double of a neighbour (8 + 8 = 14 or 18), or one off.
 * A sum that is not larger than a gives itself away and is left out.
 */
export function mistakes(random, a) {
    const sum = 2 * a, low = place(a, true), high = place(a, false);
    let carried = 1;
    while (carried <= a && Math.floor(a / carried) % 10 < 5) carried *= 10;
    const carry = carried <= a ? sum - carried * 10 : null, half = a + Math.floor(a / high) * high;
    const [first, second] = random() < 0.5 ? [-1, 1] : [1, -1];
    const all = [['carry', carry], ['half', half], ['near', sum + first * 2 * low], ['near', sum + second * 2 * low], ['near', sum + first * low], ['near', sum + second * low]];
    const kept = [];
    for (const [kind, value] of all) {
        if (value !== null && value > a && value !== sum && !kept.some((other) => other.value === value)) kept.push({ kind, value });
    }
    return kept;
}

/**
 * The question when two balls of `step - 1` join: { a, sum, choices: [{ value, kind }] } with kind 'right', a kind of
 * mistakes(), or 'sign' (below zero: the minus lost, always on offer there). Values as numbers of the round's row.
 * How many of the wrong ones are smaller than the sum is drawn: the telling mistakes all lie on one side of it, and with
 * both of them every time the right answer would be the largest every time (tests/games-double.test.mjs).
 */
export function question(random, round, step) {
    const a = round.values[step - 1], sum = round.values[step], wrong = mistakes(random, Math.abs(a)).map((each) => ({ ...each, value: Math.sign(a) * each.value }));
    const sign = a < 0 ? [{ kind: 'sign', value: -sum }] : [], room = integer(random, FEWEST, MOST) - 1 - sign.length;
    const side = (lies) => { const there = wrong.filter(lies); return [...shuffled(random, there.filter(({ kind }) => kind !== 'near')), ...there.filter(({ kind }) => kind === 'near')]; }; // the telling mistakes first
    const under = side(({ value }) => value < sum), over = side(({ value }) => value > sum), telling = room > 1 && under[0] && under[0].kind !== 'near' ? 1 : 0; // among three answers and more one of them is always on offer
    const low = Math.min(under.length, Math.max(integer(random, telling, room), room - over.length));
    return { a, sum, choices: shuffled(random, [{ kind: 'right', value: sum }, ...sign, ...under.slice(0, low), ...over.slice(0, room - low)]) };
}
