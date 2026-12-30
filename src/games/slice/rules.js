// "Obstsalat": which orders a round has, what is written on the fruit, when a bowl is full. Pure: chance comes from the injected `random`.
// An order is { sign, ask, items: [{ text, right, why? }] }; text may have two lines (\n). why: what the dragon says after a cut into a wrong one.
import { ENGLISH_TOPICS, ORDERS, POWERS, POWERS_NEAR, ROOTS, ROOTS_NEAR, WHY_KIND } from '../../data/slice.js';
import { VERDICT_WORDS } from '../../data/verdicts.js';
import { ADJECTIVES, ARTICLE_NOUNS, NOUNS, VERBS } from '../../data/words.js';
import { MORE_WORDS } from '../../data/english.js';
import { IRREGULAR_PASTS } from '../../data/irregular.js';
import { TOPIC_WORDS } from '../../data/italian.js';
import { SPELLINGS } from '../../data/german.js';
import { SPELLINGS_MORE, WORDS_BY_KIND } from '../../data/german-secondary.js';
import { GEMS_LATER_KINDS } from '../../data/curriculum.js';
import { integer, pick, shuffled } from '../../tasks/chance.js';
import { unlike } from '../../tasks/alike.js';
import { topicsOf } from '../../tasks/topics.js';
import { createFresh } from '../fresh.js';

export const BOWLS = 4;  // orders in a round, each fills a bowl
export const NEEDED = 3; // full bowls for the round to count as won
export const RIGHT = 6, WRONG = 5; // fruit of an order
export const FULL = 4;   // so much right fruit fills a bowl
export const SPOILT = 2; // with so many wrong ones in it the bowl is not made: who cuts everything gets none
/** Cuts in one stroke: every right one after the first counts once more. */
export const worth = (inStroke) => (inStroke > 1 ? 2 : 1);

export const isMade = ({ filled, wrong }) => filled >= FULL && wrong < SPOILT;
export const isWon = (made) => made >= NEEDED;

const LONGEST = 13; // letters of a line on a fruit
const gradeOf = (grade) => Math.round(Number(grade)) || 1;
const fits = (text) => text.split('\n').every((line) => line.length <= LONGEST);

// ---- sums that come to a number ----

/** One way to come to `value`, as it is written, with no number over `cap`. times: also as a product or a quotient. */
function sumFor(random, value, times, cap = 100) {
    if (times && random() < 0.65) {
        const factors = [2, 3, 4, 5, 6, 7, 8, 9, 10].filter((factor) => value % factor === 0 && value / factor >= 2 && value / factor <= 12);
        if (factors.length && random() < 0.75) { const factor = pick(random, factors); return `${factor} · ${value / factor}`; }
        const by = pick(random, [2, 3, 4, 5]);
        if (value <= 12) return `${value * by} : ${by}`;
    }
    if (value >= cap || (random() < 0.5 && value > 1)) { const part = integer(random, 1, value - 1); return `${part} + ${value - part}`; }
    const more = integer(random, 1, Math.min(9, Math.max(2, value), cap - value));
    return `${value + more} − ${more}`;
}

/** `count` different texts out of `draw`; it gives up after many draws. */
function several(count, draw, not = new Set()) {
    const found = new Map();
    for (let tries = 0; found.size < count && tries < 400; tries++) { const item = draw(); if (item && !not.has(item.text) && !found.has(item.text)) found.set(item.text, item); }
    return [...found.values()];
}
const isPrime = (n) => { if (n < 2) return false; for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return true; };
const upTo = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
const right = (text) => ({ text: String(text), right: true });
const wrong = (text, why) => ({ text: String(text), right: false, why });
const some = (random, list, count) => shuffled(random, list).slice(0, count);

// ---- the makers: (random, order, grade) -> { sign, ask, right: [items], wrong: [items] } ----

