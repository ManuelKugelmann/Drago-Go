import assert from 'node:assert/strict';
import { test } from 'node:test';
import { harvested, hasRoom, nextBed, rained, ripeNow, soonest, stateOf, validFarm, work } from '../src/care/crops.js';
import { MAX_FOOD } from '../src/care/food.js';
import { MATERIALS } from '../src/care/materials.js';
import { MOST_TREATS } from '../src/care/treats.js';
import { BEDS, CROPS, WORKS } from '../src/data/crops.js';
import { FOODS } from '../src/data/foods.js';
import { NATURE } from '../src/data/nature.js';

const MINUTE = 60_000, NOW = 1_000_000_000, EMPTY = validFarm(null, NOW);

test('every crop gives something the child has a use for, and takes some time twice', () => {
    for (const [id, { name, gives, rests }] of Object.entries(CROPS)) {
        assert.ok(name && name.length <= 16, id);
        assert.ok(gives.berries > 0 || FOODS[gives.treat] && gives.many > 0 || MATERIALS.includes(gives.material) && gives.many > 0, id);
        assert.ok(rests.length === 2 && rests.every((rest) => rest > 0), id);
    }
    for (const { asks } of WORKS) assert.ok(asks === null || NATURE[asks], asks);
});

test('from the bare earth to the harvest: five works, twice it grows by itself', () => {
    let farm = EMPTY, now = NOW;
    assert.deepEqual(stateOf(farm.beds.a, now), { stage: 'bare', wants: 'sow', asks: 'sow', grown: 1, left: 0 });
    assert.equal(work(farm, 'a', now), farm, 'nobody said what');
    farm = work(farm, 'a', now, 'cress');
    assert.deepEqual([stateOf(farm.beds.a, now).stage, stateOf(farm.beds.a, now).wants], ['sown', 'water']);
    farm = work(farm, 'a', now);
    assert.deepEqual(stateOf(farm.beds.a, now), { stage: 'sprout', wants: null, asks: null, grown: 0, left: CROPS.cress.rests[0] * MINUTE });
    assert.equal(work(farm, 'a', now), farm, 'it grows');
    now += CROPS.cress.rests[0] * MINUTE;
    assert.deepEqual([stateOf(farm.beds.a, now - MINUTE).wants, stateOf(farm.beds.a, now).wants], [null, 'weed']);
    farm = work(farm, 'a', now);
    assert.deepEqual([stateOf(farm.beds.a, now).stage, stateOf(farm.beds.a, now).wants, stateOf(farm.beds.a, now).asks], ['leaves', 'water', null]);
    farm = work(farm, 'a', now);
    assert.equal(stateOf(farm.beds.a, now).stage, 'tall');
    now += 40 * 24 * 60 * MINUTE;
    assert.deepEqual([stateOf(farm.beds.a, now).stage, stateOf(farm.beds.a, now).wants], ['ripe', 'harvest'], 'after weeks away nothing has withered');
    farm = work(farm, 'a', now);
    assert.deepEqual(farm.beds, {});
});

test('a clock that is put back does not stop a plant for longer than it needs', () => {
    const farm = work(work(EMPTY, 'b', NOW, 'currants'), 'b', NOW), back = NOW - 1000 * MINUTE, again = validFarm(farm, back);
    assert.equal(again.beds.b.since, back);
    assert.equal(stateOf(again.beds.b, back + CROPS.currants.rests[0] * MINUTE).wants, 'weed');
});

test('a stored farm keeps only what there is', () => {
    for (const broken of [null, 7, 'x', [], { beds: 3 }, { beds: { a: { crop: 'gold', done: 1 }, b: { crop: 'cress', done: 9 }, c: { crop: 'cress', done: 0 }, z: { crop: 'cress', done: 1 } }, seen: 'x' }]) assert.deepEqual(validFarm(broken, NOW), { beds: {}, seen: [] });
    assert.deepEqual(validFarm({ beds: { a: { crop: 'cress', done: 1 } }, seen: ['Was?', 3] }, NOW), { beds: { a: { crop: 'cress', done: 1, since: NOW } }, seen: ['Was?'] });
});

test('the harvest lies in the basket; a full one takes no more', () => {
    const none = { food: 0, treats: {}, materials: null };
    assert.equal(harvested('currants', none).food, CROPS.currants.gives.berries);
    assert.deepEqual(harvested('cress', none).treats, { cress: 2 });
    assert.ok(hasRoom('cress', none) && hasRoom('cress', { food: MAX_FOOD, treats: { cress: MOST_TREATS - 1 } }));
    assert.ok(!hasRoom('cress', { food: 0, treats: { cress: MOST_TREATS } }) && !hasRoom('currants', { food: MAX_FOOD, treats: {} }));
});

test('rain waters what is thirsty and nothing else', () => {
    const farm = { beds: { a: { crop: 'cress', done: 1, since: 0 }, b: { crop: 'chili', done: 2, since: NOW }, c: { crop: 'flax', done: 3, since: 0 } }, seen: ['x'] }, wet = rained(farm, NOW);
    assert.deepEqual(wet, { beds: { a: { crop: 'cress', done: 2, since: NOW }, b: farm.beds.b, c: { crop: 'flax', done: 4, since: NOW } }, seen: ['x'] });
    assert.equal(rained(wet, NOW), wet);
    assert.equal(rained(EMPTY, NOW), EMPTY);
});

test('a ripe bed calls, unless its harvest has no room', () => {
    const at = (crop, done) => ({ beds: { a: { crop, done, since: 0 } }, seen: [] }), basket = { food: 0, treats: {} };
    assert.equal(ripeNow(EMPTY, NOW, basket), false);
    assert.equal(ripeNow(at('cress', 3), NOW, basket), false);
    assert.equal(ripeNow(at('cress', 4), NOW, basket), true);
    assert.equal(ripeNow(at('cress', 4), NOW, { food: 0, treats: { cress: 99 } }), false);
    assert.equal(ripeNow(at('flax', 4), NOW, { food: 99, treats: {} }), true);
});

test('the dragon goes from bed to bed, and knows when it is worth coming back', () => {
    assert.equal(nextBed(EMPTY, NOW), 'a');
    assert.equal(nextBed(EMPTY, NOW, 'a'), 'b');
    let farm = EMPTY;
    for (const id of BEDS) farm = work(work(farm, id, NOW, 'flowers'), id, NOW);
    assert.equal(nextBed(farm, NOW), null);
    assert.equal(soonest(farm, NOW), CROPS.flowers.rests[0] * MINUTE);
    assert.equal(nextBed(farm, NOW + soonest(farm, NOW), 'd'), 'a');
});

test('what flies into the basket is what the harvest gives', () => {
    for (const { gives, fruit } of Object.values(CROPS)) if (!gives.berries) assert.equal(fruit, `things/${gives.treat ? `food-${gives.treat}` : `material-${gives.material}`}`);
});
