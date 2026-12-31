import test from 'node:test';
import { existsSync } from 'node:fs';
import assert from 'node:assert/strict';
import { COSTS_AT_MOST, DRINKS, FOODS, GOODS, KILO_AT_MOST, KITCHEN_BY_GRADE, KITCHEN_TEXT, MEALS, ORDER_TOPICS, SOUPS } from '../src/data/kitchen.js';
import { KIND_NAMES } from '../src/data/topics.js';
import { basketOf, goodsIn } from '../src/games/kitchen/basket.js';
import { TAPS, amount, fewest, inSmall, newOrder } from '../src/games/kitchen/orders.js';
import { FULL, NEEDED, ORDERS, PER_MEAL, STEPS, isWon, newRound, ordersFor, stir, sumOf, worked } from '../src/games/kitchen/rules.js';
import { scoopSvg } from '../src/games/kitchen/scoops.js';
import { seeded } from './seeded.mjs';

const GRADES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 13];
const rounds = (grade, count = 60, closed = []) => { const random = seeded(grade * 13 + 5); return Array.from({ length: count }, () => newRound({ grade, random, closed })); };
const orders = (grade, closed) => rounds(grade, 60, closed).flatMap((round) => round.orders);
const GAP = '\u00a0';

test('a round is two meals: for each it is bought, measured twice and cooked, and nothing comes twice', () => {
    for (const grade of GRADES) {
        for (const round of rounds(grade)) {
            assert.equal(round.orders.length, ORDERS);
            assert.equal(new Set(round.meals).size, ORDERS / PER_MEAL);
            assert.equal(new Set(round.orders.map(({ ask }) => ask)).size, ORDERS);
            assert.deepEqual(round.orders.map(({ step }) => step), [...STEPS, ...STEPS]);
            for (const { step, unit } of round.orders) assert.equal(step, unit === 'ct' ? 'buy' : unit === 'min' || unit === 'h' ? 'cook' : 'measure');
        }
    }
});

test('every order can be put together from its scoops, never with one alone, and the pot is large enough', () => {
    for (const grade of GRADES) {
        for (const { target, scoops, way, ask, food } of orders(grade)) {
            assert.equal(scoops.length, 4);
            assert.ok(Number.isInteger(target) && target > 0, ask);
            assert.equal(sumOf(way), target);
            assert.ok(way.every((scoop) => scoops.includes(scoop)));
            assert.ok(way.length >= TAPS.least && way.length <= TAPS.most && way.length < FULL, `${ask}: ${way}`);
            assert.ok(Object.values(FOODS).flat().includes(food) || ['Saft', 'Teig', 'Drachenhefe', 'Einkauf', 'Rückgeld', 'Kochzeit'].includes(food));
        }
    }
});

