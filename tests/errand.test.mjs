import assert from 'node:assert/strict';
import test from 'node:test';
import { APPETITE } from '../src/data/errand.js';
import { CATEGORIES } from '../src/data/dragons.js';
import { STALLS } from '../src/data/market.js';
import { AT_TABLE, bought, cargoOf, dinnerOf, dishOf, haveOf, isFruity, missing, planOf, potOf, purseFor, questionsOf, runsShort, shareOf, validList } from '../src/errand/list.js';
import { fits } from '../src/tasks/entry.js';
import { seeded } from './seeded.mjs';

const KINDS = Object.keys(CATEGORIES), TIMES = 'math:times', DIVIDE = 'math:divide';
const herd = (random, many) => Array.from({ length: many }, (_, i) => ({ id: `d${i}`, category: KINDS[Math.floor(random() * KINDS.length)], food: random() })), names = Object.fromEntries(Array.from({ length: 30 }, (_, i) => [`d${i}`, `Farnflügel${i}`]));
const each = (check) => {
    for (const grade of [1, 2, 3, 4, 5, 6, 8]) for (let seed = 1; seed <= 200; seed++) {
        const random = seeded(seed * 13 + grade), eaters = herd(random, 1 + (seed % 14)), stock = { food: seed % 21, treats: { nut: seed % 4, chili: seed % 10, cress: seed % 3 } }, closed = grade === 1 ? [] : seed % 5 === 0 ? [TIMES, DIVIDE] : seed % 5 === 1 ? [DIVIDE] : [];
        check(planOf(random, { eaters, stock, grade, closed }), { grade, eaters, stock, closed });
    }
};

test('a list says what is missing, and that fits into the basket and can be paid', () => {
    let empty = 0, all = 0;
    each((rows, { stock, grade, closed, eaters }) => {
        all += 1;
        if (!rows.length) empty += 1;
        const { rows: most, buy } = APPETITE.findLast(({ from }) => from <= (closed.includes(TIMES) ? 1 : grade));
        assert.ok(rows.length <= most && new Set(rows.map(({ good }) => good)).size === rows.length);
        for (const row of rows) {
            assert.equal(row.need, row.eaters.length * row.each * row.days + row.more);
            assert.equal(row.buy, row.need - haveOf(row.good, stock));
            assert.ok(row.buy > 0 && row.buy <= buy && row.need <= (row.good === 'berry' ? 20 : 9) && row.eaters.length <= AT_TABLE);
            for (const id of row.eaters) assert.equal(dishOf(eaters.find((one) => one.id === id).category), row.good);
        }
    });
    assert.ok(empty < all * 0.2, `${empty} of ${all}`);
});

test('every row has a question whose answer is right, and its words fit', () => each((rows, { grade, closed }) => {
    for (const row of rows) {
        const asked = questionsOf(row, names, { grade, closed }), share = shareOf(row, { grade, closed, random: seeded(row.need) });
        assert.ok(asked.length >= 1 && asked.length <= 2);
        assert.equal(Number(asked.at(-1).entry.numbers[0]), row.buy);
        assert.equal(Boolean(share), row.eaters.length > 1 && row.each > 1 && grade > 1 && !closed.includes(DIVIDE));
        if (grade === 1) assert.ok(asked.every(({ shown, how }) => !/[·:] \d/.test(shown) && !how.includes('·')), `class 1: ${asked.map(({ shown }) => shown)}`);
        if (asked[0].hides) assert.ok(asked.length === 1, asked[0].text); // the older ones reckon a line of the list in one go
        if (asked[0].hides) assert.ok(grade > 4 && !asked[0].text.includes(`Jeder isst`), asked[0].text);
        for (const one of [...asked, ...(share ? [share] : [])]) {
            assert.ok(one.text.length <= 100 && one.how.length <= 100 && !/NaN|undefined|null/.test(one.text + one.how + one.shown), `${one.text.length} ${one.text} ${one.how}`);
            assert.ok(fits({ input: 'number', entry: one.entry, answer: one.entry.numbers[0] }, one.entry.numbers.map((text) => text.replaceAll('\u00a0', ''))));
            assert.ok(!closed.includes(one.chapter), `${one.chapter}: ${one.text}`);
            const [left, right] = one.shown.replaceAll('\u00a0', '').replace(/(\d),(\d)/g, '$1.$2').replaceAll('·', '*').replaceAll(':', '/').replaceAll('−', '-').split(' = ');
            assert.ok(Math.abs(Function(`return ${left}`)() - Number(right)) < 1e-6, one.shown);
        }
    }
}));