const MAKERS = {
    result(random, { most, least = 5, values, times }) {
        const value = values ? pick(random, values) : integer(random, least, most);
        const near = [value - 1, value + 1, value - 2, value + 2, value + 10, value - 10].filter((each) => each > 2 && (values || each <= most));
        const cap = most <= 20 ? 20 : 100; // the numbers of the first grade
        return {
            sign: `= ${value}`, ask: `Schneide alles, was ${value} ergibt!`,
            right: several(RIGHT, () => right(sumFor(random, value, times, cap))),
            wrong: several(WRONG, () => { const other = pick(random, near), text = sumFor(random, other, times, cap); return wrong(text, `${text} = ${other}`); }),
        };
    },
    even(random) {
        const even = random() < 0.5, all = upTo(1, 20), fit = all.filter((n) => (n % 2 === 0) === even), other = all.filter((n) => (n % 2 === 0) !== even);
        const name = even ? 'gerade' : 'ungerade', not = even ? 'ungerade' : 'gerade';
        return { sign: `${name} Zahlen`, ask: `Schneide alle ${name}n Zahlen!`, right: some(random, fit, RIGHT).map(right), wrong: some(random, other, WRONG).map((n) => wrong(n, `${n} ist ${not}.`)) };
    },
    row(random, { rows }) {
        const row = pick(random, rows), own = upTo(2, 10).map((n) => n * row);
        const other = upTo(row + 1, row * 10).filter((n) => n % row);
        return {
            sign: `${row}er-Reihe`, ask: `Schneide alle Zahlen der ${row}er-Reihe!`, right: some(random, own, RIGHT).map(right),
            wrong: some(random, other, WRONG).map((n) => { const low = n - (n % row); return wrong(n, `${n} ist nicht in der ${row}er-Reihe: ${low ? `${low}, ` : ''}${low + row}.`); }),
        };
    },
    divisors(random, { of }) {
        const number = pick(random, of), all = upTo(2, number), own = all.filter((n) => number % n === 0), other = all.filter((n) => number % n && n <= number / 2 + 2);
        return {
            sign: `Teiler von ${number}`, ask: `Schneide alle Teiler von ${number}!`, right: some(random, own, RIGHT).map(right),
            wrong: some(random, other, WRONG).map((n) => wrong(n, `${number} : ${n} geht nicht auf. Rest ${number % n}.`)),
        };
    },
    squares(random, { most }) {
        const own = upTo(2, most).map((n) => n * n), other = upTo(5, most * most).filter((n) => !own.includes(n));
        const near = other.filter((n) => own.some((square) => Math.abs(square - n) <= 3) || n % 10 === 0);
        return {
            sign: 'Quadratzahlen', ask: 'Schneide alle Quadratzahlen!', right: some(random, own, RIGHT).map(right),
            wrong: some(random, near, WRONG).map((n) => { const root = Math.floor(Math.sqrt(n)); return wrong(n, `${n} ist keine: ${root}² = ${root * root}, ${root + 1}² = ${(root + 1) ** 2}.`); }),
        };
    },
    primes(random, { most }) {
        const all = upTo(2, most), own = all.filter(isPrime), other = all.filter((n) => n > 8 && !isPrime(n) && n % 2);
        return {
            sign: 'Primzahlen', ask: 'Schneide alle Primzahlen!', right: some(random, own, RIGHT).map(right),
            wrong: some(random, other, WRONG).map((n) => { const by = upTo(2, n).find((d) => n % d === 0); return wrong(n, `${n} ist keine Primzahl: ${n} = ${by} · ${n / by}`); }),
        };
    },
    negative(random) {
        const value = -integer(random, 1, 6), below = (sum) => { const from = integer(random, 0, 9); return `${from} − ${from - sum}`; };
        const signed = (n) => (n < 0 ? `−${-n}` : `${n}`);
        const text = (sum) => (random() < 0.6 ? below(sum) : (() => { const from = -integer(random, 1, 9), step = sum - from; return step > 0 ? `${signed(from)} + ${step}` : null; })());
        const draw = (sum, made) => { const written = text(sum); return written ? made(written) : null; };
        return {
            sign: `= ${signed(value)}`, ask: `Schneide alles, was ${signed(value)} ergibt!`,
            right: several(RIGHT, () => draw(value, right)),
            wrong: several(WRONG, () => { const other = pick(random, [value - 1, value + 1, value - 2].filter((n) => n < 0)); return draw(other, (written) => wrong(written, `${written} = ${signed(other)}`)); }),
        };
    },
    fraction(random, { of }) {
        const [a, b] = pick(random, of), own = upTo(2, 9).map((n) => `${a * n}/${b * n}`), short = (x, y) => { for (let d = x; d > 1; d--) if (x % d === 0 && y % d === 0) return `${x / d}/${y / d}`; return null; };
        const other = several(WRONG, () => {
            const y = integer(random, 4, 20), x = integer(random, 2, y - 1), least = short(x, y);
            return x * b === a * y ? null : wrong(`${x}/${y}`, least ? `${x}/${y} ist gekürzt ${least}.` : `${x}/${y} lässt sich nicht kürzen.`);
        });
        return { sign: `= ${a}/${b}`, ask: `Schneide alles, was gleich ${a}/${b} ist!`, right: some(random, own, RIGHT).map(right), wrong: other };
    },
    power: (random) => sameNumber(random, POWERS, POWERS_NEAR),
    root: (random) => sameNumber(random, ROOTS, ROOTS_NEAR),

    article(random) {
        const article = pick(random, ['der', 'die', 'das']), nouns = ARTICLE_NOUNS.filter((noun) => fits(noun.de));
        return {
            sign: `${article} …`, ask: `Schneide alles, was zu „${article}“ gehört!`,
            right: some(random, nouns.filter((noun) => noun.article === article), RIGHT).map((noun) => right(noun.de)),
            wrong: some(random, nouns.filter((noun) => noun.article !== article), WRONG).map((noun) => wrong(noun.de, `Es heißt „${noun.article} ${noun.de}“.`)),
        };
    },
    // Only verbs and adjectives: the capital letter would give a noun away.
    wordKind(random) {
        const verbs = random() < 0.5, [own, other] = verbs ? [VERBS, ADJECTIVES] : [ADJECTIVES, VERBS], name = verbs ? 'Verben' : 'Adjektive', kind = verbs ? 'Adjektiv' : 'Verb';
        return {
            sign: name, ask: `Schneide alle ${name}!`, right: some(random, own, RIGHT).map((word) => right(word.de)),
            wrong: some(random, other, WRONG).map((word) => wrong(word.de, `„${word.de}“ ist ${WHY_KIND[kind]}`)),
        };
    },
    spelling(random, order, grade) {
        const all = [...SPELLINGS, ...SPELLINGS_MORE].filter(({ from, forms }) => from <= grade && forms.every(fits));
        const fresh = all.filter(({ from }) => from >= Math.min(grade, 8) - 2);
        const rows = some(random, fresh.length >= RIGHT + WRONG ? fresh : all, RIGHT + WRONG);
        return {
            sign: 'richtig geschrieben', ask: 'Schneide nur, was richtig geschrieben ist!', right: rows.slice(0, RIGHT).map(({ forms }) => right(forms[0])),
            wrong: rows.slice(RIGHT).map(({ forms }) => wrong(pick(random, forms.slice(1)), `Richtig heißt es „${forms[0]}“.`)),
        };
    },
    wordKindMore(random) {
        const [name, group] = pick(random, GEMS_LATER_KINDS), names = new Map(GEMS_LATER_KINDS.map(([, each]) => [each, each]));
        const other = WORDS_BY_KIND.filter((row) => row.group !== group && !row.also?.includes(group) && names.has(row.group));
        return {
            sign: name, ask: `Schneide alle ${name}!`, right: some(random, WORDS_BY_KIND.filter((row) => row.group === group), RIGHT).map((row) => right(row.text)),
            wrong: some(random, other, WRONG).map((row) => wrong(row.text, `„${row.text}“ gehört zu: ${row.group}.`)),
        };
    },
    topic(random, order, grade, subject) {
        const words = (subject === 'italian' ? TOPIC_WORDS : ENGLISH_TOPICS), group = pick(random, [...new Set(words.map((word) => word.group))]);
        const german = new Map([...NOUNS, ...ADJECTIVES].map((word) => [subject === 'italian' ? word.it : word.en, word.de]));
        const says = (word) => (german.has(word.text) ? `„${word.text}“ heißt „${german.get(word.text)}“.` : `„${word.text}“ gehört zu: ${word.group}.`);
        return {
            sign: group, ask: `Schneide alles aus der Gruppe „${group}“!`, right: some(random, words.filter((word) => word.group === group), RIGHT).map((word) => right(word.text)),
            wrong: some(random, words.filter((word) => word.group !== group && !word.also?.includes(group)), WRONG).map((word) => wrong(word.text, says(word))),
        };
    },
    match(random, order, grade, subject) {
        const field = subject === 'italian' ? 'it' : 'en', first = [NOUNS, VERBS, ADJECTIVES];
        const lists = field === 'it' ? first : [...(grade <= 5 ? first : []), ...(grade >= 5 ? MORE_WORDS.map((list) => list.filter((word) => (word.from ?? 1) <= grade)) : [])];
        const short = lists.map((list) => list.filter((word) => word[field] && !VERDICT_WORDS.includes(word.de) && fits(word.de) && fits(word[field]))).filter((list) => list.length > 3);
        const words = some(random, short.flat(), RIGHT + WRONG), written = (word, meaning) => `${word[field]}\n${meaning.de}`;
        return {
            sign: 'passt zusammen', ask: 'Schneide, wo beide Wörter dasselbe heißen!', right: words.slice(0, RIGHT).map((word) => right(written(word, word))),
            wrong: words.slice(RIGHT).map((word) => wrong(written(word, pick(random, unlike(word, short.find((list) => list.includes(word)), field))), `„${word[field]}“ heißt „${word.de}“.`)),
        };
    },
    past(random, line, grade) {
        const rows = some(random, IRREGULAR_PASTS.filter(({ from }) => from <= grade), RIGHT + WRONG);
        return {
            sign: 'Simple Past', ask: 'Schneide alle richtigen Formen im Simple Past!', right: rows.slice(0, RIGHT).map(({ forms }) => right(forms[0])),
            wrong: rows.slice(RIGHT).map(({ word, forms }) => wrong(pick(random, forms.slice(1)), `Es heißt: ${word} – ${forms[0]}.`)),
        };
    },
};

