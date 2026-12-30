import assert from 'node:assert/strict';
import test from 'node:test';

import { MONEY } from '../src/games/coins.js';
import { GOODS, STALLS, TILL } from '../src/data/market.js';
import { PRICES } from '../src/data/prices.js';
import { AT_ONCE, LAST_BERRIES, MOST_STARS, counted, help, levelOf, owned, priceHow, pricesOf, roomFor, sale, sellable, settle, starsLeft } from '../src/market/deals.js';
import { euros, laidWith, moneyEntry } from '../src/tasks/money.js';
import { fits } from '../src/tasks/entry.js';
import { chaptersOf } from '../src/tasks/chapters.js';
import { MATHS } from '../src/tasks/topics.js';
import { seeded } from './seeded.mjs';

const GRADES = [1, 2, 3, 4, 5, 6, 7, 8, 10, 12], CLOSED = [[], ['math:times'], ['math:divide'], ['math:money'], ['math:times', 'math:divide', 'math:money']];
const FRUIT = STALLS.fruit.goods;
const valueOf = (text) => { const [number, unit] = text.split('\u00a0'); return Math.round(Number(number.replace(',', '.')) * (unit === '€' ? 100 : 1)); };

test('an amount is written as one says it, and read back it is the same', () => {
    assert.equal(euros(2100), '21\u00a0€');
    assert.equal(euros(40), '40\u00a0ct');
    assert.equal(euros(205), '2,05\u00a0€');
    for (let cents = 5; cents < 3000; cents += 5) assert.equal(valueOf(euros(cents)), cents);
});

test('money is laid with what lies in the till, in as few pieces as it takes', () => {
    assert.deepEqual(laidWith(TILL.euros, 6800), [5000, 1000, 500, 200, 100]);
    assert.equal(laidWith(TILL.euros, 250), null);
    for (const kinds of Object.values(TILL)) for (const kind of kinds) assert.ok(MONEY.includes(kind));
});

test('the stall asks more than it pays, for every good, every grade and every day: buying and selling back never gains', () => {
    for (const grade of GRADES) for (const closed of CLOSED) for (let seed = 0; seed < 60; seed++) {
        const level = levelOf(grade, closed), prices = pricesOf(seeded(seed), level);
        for (const id of Object.keys(GOODS)) {
            assert.ok(prices[id].asks > prices[id].pays && prices[id].pays > 0, `${grade} ${id}`);
            assert.ok(laidWith(level.till, prices[id].asks * AT_ONCE), `${grade}: ${prices[id].asks} cannot be laid`);
        }
    }
    for (const { pays, asks } of PRICES.flatMap((one) => [one, one.small ?? one])) assert.ok(pays.every((one) => asks.some((more) => more > one)));
});

test('every grade has prices for what bridges are built of', () => {
    for (const { building: { wood, rope, steel } } of PRICES) assert.ok(rope <= wood && wood * 2 <= steel && steel <= 1000);
});

test('the last berries stay in the basket, and only what is there is sold', () => {
    const some = { food: 5, treats: { nut: 4, salt: 2 } }, sold = (basket) => Object.fromEntries(FRUIT.map((good) => [good, sellable(basket, good)]).filter(([, many]) => many));
    assert.deepEqual(sold({ food: LAST_BERRIES, treats: {} }), {});
    assert.deepEqual(sold(some), { nut: 4, berry: 2 });
    assert.deepEqual(owned(some, FRUIT), { nut: 4, berry: 5 }, 'what lies in the basket is all there is');
    assert.equal(sellable({ food: 20, treats: {} }, 'berry'), AT_ONCE);
    assert.equal(roomFor('berry', { food: 20, treats: {} }), 0);
    assert.equal(roomFor('fig', { food: 0, treats: { fig: 7 } }), 2);
    const wood = { food: 5, treats: { nut: 4 }, materials: { wood: 12, crystal: 3 } };
    assert.deepEqual([owned(wood, STALLS.supplies.goods), sellable(wood, 'wood')], [{ wood: 12 }, AT_ONCE]);
    assert.equal(roomFor('wood', { materials: { wood: 90 } }), 9);
});