test('what is asked for is what the words say', () => {
    const value = { '⅙': 2, '¼': 3, '⅓': 4, '½': 6, '⅔': 8, '¾': 9, '⅚': 10 };
    const twelfths = (text) => (Number(text.slice(0, -1)) || 0) * 12 + value[text.at(-1)];
    const small = (text) => { const [, number, unit] = text.replaceAll(GAP, '').match(/^([\d,]+)(kg|g|ml|l)?$/); return Math.round(Number(number.replace(',', '.')) * (unit === 'kg' || unit === 'l' ? 1000 : 1)); };
    const cents = (text) => { const [, number, unit] = text.replaceAll(GAP, '').match(/([\d,]+)(€|ct)/); return Math.round(Number(number.replace(',', '.')) * (unit === '€' ? 100 : 1)); };
    const prices = (ask) => ask.replaceAll(GAP, '').match(/[\d,]+(€|ct)/g).map(cents);
    const clock = (ask) => { const [, h, m, H, M] = ask.match(/(\d+):(\d\d) bis (\d+):(\d\d)/).map(Number); return H * 60 + M - h * 60 - m; };
    const minutes = (ask) => (ask.replaceAll(GAP, '').match(/\d+(h|min)/g) ?? []).map((part) => parseInt(part, 10) * (part.endsWith('h') ? 60 : 1));
    const spoken = (text) => { const hour = Number(text.match(/\d+/)[0]) * 60; return text.startsWith('Viertel nach') ? hour + 15 : text.startsWith('halb') ? hour - 30 : text.startsWith('Viertel vor') ? hour - 15 : hour; };
    const both = (ask) => { const [a, b] = prices(ask); return a + b; }, by = (ask) => Number(ask.match(/^\d+/)[0]) * prices(ask)[0];
    const pairs = (ask) => { const [there, all] = ask.match(/\d+/g).map(Number); return all - there; }, product = (ask) => ask.split(' · ').reduce((all, factor) => all * factor, 1);
    const quotient = (ask) => { const [all, count] = ask.split(' : '); return all / count; }, one = (ask) => prices(ask)[0] / Number(ask.match(/^\d+/)[0]);
    const said = {
        prices: both, together: both, comma: both, each: by, eachCents: by, eachMore: by, eachEuros: by,
        change: (ask) => { const [price, paid] = prices(ask); return paid - price; },
        byWeight: (ask) => (twelfths(ask.split(GAP)[0]) / 12) * prices(ask)[0],
        perKilo: (ask) => (small(`${ask.split(GAP)[0]}kg`) * prices(ask)[0]) / 1000,
        unitPrice: (ask) => { const [, before, now] = ask.match(/^(\d) .* (\d)!$/); return (prices(ask)[0] / before) * now; },
        cheaper: (ask) => prices(ask)[0] * (1 - Number(ask.match(/(\d+)\u00a0%/)[1]) / 100),
        otherWeight: (ask) => { const [before, now] = ask.replaceAll(GAP, '').match(/\d+(?=g)/g).map(Number); return (prices(ask)[0] / before) * now; },
        before: (ask) => (prices(ask)[0] * 100) / (100 - Number(ask.match(/(\d+)\u00a0%/)[1])),
        twoBills: (ask) => { const [, one, a, name, , same, b, other, , wanted, asked] = ask.replaceAll(GAP, '').match(/^(\d \S+), (\d) (\S+): ([\d,]+(?:€|ct))\n(\d \S+), (\d) (\S+): ([\d,]+(?:€|ct))\nUnd (\d) (\S+)\?$/), [first, second] = prices(ask); assert.deepEqual([one, name, name], [same, other, asked]); return ((second - first) / (b - a)) * wanted; },
        bothFires: (ask) => { const [slow, fast] = minutes(ask); return 1 / (1 / slow + 1 / fast); },
        tin: (ask) => { const [one, times] = ask.match(/\d+/g).map(Number); return one * times ** (ask.startsWith('Würfel') ? 3 : 2); },
        rising: (ask) => { const [one, hours] = ask.match(/\d+/g).map(Number); return one * 2 ** hours; },
        cooling: (ask) => { const [hot, , rest] = ask.match(/\d+/g).map(Number); return Math.log2(hot / rest) * minutes(ask)[0]; },
        hours: (ask) => { const [, from, to] = ask.match(/von (\d+) bis (\d+)/); return to - from; },
        quarters: (ask) => { const [from, to] = ask.slice(4).split(' bis ').map(spoken); return (to - from + 720) % 720; },
        span: clock, long: clock,
        rest: (ask) => { const [all, gone] = minutes(ask); return all - gone; },
        mixed: (ask) => minutes(ask).reduce((sum, part) => sum + part, 0),
        again: (ask) => Number(ask[0]) * minutes(ask)[0],
        shorter: (ask) => { const [less, all] = minutes(ask); return all - less; },
        partOfHour: (ask) => twelfths(ask.split(GAP)[0]) * 5,
        fires: (ask) => { const [, before, now] = ask.match(/^Mit (\d) Feuern .* haben (\d)!$/); return (minutes(ask)[0] * before) / now; },
        toTen: pairs, toHundredTens: pairs, toHundred: pairs, allRows: product, sharedCore: quotient, sharedOut: quotient,
        eachRow: by, oneOfCore: one, oneOf: one,
        roundsCore: (ask) => Number(ask[0]) * minutes(ask)[0], rounds: (ask) => Number(ask[0]) * minutes(ask)[0], oneRound: (ask) => minutes(ask)[0] / Number(ask[0]),
        pieces: small, grams: small, millilitres: small, decimals: small,
        rows: product,
        times: (ask) => { const [by, one] = ask.split(' · '); return by * small(one); },
        doubled: (ask) => (ask.startsWith('das Doppelte') ? 2 : 0.5) * Number(ask.split(' ').at(-1)),
        kilos: (ask) => ask.replaceAll(GAP, '').match(/\d+(kg|g|ml|l)/g).reduce((sum, part) => sum + small(part), 0),
        parts: (ask) => (twelfths(ask.split(GAP)[0]) / 12) * 1000,
        twelfths: (ask) => twelfths(ask.split(GAP)[0]),
        less: (ask) => 1000 - small(ask.split(' weniger')[0]),
        share: (ask) => { const [, over, under, all] = ask.match(/^(\d)\/(\d) von (.*)$/); return (small(all) / under) * over; },
        percent: (ask) => { const [rate, all] = ask.split(`${GAP}% von `); return (small(all) * rate) / 100; },
        guests: (ask) => { const [, before, all, now] = ask.match(/^Für (\d) Drachen: (.*)\. Wir sind (\d)!$/); return (small(all) / before) * now; },
        mix: (ask) => { const [, first, second, all] = ask.replace(`${GAP}:${GAP}`, ' : ').match(/(\d) : (\d), zusammen (.*)$/); return (small(all) / (Number(first) + Number(second))) * second; },
    };
    const kinds = new Set(KITCHEN_BY_GRADE.flatMap(({ buy, measure, cook }) => Object.keys({ ...buy, ...measure, ...cook })));
    assert.deepEqual([...kinds].sort(), Object.keys(said).sort());
    const random = seeded(4);
    for (let n = 0; n < 200; n++) assert.ok(newOrder(random, 'twoBills').ask.split('\n').every((line) => line.length <= 34), 'a bill has one line of the slate');
    for (const kind of kinds) for (let n = 0; n < 120; n++) { const order = newOrder(random, kind); assert.ok(Math.abs(said[kind](order.ask) - order.target) < 1e-6, `${kind}: ${order.ask}`); }
});

