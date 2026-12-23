// How old wild dragons are (src/care/wild.js).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { grow, growthOf } from '../src/care/growth.js';
import { wildGrowth, wildXp } from '../src/care/wild.js';
import { AGES } from '../src/data/condition.js';

const seeds = Array.from({ length: 4000 }, (_, i) => (i * 2654435761) >>> 0), ageOf = (growth) => AGES.find((one) => growth < one.below).name;

test('wild dragons come in all ages, half of them children, and the same dragon is always as old', () => {
    const many = {};
    for (const seed of seeds) many[ageOf(wildGrowth(seed))] = (many[ageOf(wildGrowth(seed))] ?? 0) + 1;
    const [child, young, grown] = AGES.map(({ name }) => many[name] / seeds.length);
    assert.ok(child > 0.45 && child < 0.55 && young > 0.27 && young < 0.37 && grown > 0.13 && grown < 0.23, `${child} ${young} ${grown}`);
    for (const seed of seeds.slice(0, 50)) assert.equal(wildXp(seed), wildXp(seed));
});

test('a wild dragon keeps its age when it joins, and can still grow', () => {
    for (const seed of seeds.slice(0, 300)) {
        const book = grow({}, 'friend', wildXp(seed)), { growth, level, tasksLeft } = growthOf(book.friend);
        assert.equal(growth, wildGrowth(seed));
        assert.ok(level < 10 && tasksLeft > 0);
    }
});