test('at the table class 5 reckons how heavy the share is, younger ones share pieces out', () => {
    for (const good of STALLS.fruit.goods) for (const many of [2, 3, 4]) for (const each of [2, 3]) {
        const row = { good, eaters: Array(many).fill('a'), each }, random = seeded(many + each), young = shareOf(row, { grade: 4, random }), older = shareOf(row, { grade: 5, random });
        assert.equal(Number(young.entry.numbers[0]), each);
        assert.ok(older.entry.between[1].endsWith('g') && Number(older.entry.numbers[0]) % each === 0 && Number(older.entry.numbers[0]) > each, older.text);
        assert.ok(older.text.length <= 100, `${older.text.length} ${older.text}`);
        for (let seed = 1; seed < 20; seed++) { const oldest = shareOf(row, { grade: 9, random: seeded(seed) }); assert.ok(oldest.text.length <= 100 && oldest.how.length <= 100, `${oldest.text.length} ${oldest.text}`); }
    }
});

test('a list is kept until all of it is had, and money and cart are filled for it', () => {
    const rows = planOf(seeded(3), { eaters: herd(seeded(2), 12), stock: { food: 0, treats: {} }, grade: 3 }), now = 1e12, list = validList({ at: now - 1000, rows }, now), prices = Object.fromEntries(rows.map(({ good }) => [good, { asks: 90 }]));
    assert.equal(missing(list), rows.reduce((sum, { buy }) => sum + buy, 0));
    assert.ok(purseFor(list, prices) >= missing(list) * 90 && purseFor(list, prices) % 500 === 0);
    const one = bought(list, rows[0].good, 1), all = rows.reduce((next, { good }) => bought(next, good, 99), list);
    assert.equal(missing(one), missing(list) - 1);
    assert.equal(missing(all), 0);
    assert.equal(purseFor(all, prices), 0);
    for (const broken of [null, {}, { at: now, rows: [] }, { at: now, rows: [{ good: 'gold', eaters: ['a'], each: 1, buy: 1 }] }, { at: now - 10 * 864e5, rows }]) assert.equal(validList(broken, now), null);
    assert.deepEqual(cargoOf({ nut: 7, berry: 0, fig: 5 }), [{ kind: 'nut', count: 2 }, { kind: 'fig', count: 1 }]);
});

test('somebody asks to go shopping only when it is hungry and nothing for it is left', () => {
    const forest = { id: 'a', category: 'forest', food: 0.2 }, ice = { id: 'b', category: 'ice', food: 0.9 };
    assert.equal(runsShort([forest, ice], { food: 9, treats: {} }), true);
    assert.equal(runsShort([forest, ice], { food: 0, treats: { nut: 1 } }), false);
    assert.equal(runsShort([{ ...ice, food: 0.1 }], { food: 0, treats: {} }), true);
    assert.equal(runsShort([], { food: 0, treats: {} }), false);
});

test('a meal out of the basket never takes more than is there, and goes to those who would eat', () => {
    for (let seed = 0; seed < 200; seed++) {
        const random = seeded(seed), eaters = herd(random, 1 + (seed % 9)).map((one, i) => ({ ...one, food: ((seed + i) % 11) / 10 })), stock = { food: seed % 14, treats: { nut: seed % 5, cress: seed % 3, fig: seed % 9 } }, rows = dinnerOf({ eaters, stock }), at = rows.flatMap((row) => row.eaters);
        assert.equal(new Set(at).size, at.length);
        for (const { good, eaters: some, each } of rows) assert.ok(each >= 1 && some.length >= 1 && some.length <= AT_TABLE && each * some.length <= haveOf(good, stock), JSON.stringify([rows, stock]));
        assert.ok(at.every((id) => eaters.find((one) => one.id === id).food < 0.9));
        if (stock.food && eaters.some(({ food }) => food < 0.9)) assert.ok(rows.length, JSON.stringify([eaters, stock]));
    }
    assert.deepEqual(dinnerOf({ eaters: [{ id: 'a', category: 'ice', food: 0.2 }], stock: { food: 0, treats: {} } }), []);
});

test('what the garden gave is eaten before the berries, and goes into the pot', () => {
    const eaters = ['ice', 'sky', 'forest'].map((category, i) => ({ id: `d${i}`, category, food: 0.1 * i })), stock = { food: 9, treats: { carrot: 2, potato: 6, nut: 2 } }, rows = dinnerOf({ eaters, stock });
    assert.deepEqual(rows, [{ good: 'potato', eaters: ['d0', 'd1'], each: 3 }, { good: 'nut', eaters: ['d2'], each: 2 }]);
    assert.equal(potOf(rows), rows[0]);
    assert.equal(potOf([rows[1]]), null);
    assert.equal(potOf([{ good: 'pumpkin', eaters: ['d0'], each: 1 }]), null, 'one piece is no sum');
    assert.deepEqual(dinnerOf({ eaters: eaters.slice(0, 1), stock: { food: 0, treats: { bread: 1 } } }), [{ good: 'bread', eaters: ['d0'], each: 1 }]);
});

test('a meal of fruit and nuts alone can be a salad', () => {
    const rows = (...goods) => goods.map((good) => ({ good, eaters: ['a'], each: 1 }));
    assert.ok(isFruity(rows('berry')) && isFruity(rows('fig', 'nut')));
    assert.ok(!isFruity(rows('berry', 'cress')) && !isFruity(rows('chili')) && !isFruity([]));
});