function sameNumber(random, groups, near) {
    const value = Number(pick(random, Object.keys(groups)));
    return {
        sign: `= ${value}`, ask: `Schneide alles, was ${value} ergibt!`, right: some(random, groups[value], RIGHT).map(right),
        wrong: some(random, near.filter(([, other]) => other !== value), WRONG).map(([text, other]) => wrong(text, `${text} = ${other}`)),
    };
}

/** Right and wrong mixed, a right one among the first two, and never more than two wrong ones after each other. */
export function mixed(random, good, bad) {
    for (let tries = 0; ; tries++) {
        const items = shuffled(random, [...good, ...bad]);
        const calm = items.slice(0, 2).some((item) => item.right) && !items.some((item, i) => i > 1 && !item.right && !items[i - 1].right && !items[i - 2].right);
        if (calm || tries > 60) return items;
    }
}

/** The lines of ORDERS a class can do. closed: ids of topics it has not had yet. */
export function ordersFor(subject, grade, closed = []) {
    const lines = ORDERS[subject] ?? ORDERS.math, number = gradeOf(grade);
    const shut = new Set(topicsOf(ORDERS[subject] ? subject : 'math', number).filter((topic) => topic.kind && closed.includes(topic.id)).map((topic) => topic.kind));
    const open = lines.filter((line) => line.from <= number && number <= line.to && !shut.has(line.needs));
    return open.length ? open : ORDERS.math.filter((line) => line.from <= number && number <= line.to && !line.needs);
}