test('an order that says something is in the pot already tells how much, so the slate does not call the pot empty', () => {
    const random = seeded(31);
    for (const kind of ['toTen', 'toHundredTens', 'toHundred']) for (let n = 0; n < 40; n++) {
        const order = newOrder(random, kind);
        assert.equal(order.there, Number(order.ask.match(/\d+/)[0]), `${kind}: ${order.ask}`);
        assert.ok(order.there > 0 && order.there + order.target === Number(order.ask.match(/\d+/g)[1]), `${kind}: ${order.ask}`);
    }
    assert.equal(newOrder(random, 'times').there, undefined);
    assert.match(KITCHEN_TEXT.nothingMore, /dazugekommen/);
    assert.doesNotMatch(KITCHEN_TEXT.nothingMore, /leer/);
});

test('amounts are written the German way', () => {
    assert.equal(amount('g', 250), `250${GAP}g`);
    assert.equal(amount('ml', 1000), `1${GAP}l`);
    assert.equal(amount('twelfths', 4), `⅓${GAP}l`);
    assert.equal(amount('twelfths', 14), `1⅙${GAP}l`);
    assert.equal(inSmall('g', 1500), `1${GAP}500${GAP}g`);
    assert.deepEqual([120, 50, 700, 1005].map((cents) => amount('ct', cents)), [`1,20${GAP}€`, `50${GAP}ct`, `7${GAP}€`, `10,05${GAP}€`]);
    assert.equal(inSmall('min', 75), `75${GAP}min`);
    assert.equal(worked({ kind: 'parts', unit: 'ml', target: 750 }), `= 750${GAP}ml`);
    assert.equal(worked({ kind: 'pieces', unit: 'pieces', target: 47, plain: true }), null);
});

