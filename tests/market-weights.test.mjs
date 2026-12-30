import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import test from 'node:test';

import { SCALES, STALLS, WEIGHED } from '../src/data/market.js';
import { ASKED, MOST_LAID, drawn, drawnKind, laidText, muchOf, scalesOf, sumOf, tiltOf, together } from '../src/market/weights.js';
import { chaptersOf } from '../src/tasks/chapters.js';
import { fits } from '../src/tasks/entry.js';
import { laidWith } from '../src/tasks/money.js';
import { MATHS } from '../src/tasks/topics.js';
import { seeded } from './seeded.mjs';

const GRADES = [1, 2, 3, 4, 5, 6, 8, 12], CLOSED = [[], ['math:weights'], ['math:times'], ['math:divide']];

test('every weight and everything that is weighed has its picture, and the stall deals in nothing else', () => {
    assert.deepEqual([...STALLS.scales.goods].sort(), Object.keys(WEIGHED).sort());
    for (const { art } of [...Object.values(WEIGHED), ...SCALES.flatMap(({ weights }) => Object.values(weights))]) assert.ok(existsSync(new URL(`../public/art/${art}.webp`, import.meta.url)), art);
});

test('what is wanted can be laid, never with one weight alone and never with more than there is room for', () => {
    for (const grade of GRADES) for (const closed of CLOSED) for (let seed = 0; seed < 150; seed++) {
        const level = scalesOf(grade, closed), all = drawn(seeded(seed), level), laid = laidWith(level.kindsOf, all);
        assert.ok(laid && laid.length > 1 && laid.length <= MOST_LAID, `${grade}: ${all}`);
        assert.equal(sumOf(laid), all);
    }
});

test('gram and kilogram come when the class has had them; before that the weights just have numbers', () => {
    for (const [grade, closed] of [[1, []], [2, []], [3, ['math:weights']], [7, ['math:weights']]]) {
        const level = scalesOf(grade, closed);
        assert.deepEqual(Object.keys(level.kinds).sort(), ['pour', 'weigh']);
        for (let seed = 0; seed < 40; seed++) { const one = together(seeded(seed), level); assert.ok(!/ (k?g)\b|Gramm|Kilo/.test([one.text, one.shown, one.how].join(' ').replaceAll('\u00a0', ' ')), one.text); }
    }
    assert.ok(!('kilos' in scalesOf(3, ['math:times']).kinds) && 'kilos' in scalesOf(3).kinds);
    assert.ok(!('parts' in scalesOf(4, ['math:divide']).kinds) && 'parts' in scalesOf(4).kinds);
});

test('every question is short, says its answer and how it is worked out, and belongs to a chapter of the grade', () => {
    for (const grade of GRADES) for (const closed of CLOSED) for (let seed = 0; seed < 150; seed++) {
        const random = seeded(seed), level = scalesOf(grade, closed), kind = drawnKind(random, level), id = Object.keys(WEIGHED)[seed % 5];
        for (const one of [together(random, level), ...(ASKED[kind] ? [ASKED[kind](random, level, id)] : [])]) {
            const words = [one.text, one.shown, one.how].join(' | '), what = `${grade} [${closed}] ${words}`;
            assert.ok(!/undefined|NaN|Infinity/.test(words), what);
            assert.ok(one.text.length <= 90 && one.how.length <= 130, `${one.text.length} ${one.how.length} ${what}`);
            assert.ok(one.shown.includes(one.entry.numbers[0]), what);
            assert.ok(fits({ entry: one.entry, question: one.text }, one.entry.numbers.map((number) => number.replaceAll('\u00a0', ''))), what);
            assert.ok(grade > 4 || !/\d,\d/.test(words), what);
            if (one.chapter && !(grade > 4 && closed.includes('math:weights'))) assert.ok([grade, Math.min(grade, 6)].flatMap((one) => chaptersOf(MATHS, one)).some(({ id: chapter }) => chapter === one.chapter), what);
        }
    }
});

test('what is missing: to a kilogram first, to any weight with a comma from class 5', () => {
    for (const grade of [3, 4, 5, 6]) for (let seed = 0; seed < 100; seed++) {
        const level = scalesOf(grade), { text, how, entry, laid } = ASKED.missing(seeded(seed), level, 'honey'), left = Number(entry.numbers[0].replaceAll('\u00a0', '')), goal = sumOf(laid) + left;
        assert.ok(left >= 50 && laid.length <= MOST_LAID, text);
        if (grade < 5) assert.ok(goal === 1000 && text.includes('soll 1\u00a0kg'), text);
        else assert.ok(goal > 1000 && goal < 3000 && text.includes(`sollen ${muchOf(goal, level)}`) && how.endsWith(`${entry.numbers[0]}.`), `${text} ${how}`);
    }
});

test('amounts are said as the grade writes them', () => {
    const said = (all, grade) => muchOf(all, scalesOf(grade)).replaceAll('\u00a0', ' ');
    assert.equal(said(17, 1), '17');
    assert.equal(said(750, 3), '750 g');
    assert.equal(said(1250, 3), '1 kg 250 g');
    assert.equal(said(1000, 3), '1 kg');
    assert.equal(said(1250, 5), '1,25 kg');
    assert.equal(laidText([200, 1000, 50], scalesOf(3)).replaceAll('\u00a0', ' '), '1 kg + 200 g + 50 g');
});

test('the beam lies level only when both sides are the same; the heavier one sinks, more the more it is', () => {
    assert.equal(tiltOf(750, 750), 0);
    assert.ok(tiltOf(750, 700) < 0 && tiltOf(750, 1000) > 0);
    assert.ok(tiltOf(750, 0) < tiltOf(750, 500) && Math.abs(tiltOf(750, 700)) >= 3);
    assert.ok(Math.abs(tiltOf(50, 4000)) <= 9);
});

test('class 1 weighs up to ten until it has had the larger numbers', () => {
    for (const [closed, most] of [[[], 19], [['math:overTen'], 19], [['math:range', 'math:overTen'], 10]]) {
        const level = scalesOf(1, closed), all = Array.from({ length: 200 }, (_, seed) => drawn(seeded(seed), level));
        assert.ok(Math.max(...all) <= most && new Set(all).size >= 5, `${closed} ${Math.max(...all)}`);
    }
    assert.deepEqual(scalesOf(2, ['math:range']).all, SCALES[1].all);
});

test('from class 7 on whoever sells there asks what the upper classes learn, about the good that was tapped', () => {
    for (const grade of [7, 8, 9, 10, 11, 12, 13]) for (const id of Object.keys(WEIGHED)) {
        const level = scalesOf(grade), asked = Array.from({ length: 80 }, (_, seed) => ASKED.older(seeded(seed), level, id)), newest = asked.filter(({ key }) => !key.startsWith('parts:'));
        assert.ok(newest.length > 20, `${grade} ${id}: ${newest.length}`);
        for (const { laid, text } of asked) assert.ok(laid.length && laid.length <= MOST_LAID, text);
    }
    assert.ok(!Object.keys(scalesOf(6).kinds).includes('older'));
});
