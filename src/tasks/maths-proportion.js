// Directly proportional, inversely, or neither (LehrplanPLUS: Realschule 7, Gymnasium 8, 3, Mittelschule 9): told by what the quantities are, by a table, and the ones where nothing grows along.
// That everything grows along is the usual mistake here, so a third of the tasks are about what does not.
import { AS_LONG, DIRECT, INVERSE, NEITHER, RELATIONS } from '../data/tasks/proportions.js';
import { amount, GAP, number, of } from './amount.js';
import { tapped } from './answers.js';
import { integer, pick, shuffled } from './chance.js';
import { whole } from './notation.js';

const SORTS = [DIRECT, INVERSE, NEITHER], PRODUCTS = [12, 18, 20, 24, 30, 36, 40, 48, 60, 72];
const others = (sort) => SORTS.filter((one) => one !== sort), sorted = (numbers) => [...numbers].sort((a, b) => a - b);
const some = (random, numbers, many) => sorted(shuffled(random, numbers).slice(0, many)), upTo = (from, to) => Array.from({ length: to - from + 1 }, (_, n) => from + n);
const dividing = (product) => upTo(2, 12).filter((one) => product % one === 0 && product / one > 1);

/** Three pairs of a table. */
function pairs(random, sort) {
    if (sort === DIRECT) { const factor = integer(random, 2, 9); return some(random, upTo(2, 9), 3).map((x) => [x, factor * x]); }
    if (sort === INVERSE) { const product = pick(random, PRODUCTS); return some(random, dividing(product), 3).map((x) => [x, product / x]); }
    const xs = some(random, upTo(2, 9), 3);
    if (integer(random, 0, 1)) { const sum = xs[2] + integer(random, 2, 9); return xs.map((x) => [x, sum - x]); } // the one grows, the other shrinks, and yet
    const factor = integer(random, 1, 4), more = integer(random, 1, 6);
    return xs.map((x) => [x, factor * x + more]);
}

const WHY = {
    [DIRECT]: (all) => `${all.map(([x, y]) => `${y} : ${x}`).join(', ')}: Es kommt immer ${all[0][1] / all[0][0]} heraus. Also direkt.`,
    [INVERSE]: (all) => `${all.map(([x, y]) => `${x} · ${y}`).join(', ')}: Es kommt immer ${all[0][0] * all[0][1]} heraus. Also indirekt.`,
    [NEITHER]: ([[x, y], ...rest]) => { const [to, other] = rest.find(([a, b]) => a * b !== x * y); return `${y} : ${x} ist nicht ${other} : ${to}, also nicht direkt. ${x} · ${y} ist nicht ${to} · ${other}, also nicht indirekt.`; },
};

export function proportions(random) {
    const way = integer(random, 0, 9), sort = pick(random, SORTS);
    if (way < 3) { const [what, why] = pick(random, RELATIONS[sort]); return tapped(random, `Proportional?  ${what}`, sort, others(sort), why); }
    if (way < 6) { const all = pairs(random, sort); return tapped(random, `Proportional?  x: ${all.map(([x]) => x).join(', ')}  y: ${all.map(([, y]) => y).join(', ')}`, sort, others(sort), WHY[sort](all)); }
    if (way < 8) {
        const direct = way === 6, [[x, y], [to, right]] = shuffled(random, pairs(random, direct ? DIRECT : INVERSE)), wrong = direct ? [y + to - x, (x * y) / to] : [y - to + x, (y / x) * to];
        const why = direct ? `${y} : ${x} = ${y / x}. Das bleibt gleich: ${to} · ${y / x} = ${right}.` : `${x} · ${y} = ${x * y}. Das bleibt gleich: ${x * y} : ${to} = ${right}.`;
        return number(random, `${direct ? 'Direkt' : 'Indirekt'} proportional: Zu ${x} gehört ${y}.  Zu ${to} gehört ?`, right, [...wrong.filter(Number.isInteger), right + 1, right + 2, right + 3], why);
    }
    if (integer(random, 0, 2)) {
        const { text, unit, time: [least, most], why } = pick(random, AS_LONG), n = integer(random, 2, 9), times = integer(random, 2, 4), time = integer(random, least, most);
        return amount(random, text.replace('{n}', n).replace('{m}', n * times).replace('{time}', time), unit, time, [time * times, time / times, time + n * times - n, time + 1, time + 2].filter(Number.isInteger), why);
    }
    if (integer(random, 0, 1)) {
        const mine = integer(random, 6, 12), older = integer(random, 2, 6), then = mine * integer(random, 2, 3);
        return amount(random, `Du bist ${mine}, deine Schwester ${mine + older}. Wie alt ist sie, wenn du ${then} bist?`, 'Jahre', then + older, [((mine + older) * then) / mine, then - older, then + older + 1, then + older - 1], `Sie ist immer ${older} Jahre älter. ${then} + ${older} = ${then + older}.`);
    }
    const fee = integer(random, 3, 6), each = integer(random, 2, 4), far = integer(random, 3, 12), price = fee + each * far;
    return amount(random, `Taxi: ${of(fee, '€')} Grundgebühr, dazu ${of(each, '€')} für jeden Kilometer.  ${far}${GAP}km = ?`, '€', price, [(fee + each) * far, each * far, price + each, price - 1], `${far} · ${each} = ${whole(far * each)}, dazu einmal ${fee}: ${of(price, '€')}. Die Gebühr zahlst du nur einmal.`);
}