test('the grade decides, and what the class has not had yet is left out', () => {
    const kinds = (grade, closed) => new Set(orders(grade, closed).map(({ kind }) => kind));
    const most = (grade, unit) => Math.max(...orders(grade).filter((order) => order.unit === unit).map(({ target }) => target));
    assert.deepEqual([...kinds(1)].sort(), ['hours', 'pieces', 'prices', 'toTen']);
    assert.ok(most(1, 'pieces') <= 20 && most(1, 'ct') <= 2000 && most(2, 'pieces') <= 100 && most(2, 'ct') <= 10000);
    assert.ok([1, 2].every((grade) => orders(grade).every(({ unit, target }) => unit !== 'ct' || target % 100 === 0)), 'whole euros');
    assert.ok(!kinds(3, ['math:weights']).has('grams') && !kinds(3, ['math:weights']).has('kilos'));
    assert.ok(!kinds(4, ['math:everydayFractions']).has('parts'));
    assert.deepEqual(ordersFor('measure', 2, ['math:range', 'math:times', 'math:divide']), { doubled: 1 });
    assert.deepEqual(ordersFor('cook', 3, ['math:timeSpans']), { rounds: 2, oneRound: 2 });
    assert.deepEqual(ordersFor('cook', 2, ['math:timeSpans', 'math:times']), { hours: 1 });
    assert.deepEqual(ordersFor('buy', 99), KITCHEN_BY_GRADE.at(-1).buy);
    for (const topic of Object.values(ORDER_TOPICS)) assert.ok(topic === 'math:range' || topic.slice(5) in KIND_NAMES, topic);
});

test('in grades 1 to 4 most of it is number pairs, rows and dividing under 100', () => {
    const basics = ['toTen', 'toHundredTens', 'toHundred', 'each', 'eachRow', 'rows', 'allRows', 'roundsCore', 'rounds', 'sharedCore', 'sharedOut', 'oneOfCore', 'oneOf', 'oneRound'];
    for (const [grade, least] of [[2, 0.6], [3, 0.6], [4, 0.5]]) { const all = orders(grade); assert.ok(all.filter(({ kind }) => basics.includes(kind)).length / all.length > least, `grade ${grade}`); }
});

test('stirring tells how far off the pot is', () => {
    const order = { target: 750 };
    assert.deepEqual(stir(order, [500, 200, 50]), { right: true, off: 0 });
    assert.equal(stir(order, [500, 500]).off, 250);
    assert.equal(stir(order, [500]).off, -250);
    assert.deepEqual(fewest([50, 100, 250, 500], 750), [250, 500]);
    assert.equal(fewest([100, 200], 50), null);
});

test('scoops at random do not win a round', () => {
    for (const grade of [1, 4, 7]) {
        const roll = seeded(9), all = rounds(grade, 300);
        const won = all.filter((round) => isWon(round.orders.filter((order) => stir(order, Array.from({ length: 2 + Math.floor(roll() * 3) }, () => order.scoops[Math.floor(roll() * 4)])).right).length)).length;
        assert.ok(won / all.length < 0.02, `grade ${grade}: ${won}`);
    }
    assert.ok(isWon(NEEDED) && !isWon(NEEDED - 1));
});

test('the words fit a phone, and every scoop has a picture', () => {
    const name = 'Seerosenschweif', lines = [KITCHEN_TEXT.full, ...['much', 'little'].flatMap((how) => Object.values(KITCHEN_TEXT[how]).map((say) => say('2 750 ml', '1 000 ml'))), ...['ask', 'enough', 'empty', 'right'].flatMap((what) => Object.values(KITCHEN_TEXT[what]).flat()), ...MEALS.flatMap((meal) => [KITCHEN_TEXT.ready(meal, name), `${KITCHEN_TEXT.start(meal)} ${KITCHEN_TEXT.goal(NEEDED, ORDERS)}`])];
    for (const line of lines) assert.ok(line.length <= 75, `${line.length}: ${line}`);
    for (const unit of ['pieces', 'g', 'ml', 'twelfths', 'min']) for (let rank = 0; rank < 4; rank++) assert.match(scoopSvg(unit, rank), /^<svg .*<\/svg>$/);
    for (const goods of Object.values(GOODS)) assert.equal(new Set(goods).size, goods.length);
});

