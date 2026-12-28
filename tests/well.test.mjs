import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fetched, rained, thirsty, validFarm, work } from '../src/care/crops.js';
import { BEDS } from '../src/data/crops.js';
import { MOST_BUCKETS, PUMP } from '../src/data/pump.js';
import { yardIn } from '../src/farm/pump-layout.js';
import { chapterOf } from '../src/tasks/chapters.js';
import { waterSum } from '../src/tasks/water.js';
import { seeded } from './seeded.mjs';

const solve = (how) => how.split(/, |\. | und /).filter((part) => /^\d.*=/.test(part)).map((part) => part.replaceAll(' Liter', '').replaceAll('·', '*').replaceAll(':', '/').replace(/ für ein Beet$/, '').split(' = '));

test('for every grade and every number of beds there is a sum that comes out even, fits the yard and is worked out rightly', () => {
    for (let grade = 0; grade <= 10; grade++) for (let beds = 1; beds <= BEDS.length; beds++) for (let seed = 0; seed < 60; seed++) {
        const closed = [[], ['math:times'], ['math:divide']][seed % 3], sum = waterSum({ thirsty: beds, grade, closed, random: seeded(seed * 31 + grade * 7 + beds) }), where = `${grade} ${beds}: ${sum.text} ${sum.how}`;
        assert.ok(Number.isInteger(sum.buckets) && sum.buckets >= 2 && sum.buckets <= MOST_BUCKETS && sum.beds >= 1 && sum.beds <= beds, where);
        assert.ok(sum.text.length <= 96 && sum.how.length <= 90 && !/undefined|NaN|\.\d/.test(`${sum.text} ${sum.how}`), where);
        assert.ok(solve(sum.how).length > 0 && solve(sum.how).every(([left, right]) => Function(`return ${left}`)() === Number(right)) && solve(sum.how).at(-1)[1] === String(sum.buckets), where);
        assert.ok(sum.chapter === null || chapterOf(sum.chapter, Math.max(1, grade)), where);
        assert.ok(!(closed.includes('math:times') || grade < 2) || !/[·:]/.test(sum.how), where);
        assert.ok(PUMP.thirsty[sum.beds].length > 10);
    }
});

test('the numbers are not always the same', () => {
    for (const grade of [1, 2, 3, 4, 5, 7]) assert.ok(new Set(Array.from({ length: 40 }, (_, seed) => waterSum({ thirsty: 3, grade, random: seeded(seed) }).text)).size >= 3, String(grade));
});

test('a bed is watered with what was pumped; rain needs none of it', () => {
    const now = 1e12, farm = validFarm({ beds: { a: { crop: 'cress', done: 1, since: now }, b: { crop: 'chili', done: 1, since: now } } }, now);
    assert.deepEqual([farm.water, thirsty(farm, now)], [0, ['a', 'b']]);
    const full = fetched(farm, 2), once = work(full, 'a', now);
    assert.deepEqual([full.water, once.water, thirsty(once, now)], [2, 1, ['b']]);
    assert.equal(rained(full, now).water, 2);
    const wet = rained(full, now);
    assert.equal(rained(wet, now), wet);
    assert.deepEqual([validFarm({ water: 99 }, now).water, validFarm({ water: -1 }, now).water, validFarm({ water: 'x' }, now).water], [BEDS.length, 0, 0]);
});

test('dragon, pump and buckets keep apart and inside the window', () => {
    for (const across of [3.6, 4.05, 4.5, 5.06, 6.75, 8.4, 9.6, 12, 14.4, 17.3, 19.5, 22]) {
        const seen = { left: -across / 2, right: across / 2 }, { dragon, pump, under, spots, bucket } = yardIn(seen);
        assert.equal(spots.length, MOST_BUCKETS);
        for (const [x, z] of spots) assert.ok(Math.abs(x) + bucket * 0.5 < (across / 2) * ((12 - z) / 12) + 0.02, `${across}: ${x}, ${z}`);
        assert.ok(dragon[0] - 0.75 > (-across / 2) * ((12 - dragon[1]) / 12) - 0.1 && pump.x + 0.3 * pump.high < (across / 2) * ((12 - pump.z) / 12) + 0.1, `${across}: ${dragon} ${pump.x}`);
        assert.ok(under[0] - dragon[0] > 0.78 * Math.min(1, across / 4.5), `${across}: ${under[0]} beside ${dragon[0]}`);
        for (const [i, [x, z]] of spots.entries()) for (const [ax, az] of spots.slice(i + 1)) assert.ok(Math.hypot(ax - x, az - z) > bucket * 0.9);
    }
});

test('where words cover its back the whole yard comes nearer, nothing in it moves apart', () => {
    const seen = { left: -2.25, right: 2.25 }, far = yardIn(seen), near = yardIn(seen, 0.7), closer = ([x, z]) => [x, +(z + 0.7).toFixed(6)], round = ([x, z]) => [x, +z.toFixed(6)];
    assert.deepEqual([near.dragon, near.under, ...near.spots].map(round), [far.dragon, far.under, ...far.spots].map(closer));
    assert.deepEqual([near.pump.x, near.pump.high, near.bucket], [far.pump.x, far.pump.high, far.bucket]);
});
