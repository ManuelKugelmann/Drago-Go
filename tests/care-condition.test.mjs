// How a dragon's needs become marks, a body and words.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { conditionOf, daysWith, fedOf } from '../src/care/condition.js';
import { NATURE_WORDS, NEEDS } from '../src/data/condition.js';
import { NATURES } from '../src/data/dragonMoods.js';
import { OUTLINES } from '../src/kit/outlines.js';

const DAY = 24 * 60 * 60 * 1000;

test('every need has a mark and a number from 0 to 100', () => {
    const { needs } = conditionOf({ food: 80, learning: -5, play: 140, energy: 0, growth: 0, friend: { since: 0 } }, 'shy', DAY);
    assert.deepEqual(needs, { food: 80, play: 100, energy: 0, learning: 0, explore: 100 });
    for (const { mark } of NEEDS) assert.ok(OUTLINES[mark], mark);
});

test('the body: rounder the more it has eaten, never at the ends', () => {
    let last = 0;
    for (let food = 0; food <= 100; food += 5) { const fed = fedOf(food); assert.ok(fed >= last && fed > 0.2 && fed < 0.9); last = fed; }
    assert.ok(Math.abs(fedOf(62.5) - 0.65) < 0.03, 'about two thirds full it looks as painted');
});

test('days with the child: the first day is day one, also with a wrong clock', () => {
    assert.deepEqual([daysWith(0, 5), daysWith(0, DAY), daysWith(9 * DAY, 0), daysWith(undefined, DAY)], [1, 2, 1, 1]);
    const HOUR = DAY / 24, winter = -60; // four in the afternoon to the next morning at seven, then an evening shortly before midnight and shortly after, by the clock in Bavaria
    assert.deepEqual([daysWith(15 * HOUR, 30 * HOUR, winter), daysWith(15 * HOUR, 22 * HOUR, winter), daysWith(22.5 * HOUR, 23.5 * HOUR, winter)], [2, 1, 2]);
});

test('age and nature have a word at every size and for every nature', () => {
    for (const nature of NATURES) assert.ok(NATURE_WORDS[nature], nature);
    const words = [0, 0.5, 1, 2].map((growth) => conditionOf({ food: 80, learning: 20, growth, friend: { since: 0 } }, 'shy', DAY));
    assert.equal(new Set(words.map((one) => one.age)).size, 4);
    assert.equal(words[0].nature, 'schüchtern');
});

test('a worn-out dragon is not called merry: its sign says how it is', () => {
    const like = (mood) => conditionOf({ mood, food: 0, learning: 20, growth: 0, friend: { since: 0 } }, 'happy', DAY).nature;
    assert.deepEqual(['happy', 'hungry', 'sick'].map(like), ['fröhlich', 'fröhlich', 'schlapp']);
});