test('the basket holds what the slate names, and nothing else', () => {
    assert.deepEqual(goodsIn('5 Zitronen kosten 2 €. Wir brauchen 6!').map(({ art }) => art), ['goods/lemon']);
    assert.deepEqual(goodsIn('Honig 4 € und Äpfel 2 €').map(({ art }) => art), ['things/supply-honey', 'goods/apple'], 'in the order of the slate');
    assert.deepEqual(basketOf('Es kostet 3,20 €, bezahlt sind 5 €'), []);
    assert.equal(basketOf('5 Eier zu je 30 ct').length, 3);
    assert.equal(basketOf('Milch 2 € und Möhren 4 €').length, 3, 'one bottle, two carrots');
});

test('every good that is bought has its picture', () => {
    for (const word of Object.values(GOODS).flat()) {
        const [good] = goodsIn(word);
        assert.ok(good, word);
        assert.ok(existsSync(new URL(`../public/art/${good.art}.webp`, import.meta.url)), good.art);
    }
});

test('nothing is dearer than it may be: no butter for eleven euros', () => {
    const cents = (text) => Math.round(Number(text.replace(',', '.')) * 100), dear = [];
    for (let grade = 1; grade <= 13; grade++) for (let seed = 0; seed < 80; seed++) for (const { ask } of newRound({ grade, random: seeded(seed) }).orders) {
        for (const [, good, price] of ask.matchAll(/(\p{L}+) (?:für )?([\d,]+)\s€/gu)) if (cents(price) > (COSTS_AT_MOST[good] ?? Infinity)) dear.push(ask);
        const kilo = ask.match(/kg (\p{L}+), 1\skg kostet ([\d,]+)\s€/u);
        if (kilo && cents(kilo[2]) > (KILO_AT_MOST[kilo[1]] ?? Infinity)) dear.push(ask);
    }
    assert.deepEqual(dear, []);
    for (const good of [...Object.keys(COSTS_AT_MOST), ...Object.keys(KILO_AT_MOST)]) assert.ok(Object.values(GOODS).flat().includes(good), good);
});

test('what is poured and cooked has its colour; only berries are red as painted', () => {
    assert.deepEqual(FOODS.ml.filter((drink) => !DRINKS[drink]), ['Beerensaft']);
    assert.deepEqual(MEALS.filter((meal) => !SOUPS[meal]), ['Beerensuppe']);
    for (const name of ['scoop-cup-1-liquid', 'scoop-cup-2-liquid', 'scoop-cup-3-liquid', 'scoop-cup-4-liquid', 'pot-soup']) assert.ok(existsSync(new URL(`../public/art/things/${name}.webp`, import.meta.url)), name);
});

test('class 1 stays in the numbers it has had, and does not go over the ten before that', () => {
    const over = (one, other) => Math.min(one, other) < 10 && Math.max(one, other) > 10;
    for (const [closed, most] of [[['math:range', 'math:overTen'], 10], [['math:overTen'], 20]]) for (let seed = 0; seed < 150; seed++) {
        for (const { kind, ask, target } of newRound({ grade: 1, random: seeded(seed), closed }).orders) {
            const [a, b] = (ask.match(/\d+/g) ?? []).map(Number);
            if (kind === 'prices') assert.ok(target / 100 <= most && !over(Math.max(a, b), a + b), ask);
            if (kind === 'toTen') assert.ok(Math.max(a, b) <= most && !over(a, b), ask);
            if (kind === 'pieces') assert.ok(target <= most, ask);
        }
    }
});
