import test from 'node:test';
import assert from 'node:assert/strict';
import { FOODS, KITCHEN_BY_GRADE, KITCHEN_TEXT, MEALS, ORDER_TOPICS } from '../src/data/kitchen.js';
import { KIND_NAMES } from '../src/data/topics.js';
import { TAPS, amount, fewest, inSmall, newOrder } from '../src/games/kitchen/orders.js';
import { FULL, NEEDED, ORDERS, PER_MEAL, isWon, newRound, ordersFor, stir, sumOf, worked } from '../src/games/kitchen/rules.js';
import { scoopSvg } from '../src/games/kitchen/scoops.js';
import { seeded } from './seeded.mjs';

const GRADES = [1, 2, 3, 4, 5, 6, 7, 10, 13];
const rounds = (grade, count = 60, closed = []) => { const random = seeded(grade * 13 + 5); return Array.from({ length: count }, () => newRound({ grade, random, closed })); };
const orders = (grade, closed) => rounds(grade, 60, closed).flatMap((round) => round.orders);
const GAP = '\u00a0';

test('a round is two meals of three things, and nothing comes twice', () => {
    for (const grade of GRADES) {
        for (const round of rounds(grade)) {
            assert.equal(round.orders.length, ORDERS);
            assert.equal(new Set(round.meals).size, ORDERS / PER_MEAL);
            assert.equal(new Set(round.orders.map(({ ask }) => ask)).size, ORDERS);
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
            assert.ok(Object.values(FOODS).flat().includes(food) || food === 'Saft');
        }
    }
});

test('what is asked for is what the words say', () => {
    const value = { '⅙': 2, '¼': 3, '⅓': 4, '½': 6, '⅔': 8, '¾': 9, '⅚': 10 };
    const twelfths = (text) => (Number(text.slice(0, -1)) || 0) * 12 + value[text.at(-1)];
    const small = (text) => { const [, number, unit] = text.replaceAll(GAP, '').match(/^([\d,]+)(kg|g|ml|l)?$/); return Math.round(Number(number.replace(',', '.')) * (unit === 'kg' || unit === 'l' ? 1000 : 1)); };
    const said = {
        pieces: small, many: small, grams: small, millilitres: small, comma: small,
        rows: (ask) => ask.split(' · ').reduce((product, factor) => product * factor, 1),
        times: (ask) => { const [by, one] = ask.split(' · '); return by * small(one); },
        doubled: (ask) => (ask.startsWith('das Doppelte') ? 2 : 0.5) * Number(ask.split(' ').at(-1)),
        kilos: (ask) => ask.split(' ').reduce((sum, part) => sum + small(part), 0),
        parts: (ask) => (twelfths(ask.split(GAP)[0]) / 12) * 1000,
        twelfths: (ask) => twelfths(ask.split(GAP)[0]),
        less: (ask) => 1000 - small(ask.split(' weniger')[0]),
        share: (ask) => { const [, over, under, all] = ask.match(/^(\d)\/(\d) von (.*)$/); return (small(all) / under) * over; },
        percent: (ask) => { const [rate, all] = ask.split(`${GAP}% von `); return (small(all) * rate) / 100; },
        guests: (ask) => { const [, before, all, now] = ask.match(/^Für (\d) Drachen: (.*)\. Wir sind (\d)!$/); return (small(all) / before) * now; },
        mix: (ask) => { const [, first, second, all] = ask.match(/(\d) : (\d), zusammen (.*)$/); return (small(all) / (Number(first) + Number(second))) * second; },
    };
    const kinds = new Set(KITCHEN_BY_GRADE.flatMap((row) => Object.keys(row.orders)));
    assert.deepEqual([...kinds].sort(), Object.keys(said).sort());
    const random = seeded(4);
    for (const kind of kinds) for (let n = 0; n < 120; n++) { const order = newOrder(random, kind); assert.equal(said[kind](order.ask), order.target, `${kind}: ${order.ask}`); }
});

test('amounts are written the German way', () => {
    assert.equal(amount('g', 250), `250${GAP}g`);
    assert.equal(amount('ml', 1000), `1${GAP}l`);
    assert.equal(amount('twelfths', 4), `⅓${GAP}l`);
    assert.equal(amount('twelfths', 14), `1⅙${GAP}l`);
    assert.equal(inSmall('g', 1500), `1${GAP}500${GAP}g`);
    assert.equal(worked({ kind: 'parts', ask: `¾${GAP}l`, unit: 'ml', target: 750 }), `¾${GAP}l = 750${GAP}ml`);
    assert.equal(worked({ kind: 'many', ask: '47', unit: 'pieces', target: 47, plain: true }), null);
});

test('the grade decides, and what the class has not had yet is left out', () => {
    const kinds = (grade, closed) => new Set(orders(grade, closed).map(({ kind }) => kind));
    assert.deepEqual([...kinds(1)], ['pieces']);
    assert.ok(orders(1).every(({ target }) => target <= 20) && orders(2).every(({ target }) => target <= 100));
    assert.ok(!kinds(3, ['math:weights']).has('grams') && !kinds(3, ['math:weights']).has('kilos'));
    assert.ok(!kinds(4, ['math:everydayFractions']).has('parts'));
    assert.deepEqual(ordersFor(2, ['math:range', 'math:times']), { doubled: 1 });
    assert.deepEqual(ordersFor(99), KITCHEN_BY_GRADE.at(-1).orders);
    for (const topic of Object.values(ORDER_TOPICS)) assert.ok(topic === 'math:range' || topic.slice(5) in KIND_NAMES, topic);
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
    const name = 'Seerosenschweif', lines = [KITCHEN_TEXT.teach, KITCHEN_TEXT.full, KITCHEN_TEXT.much('2 750 ml', '1 000 ml'), KITCHEN_TEXT.little('2 750 ml', '1 000 ml'), ...KITCHEN_TEXT.right, ...MEALS.flatMap((meal) => [KITCHEN_TEXT.ready(meal, name), `${KITCHEN_TEXT.start(meal)} ${KITCHEN_TEXT.goal(NEEDED, ORDERS)}`])];
    for (const line of lines) assert.ok(line.length <= 75, `${line.length}: ${line}`);
    for (const unit of ['pieces', 'g', 'ml', 'twelfths']) for (let rank = 0; rank < 4; rank++) assert.match(scoopSvg(unit, rank), /^<svg .*<\/svg>$/);
});
