// What dragons like best: found at bushes, kept beside the berries.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { existsSync } from 'node:fs';
import { MOST_TREATS, addTreat, besideBasket, favouriteOf, foundAt, treatsOf, useTreat } from '../src/care/treats.js';
import { CATEGORIES } from '../src/data/dragons.js';
import { AT_HOME, FOODS } from '../src/data/foods.js';

const rolls = (...all) => { let i = 0; return () => all[i++ % all.length]; };

test('every category of dragons has one thing it likes best, with a picture', () => {
    for (const category of Object.keys(CATEGORIES)) assert.ok(FOODS[favouriteOf(category)], category);
    assert.equal(favouriteOf('nobody'), null);
    for (const id of Object.keys(FOODS)) assert.ok(existsSync(`public/art/things/food-${id}.webp`), id);
});

test('added and used, never below none and never more than fits, whatever was stored', () => {
    assert.deepEqual(addTreat(null, 'nut'), { nut: 1 });
    assert.deepEqual(addTreat({ nut: MOST_TREATS }, 'nut'), { nut: MOST_TREATS });
    assert.deepEqual(useTreat({ nut: 1, fig: 2 }, 'nut'), { fig: 2 });
    assert.deepEqual(useTreat({}, 'nut'), {});
    assert.deepEqual(treatsOf({ nut: -3, fig: 'x', chili: 2.5, cake: 4, salt: 99 }), { salt: MOST_TREATS });
    assert.deepEqual(addTreat({ fig: 1 }, 'cake'), { fig: 1 });
});

test('a bush often has something, mostly for the dragons the child has', () => {
    assert.equal(foundAt(rolls(0.99), ['fire']), null);
    assert.equal(foundAt(rolls(0, 0, 0.5), ['fire', 'fire']), 'chili');
    assert.ok(FOODS[foundAt(rolls(0, 0.99, 0.999), ['fire'])]);
    assert.ok(FOODS[foundAt(rolls(0, 0, 0), [])]);
    for (let i = 0; i < 1; i += 0.01) assert.ok(!AT_HOME.includes(foundAt(rolls(0, 0.99, i), [])), 'vegetables grow in no bush');
});

test('beside the basket lies what there is most of, always in the same order', () => {
    assert.deepEqual(besideBasket({ comb: 5, nut: 1, fig: 3, salt: 4 }, 3), ['fig', 'salt', 'comb']);
    assert.deepEqual(besideBasket({}, 3), []);
    assert.deepEqual(besideBasket({ carrot: 9, bread: 2, nut: 1 }, 3), ['nut'], 'what grows for the kitchen stays at home');
});