export const MISSED_LETTERS = [78, 52, 36, 0]; // what the dragon says about right fruit nobody cut, from long to short: the bubble takes the first that fits it
/** What the dragon says about right fruit nobody cut: as many as fit into `most` letters, one at the least. */
export function missedWords(texts, most = MISSED_LETTERS[0]) {
    let words = '';
    for (const text of texts.map((each) => each.replace('\n', ' = '))) { const more = words ? `${words}, ${text}` : `Auch richtig: ${text}`; if (words && more.length > most) break; words = more; }
    return words;
}

/** Of the exercise book: the chapter a full bowl of this line counts for, or null. A line belongs to the subject it stands under, also where another subject borrows it. */
export function chapterOf(line) {
    const subject = Object.keys(ORDERS).find((each) => ORDERS[each].includes(line)), kind = line.counts ?? line.needs;
    return subject && kind ? `${subject}:${kind}` : null;
}

/** All orders of a round; the same kind comes again only when all have come. -> [{ sign, ask, items, chapter }] */
export function createOrders({ subject, grade, random, closed, fresh = createFresh() }) {
    const lines = ordersFor(subject, grade, closed), orders = [];
    let left = [];
    for (let tries = 0; orders.length < BOWLS; tries++) {
        if (!left.length) left = fresh.order(random, lines, (line) => line.make).reverse();
        const line = left.pop(), made = MAKERS[line.make](random, line, gradeOf(grade), subject);
        if (made.right.length < RIGHT || made.wrong.length < WRONG || (tries < 30 && (orders.some((order) => order.sign === made.sign && lines.length > 1) || (tries < 15 && fresh.seen.slice(-BOWLS * 2).includes(made.sign))))) continue;
        orders.push({ sign: made.sign, ask: made.ask, items: mixed(random, made.right, made.wrong), chapter: chapterOf(line) });
    }
    fresh.saw(orders.map((order) => order.sign));
    return orders;
}
