import assert from 'node:assert/strict';
import { test } from 'node:test';
import { answered, eggOf, hatched, inside, isDue, kindFor, lay, warmed, warmthOf, withEggTooth } from '../src/care/egg.js';
import { CATEGORIES, SPECIES } from '../src/data/dragons.js';
import { EGG } from '../src/data/egg.js';

const DAY = 864e5, NOW = 1000 * DAY, times = (many, change, from) => Array.from({ length: many }).reduce(change, from);

test('an egg is found after so many right answers, the first one sooner, and never two at once', () => {
    const first = times(EGG.first, answered, null);
    assert.ok(!isDue(times(EGG.first - 1, answered, null), 9) && isDue(first, EGG.friends) && !isDue(first, EGG.friends - 1));
    const lying = lay(first, 7, [], NOW);
    assert.equal(eggOf(times(500, answered, lying)).since, 0);
    assert.ok(!isDue(times(500, answered, lying), 9));
    const next = hatched(lying);
    assert.ok(!isDue(times(EGG.every - 1, answered, next), 9) && isDue(times(EGG.every, answered, next), 9));
});

test('embers warm it in steps, the void takes some back, but never a step that is reached', () => {
    const per = EGG.embers / EGG.steps;
    assert.equal(per % 1, 0);
    let egg = warmed(lay(null, 7, [], NOW), per + 2, NOW);
    assert.deepEqual(warmthOf(egg, NOW), { embers: per + 2, step: 1, glow: (per + 2) / EGG.embers, missing: EGG.embers - per - 2, lost: 0 });
    assert.equal(warmthOf(egg, NOW + DAY).embers, per + 2 - EGG.drain);
    assert.equal(warmthOf(egg, NOW + 400 * DAY).embers, per);
    egg = warmed(egg, 1, NOW + 400 * DAY);
    assert.equal(warmthOf(egg, NOW + 400 * DAY).embers, per + 1);
    egg = warmed(egg, 99, NOW + 400 * DAY);
    assert.equal(warmthOf(egg, NOW + 400 * DAY).missing, 0);
    assert.equal(warmthOf(egg, NOW + 900 * DAY).step, EGG.steps, 'an egg that is about to hatch waits for the child');
    assert.equal(warmthOf(egg, NOW).embers, EGG.embers, 'a clock that was set back takes nothing');
});

test('a dragon the child does not have yet comes out, always the same one of an egg', () => {
    const plain = SPECIES.filter(({ category }) => !CATEGORIES[category].apart).map(({ id }) => id), own = plain.slice(0, 5), kinds = new Set();
    for (let seed = 1; seed < 200; seed++) {
        const { nest } = lay(null, seed, own, NOW), dragon = inside(nest);
        kinds.add(dragon.species);
        assert.ok(!own.includes(dragon.species) && plain.includes(dragon.species));
        assert.deepEqual(dragon, inside(eggOf({ nest }).nest));
    }
    assert.ok(kinds.size > plain.length / 2);
    assert.ok(plain.includes(kindFor(3, plain)), 'whoever has all of them gets one more');
});

test('what is broken in the store does no harm', () => {
    for (const broken of [null, undefined, 5, {}, { nest: {} }, { nest: { seed: 'x', species: 'glutnase' } }, { nest: { seed: 4, species: 'nobody' } }, { since: -4, hatched: 1.5 }]) assert.deepEqual(eggOf(broken), { nest: null, since: 0, hatched: 0 });
    assert.equal(eggOf({ nest: { seed: 4, species: 'glutnase', embers: 99 } }).nest.embers, EGG.embers);
    assert.equal(warmthOf(null, NOW), null);
});

test('who has hatched keeps the egg tooth for a few days, those from the map never have one', () => {
    const baby = { id: '1', species: 'glutnase', look: { shape: 'x' }, since: NOW, hatched: true }, { hatched: _, ...wild } = baby;
    assert.deepEqual(withEggTooth(baby, NOW + 864e5).look, { shape: 'x', eggTooth: true });
    assert.equal(withEggTooth(baby, NOW + EGG.tooth * 864e5), baby);
    assert.equal(withEggTooth(wild, NOW), wild);
});
