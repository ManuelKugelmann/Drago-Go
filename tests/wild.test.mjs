// How old wild dragons are, and what they wear (src/care/wild.js).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { grow, growthOf } from '../src/care/growth.js';
import { wildGrowth, wildLook, wildXp } from '../src/care/wild.js';
import { AGES } from '../src/data/condition.js';
import { STYLES, WILD_ELEMENTS } from '../src/data/dragonElements.js';
import { SHAPES } from '../src/data/dragonShapes.js';
import { hornsFor, thingsFor, WINGS } from '../src/data/dragonWears.js';
import { SPECIES } from '../src/data/dragons.js';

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

test('wild dragons of a kind differ in colours and shape, the same dragon always looks the same', () => {
    const styles = {}, shapes = {}, wings = {}, things = {}, count = (many, name = 'painted') => { many[name] = (many[name] ?? 0) + 1; };
    for (const seed of seeds) { const look = wildLook(seed, 'frostling'); count(styles, look?.style); count(shapes, look?.shape); count(wings, look?.wings); count(things, look?.wears); }
    for (const [many, all, painted] of [[styles, STYLES, 0.475], [shapes, SHAPES, 0.5], [wings, WINGS, 0.7], [things, Object.fromEntries(thingsFor('frostling').map((thing) => [thing, true])), 0.8]]) {
        assert.deepEqual(Object.keys(many).sort(), ['painted', ...Object.keys(all)].sort());
        assert.ok(Math.abs(many.painted / seeds.length - painted) < 0.05);
        for (const name of Object.keys(all)) assert.ok(many[name] / seeds.length > 0.6 * (1 - painted) / Object.keys(all).length, name);
    }
    const plain = seeds.filter((seed) => wildLook(seed, 'frostling') === null).length / seeds.length;
    assert.ok(plain > 0.05 && plain < 0.1, 'about one in fourteen is as painted');
    const horned = seeds.map((seed) => wildLook(seed, 'frostling')).filter((look) => look?.horns);
    assert.ok(Math.abs(horned.length / seeds.length - 0.25) < 0.05);
    assert.ok(horned.some((look) => look.wears) && horned.every((look) => look.wears !== 'cap' && look.shape !== 'longHorned'), 'a cap would hide large horns');
    for (const seed of seeds.slice(0, 50)) assert.deepEqual(wildLook(seed, 'frostling'), wildLook(seed, 'frostling'));
    const found = seeds.map((seed) => wildLook(seed, 'frostling')?.element).filter(Boolean);
    assert.ok(Math.abs(found.length / seeds.length - 0.125) < 0.02, 'one in eight is a rare find');
    assert.deepEqual([...new Set(found)].sort(), [...WILD_ELEMENTS].sort());
    assert.ok(!WILD_ELEMENTS.includes('rainbow'), 'it belongs to a kind of its own');
    assert.ok(seeds.every((seed) => wildLook(seed, 'pilzhuetchen')?.shape !== 'longHorned'), 'its cap keeps its form');
    for (const { id } of SPECIES) assert.ok(seeds.every((seed) => { const { wears, horns } = wildLook(seed, id) ?? {}; return (!wears || thingsFor(id, { horns }).includes(wears)) && (!horns || hornsFor(id).includes(horns)); }), id);
    for (const species of ['pilzhuetchen', 'kaktuskralle']) assert.ok(SPECIES.some((one) => one.id === species), species);
});