test('what is asked fits the class: no rows before they are learned, no comma before grade 3, no dividing before it is known', () => {
    for (const grade of GRADES) for (const closed of CLOSED) for (let seed = 0; seed < 120; seed++) {
        const random = seeded(seed), level = levelOf(grade, closed), id = Object.keys(GOODS)[seed % Object.keys(GOODS).length], stall = STALLS.fruit.goods.includes(id) ? STALLS.fruit : STALLS.supplies, many = 1 + (seed % AT_ONCE), { pays } = pricesOf(random, level)[id];
        for (const one of [sale(random, { id, many, pays }, level), help(random, level, stall.goods)]) {
            const words = [one.text, one.shown, one.how].join(' '), what = `${grade} [${closed}] ${words}`;
            if (grade < 3 || closed.includes('math:money')) assert.ok(!/,\d|\bct\b/.test(words), what);
            if (grade < 2 || closed.includes('math:times')) assert.ok(!words.includes('·') && !words.includes(' je '), what);
            if (closed.includes('math:divide')) assert.ok(!/ : /.test(words), what);
            assert.ok(one.text.length <= 74 && one.how.length <= 130, `${one.text.length} ${one.how.length} ${what}`);
            assert.ok(!/undefined|NaN/.test(words), what);
            assert.ok(one.gives > 0 && one.key && one.how, what);
            assert.ok(fits({ entry: one.entry, question: one.text }, one.entry.numbers), what);
            assert.ok(one.shown.includes(one.entry.numbers[0]) , what);
            if (one.key.startsWith('three:')) assert.match(one.how, /^1 [^\n]+\.\n\d [^\n]+\.$/, `a line for every step: ${what}`);
            if (one.lies) { assert.ok(one.lies.length > 1 && one.lies.length <= 9, what); assert.equal(euros(one.lies.reduce((a, b) => a + b, 0)), one.entry.numbers[0] + one.entry.between[1]); }
            if (one.chapter) assert.ok([...chaptersOf(MATHS, Math.min(grade, 6)), ...chaptersOf(MATHS, grade)].some(({ id: chapter }) => chapter === one.chapter), what);
        }
    }
});

test('a single piece brings a share more from class 6, an amount more before', () => {
    const extras = (level) => Array.from({ length: 200 }, (_, seed) => sale(seeded(seed), { id: 'chili', many: 1, pays: 20 + 5 * (seed % 12) }, level)).filter(({ text }) => text.includes('%'));
    assert.equal(extras(levelOf(5)).length + extras(levelOf(7, ['math:percent'])).length + extras(levelOf(6, ['math:divide'])).length, 0);
    const some = extras(levelOf(6));
    assert.ok(some.length > 80, String(some.length));
    for (const { text, gives, entry } of some) { const [, pays, off] = text.match(/zahle (\d+)\D+(\d+)\u00a0%/).map(Number); assert.equal(gives, pays + (pays * off) / 100, text); assert.equal(Number(entry.numbers[0].replace(',', '.')) * (gives < 100 ? 1 : 100), gives, text); }
});

test('grade 2 stays with the rows of 2, 5 and 10', () => {
    for (let seed = 0; seed < 80; seed++) for (const { pays, asks } of Object.values(pricesOf(seeded(seed), levelOf(2)))) assert.ok([2, 5, 10].includes(pays / 100) && [2, 5, 10].includes(asks / 100));
});

test('paying: exactly, too much, too little', () => {
    assert.deepEqual(settle([1000, 200], 1200), { right: true, off: 0 });
    assert.equal(settle([500], 700).off, -200);
    assert.equal(settle([1000], 700).off, 300);
    assert.equal(priceHow(3, 400), '3 · 4\u00a0€ = 12\u00a0€');
    assert.equal(counted('fig', 1), '1 Kaktusfeige');
    assert.equal(starsLeft(499), 0);
    assert.equal(starsLeft(1200), 2);
    assert.equal(starsLeft(99_900), MOST_STARS);
    assert.deepEqual(moneyEntry(210), { between: ['', '\u00a0€'], numbers: ['2,10'], signs: [','] });
});

test('class 1 does not go over the ten before it has had that', () => {
    for (const [closed, most] of [[['math:overTen'], 20], [['math:range', 'math:overTen'], 10]]) {
        const level = levelOf(1, closed), over = (from, to) => from < 10 && to > 10, all = new Set();
        for (let seed = 0; seed < 300; seed++) {
            const random = seeded(seed), id = Object.keys(GOODS)[seed % Object.keys(GOODS).length], { pays } = pricesOf(random, level)[id];
            for (const one of [sale(random, { id, many: 1, pays }, level), help(random, level, STALLS.fruit.goods)]) {
                const is = Number(one.entry.numbers[0]), steps = [...(one.lies ? one.how : one.shown).matchAll(/(\d+)\D+\d+\D+= (\d+)/g)].map(([, from, to]) => [Number(from), Number(to)]);
                assert.ok(is <= most && steps.length && !steps.some(([from, to]) => over(from, to)), `${one.shown} ${one.how}`);
                all.add(one.key);
            }
        }
        assert.ok(all.size > 25, String(all.size));
    }
    const open = Array.from({ length: 200 }, (_, seed) => Number(sale(seeded(seed), { id: 'cress', many: 1, pays: 800 }, levelOf(1)).entry.numbers[0]));
    assert.ok(Math.max(...open) > 10);
});
