// Written arithmetic, place by place (LehrplanPLUS Grundschule Mathematik 3/4, 1.2: plus, minus by unbundling, times numbers of one and two digits, divided by numbers up to 10, also with a
// remainder). `seen`: the sheet it is worked out on (written-sheets.js), with nothing done, and the same begun and done; `places`: the answer is written like that, too, its ones first (entry.js). Every task has something to carry, or
// one could do it in the head just as well. Every function of this file is a kind.
import { tapped, typed } from './answers.js';
import { integer, pick } from './chance.js';
import { whole } from './notation.js';
import { writtenDivideWhy, writtenMinusWhy, writtenPlusWhy, writtenTimesWhy } from './written-why.js';
import { carried, divideSheet, gives, minusSheet, plusSheet, timesSheet } from './written-sheets.js';

const FIVE_DIGITS = 4; // from this class on numbers have up to five digits
const PLACES = [1, 2, 3, 4];
const drawUntil = (draw, good) => { let one = draw(); while (!good(one)) one = draw(); return one; };
/** open: the sheet with nothing done; places: so many digits there is room for */
const onSheet = (task, sheet, places) => ({ ...task, seen: { ...sheet(0), begun: sheet(1), done: sheet() }, places });

export function writtenPlus(random, { from }) {
    const large = from >= FIVE_DIGITS, most = large ? 99_999 : 999, over = (a, b) => PLACES.filter((place) => carried(a, b, place)).length;
    const [a, b] = drawUntil(() => [integer(random, large ? 1_000 : 100, large ? 89_999 : 899), integer(random, large ? 200 : 40, large ? 29_999 : 899)], ([a, b]) => a + b <= most && over(a, b) >= (large ? 2 : 1) && b % 10);
    return onSheet(typed(`${whole(a)} + ${whole(b)}`, a + b, writtenPlusWhy(a, b)), (done) => plusSheet(a, b, done), String(most).length);
}

const OVER_NOUGHT = 'over nought'; // the next place has none to give: what helps then is another step of the lesson (data/tasks/tips.js)
export function writtenMinus(random, { from }) {
    const large = from >= FIVE_DIGITS, low = large ? 1_000 : 100, givers = (a, b) => PLACES.filter((place) => gives(a, b, place)).length;
    const [a, b] = drawUntil(() => {
        const one = integer(random, 2 * low, large ? 99_999 : 999), nought = integer(random, 0, 4) ? 0 : Math.floor(one / 10) % 10; // now and then there are no tens to take from
        return [one - 10 * nought, integer(random, large ? 200 : 40, one)];
    }, ([a, b]) => a - b >= low / 10 && b % 10 && givers(a, b) >= (large ? 2 : 1));
    const over = PLACES.some((place) => gives(a, b, place) && !(Math.floor(a / 10 ** place) % 10)), task = onSheet(typed(`${whole(a)} − ${whole(b)}`, a - b, writtenMinusWhy(a, b)), (done) => minusSheet(a, b, done), String(a).length);
    return over ? { ...task, seen: { ...task.seen, step: OVER_NOUGHT } } : task;
}

export function writtenTimes(random) {
    const [a, b] = drawUntil(() => [integer(random, 112, 987), integer(random, 2, 9)], ([a, b]) => a % 10 && (a % 10) * b > 9);
    return onSheet(typed(`${a} · ${b}`, a * b, writtenTimesWhy(a, b)), (done) => timesSheet(a, b, done), String(a).length + 1);
}

const LONG = 5; // from this class on the result has three digits: more steps than a bubble has room for
export function writtenDivide(random, { from }) {
    const by = integer(random, 3, 9), times = drawUntil(() => integer(random, from >= LONG ? 102 : 12, from >= LONG ? 899 : 98), (one) => one % 10), left = integer(random, 0, 1) && integer(random, 1, by - 1), all = by * times + left;
    const why = writtenDivideWhy(all, by), figure = from >= LONG ? null : { ...divideSheet(all, by), hint: divideSheet(all, by, 2) };
    if (!left) return typed(`${whole(all)} : ${by}`, times, why, figure);
    const said = (full, rest) => `${full} Rest ${rest}`;
    return tapped(random, `${whole(all)} : ${by} = ?`, said(times, left), [said(times + pick(random, [-10, 10]), left), said(times, left + 1 < by ? left + 1 : left - 1), said(times + 1, left)], why, figure);
}
