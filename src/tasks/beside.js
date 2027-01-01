// What stands beside the right number where a maths task is picked after all, in games with gates and streams: the two slips a task names often lie on both sides of it, or both above, and then
// "the one in the middle" is right without any sum. Here the right one is the smallest, the middle one and the largest equally often. Only for tasks that are typed elsewhere (entry.js): they
// have one right answer, so every other number is wrong. Pure; chance comes in through `random`.
import { commas } from './amount.js';
import { pick, shuffled } from './chance.js';
import { numbersIn, valueOf } from './entry.js';
import { MINUS } from './notation.js';

const signed = (say) => (value) => (value < 0 ? MINUS : '') + say(Math.abs(value));
const fixed = (places) => signed((value) => value.toFixed(places).replace('.', ','));
const WAYS = [signed(commas), fixed(1), fixed(2), fixed(3), (value) => String(value).padStart(2, '0')]; // how numbers are written: 1 200 or 2,5; 2,50; 05
/** The way all these numbers are written, or undefined. */
const wayOf = (texts) => WAYS.find((say) => texts.every((text) => say(valueOf(text)) === text));
const placesOf = (text) => (text.split(',')[1] ?? '').length;
const near = (a, b) => Math.abs(a - b) < 1e-9;

/** How large a number may be at all: behind a first one it is a part of something, and nobody has 130 % or 27 o'clock if the task speaks of less. */
function mostOf(texts, place, between, question) {
    const most = Math.max(...texts.map(valueOf)), unit = between.slice(1).join(' '), fits = (top) => (most <= top ? top : Infinity);
    if (place) return /min/.test(between[place + 1]) && most < 60 ? 59 : 10 ** Math.max(...texts.map((text) => text.split(',')[0].replace(/\D/g, '').length)) - 1;
    return /%/.test(unit) ? fits(100) : /Uhr/.test(unit) ? fits(24) : /°/.test(unit) ? fits(360) : /P\(|ahrscheinlich/.test(question) ? fits(1) : Infinity;
}

/** Wrong numbers under and over the right one, the named slips first, then such as come from the same slip the other way round. */
function aside(right, wrong, { least, most, places }) {
    const good = (value) => value > least && value <= most && near(value, Number(value.toFixed(places))) && !near(value, right), step = Math.min(...wrong.map((one) => Math.abs(one - right)));
    const tens = right && wrong.every((one) => one / right > 0 && near(Math.log10(one / right) % 1, 0)), first = 10 ** Math.floor(Math.log10(Math.abs(right) || 1)), last = 10 ** -places;
    const made = (side) => [...(tens ? [10 ** side, 100 ** side].map((by) => right * by) : []), ...wrong.map((one) => 2 * right - one), ...[step, 2 * step, first, first / 10, last, 2 * last].map((by) => right + side * by)];
    const on = (side) => [...wrong, ...made(side)].filter((one) => (one - right) * side > 0 && good(one)).map((one) => Number(one.toFixed(places))).filter((one, i, all) => all.indexOf(one) === i);
    return [on(-1), on(1)];
}

/** Two of them, so that the right one is as often below both as between and above, or null. */
function two(random, [under, over]) {
    const ranks = [0, 1, 2].filter((rank) => under.length >= rank && over.length >= 2 - rank), rank = ranks.length ? pick(random, ranks) : null;
    return rank === null ? null : [...under.slice(0, rank), ...over.slice(0, 2 - rank)];
}

/** choices: the right text and the wrong ones. -> as many, mixed, of which no one shows by its place among the others that it is the right one; the same ones where that cannot be told of them */
export function beside(random, { choices, answer, question }, { between, bits }) {
    const wrong = choices.filter((one) => one !== answer).map((one) => numbersIn(one).numbers), right = numbersIn(answer).numbers;
    const differ = right.map((_, i) => i).filter((i) => wrong.some((one) => one[i] !== right[i])), say = right.map((text, i) => wayOf([text, ...wrong.map((one) => one[i])]));
    if (bits || wrong.length !== 2 || !differ.length || differ.some((i) => !say[i])) return choices;
    const sides = (i) => {
        const texts = [right[i], ...wrong.map((one) => one[i])], values = texts.map(valueOf), below = Math.min(...values) < 0;
        return aside(values[0], values.slice(1).filter((one) => one !== values[0]), { least: below ? -Infinity : Math.min(...values) === 0 ? -1 : 0, most: mostOf(texts, i, between, question), places: Math.max(...texts.map(placesOf)) });
    };
    const written = (numbers) => between.reduce((text, part, i) => text + (i ? numbers[i - 1] : '') + part, ''), withOne = (numbers, i, value) => numbers.map((text, k) => (k === i ? say[i](value) : text));
    if (differ.length === 1) {
        const [i] = differ, others = two(random, sides(i));
        return others ? shuffled(random, [answer, ...others.map((value) => written(withOne(right, i, value)))]) : choices;
    }
    const apart = (numbers) => valueOf(numbers[1]) - valueOf(numbers[0]);
    if (between[1] === ' und ' && wrong.every((one) => near(apart(one), apart(right)))) { // two that belong together, as the whole numbers on both sides of a root: they go up or down as one
        const others = two(random, sides(0));
        return others ? shuffled(random, [answer, ...others.map((value) => written([say[0](value), say[1](value + apart(right))]))]) : choices;
    }
    const [i, k] = shuffled(random, differ), other = [i, k].map((at) => { const all = sides(at).filter((side) => side.length); return all.length ? pick(random, all)[0] : null; });
    if (other.includes(null)) return choices;
    const one = withOne(right, i, other[0]), next = withOne(right, k, other[1]), both = withOne(one, k, other[1]); // either number wrong, or both: two of these three
    const same = ([top, bottom], [over, under]) => between[1] === '/' && near(valueOf(top) * valueOf(under), valueOf(over) * valueOf(bottom));
    const left = shuffled(random, [one, next, both]).filter((numbers, at, all) => ![right, ...all.slice(0, at)].some((each) => same(each, numbers))); // 2/10 is no other answer than 1/5
    return left.length < 2 ? choices : shuffled(random, [answer, ...left.slice(0, 2).map(written)]);
}
