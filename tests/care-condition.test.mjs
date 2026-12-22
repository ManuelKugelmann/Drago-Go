// How a dragon's needs become marks, a body and words.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { MARKS, conditionOf, daysWith, fedOf, marksOf } from '../src/care/condition.js';
import { NATURE_WORDS } from '../src/data/condition.js';
import { NATURES } from '../src/data/dragonMoods.js';

const DAY = 24 * 60 * 60 * 1000;

test('marks: full, one left until quite empty, none when empty', () => {
    assert.deepEqual([100, 76, 75, 51, 50, 1, 0].map(marksOf), [MARKS, 4, 3, 3, 2, 1, 0]);
    assert.deepEqual([-5, 140].map(marksOf), [0, MARKS]);
});

test('the body: rounder the more it has eaten, never at the ends', () => {
    let last = 0;
    for (let food = 0; food <= 100; food += 5) { const fed = fedOf(food); assert.ok(fed >= last && fed > 0.2 && fed < 0.9); last = fed; }
    assert.ok(Math.abs(fedOf(62.5) - 0.65) < 0.03, 'about two thirds full it looks as painted');
});

test('days with the child: the first day is day one, also with a wrong clock', () => {
    assert.deepEqual([daysWith(0, 5), daysWith(0, DAY), daysWith(9 * DAY, 0), daysWith(undefined, DAY)], [1, 2, 1, 1]);
});

test('age and nature have a word at every size and for every nature', () => {
    for (const nature of NATURES) assert.ok(NATURE_WORDS[nature], nature);
    const words = [0, 0.5, 1].map((growth) => conditionOf({ food: 80, learning: 20, growth, friend: { since: 0 } }, 'shy', DAY));
    assert.equal(new Set(words.map((one) => one.age)).size, 3);
    assert.deepEqual([words[0].berries, words[0].slates, words[0].nature], [4, 1, 'schüchtern']);
});
