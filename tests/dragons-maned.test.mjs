// The four kinds with a mane as wild dragons (src/dragons/kinds.js, src/care/wild.js): each is born in one of the four looks of its family (src/data/dragonManes.js) and keeps that whole.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { wildLook } from '../src/care/wild.js';
import { auraOf } from '../src/data/dragonAuras.js';
import { MANE_COLOURS, MANED_KINDS } from '../src/data/dragonManes.js';
import { coatOf } from '../src/data/dragonMarks.js';
import { reflectionsOf } from '../src/data/dragonReflections.js';
import { SPECIES, SUBJECTS } from '../src/data/dragons.js';
import { asPainted, looksOf } from '../src/dragons/kinds.js';
import { DRAWN, isLikeItsKind, stillsOf } from '../src/dragons/painted/stand-in.js';
import { lookOf } from '../src/games/race/back.js';
import { packedSize } from '../src/packed-size.js';

const MANED = SPECIES.filter(({ maned }) => maned), seeds = Array.from({ length: 1200 }, (_, i) => (i * 2654435761 + 5) >>> 0);
const born = (id, seed) => ({ species: id, look: wildLook(seed, id) });

test('one kind for each family, each in another subject and another land', () => {
    assert.deepEqual(MANED.map(({ maned }) => maned).sort(), Object.keys(MANED_KINDS).sort());
    assert.deepEqual(MANED.map(({ subject }) => subject).sort(), Object.keys(SUBJECTS).sort());
    assert.equal(new Set(MANED.map(({ category }) => category)).size, 4);
    assert.equal(looksOf('frostling'), null);
    assert.equal(looksOf('skystorm'), null);
});

test('all sixteen are born, each as often, and the same dragon always looks the same', () => {
    for (const { id, maned } of MANED) {
        const many = Object.fromEntries(MANED_KINDS[maned].map(({ species }) => [species, 0]));
        for (const seed of seeds) many[wildLook(seed, id).painted] += 1;
        for (const [name, found] of Object.entries(many)) assert.ok(Math.abs(found / seeds.length - 0.25) < 0.04, `${id} ${name}: ${found}`);
        assert.deepEqual(wildLook(seeds[3], id), wildLook(seeds[3], id));
    }
});

test('what the owner has chosen stays whole: each has all of the look of its family, and nothing that breaks its colours or grows through its mane', () => {
    const MORE = ['wings', 'wingShape', 'wingClaws', 'eyeCut', 'pupilSize', 'irisSize', 'tongue', 'marks'];
    for (const { id, maned, category } of MANED) for (const seed of seeds) {
        const own = born(id, seed), { species, category: land, look } = asPainted(own), family = MANED_KINDS[maned].find((one) => one.species === own.look.painted);
        assert.equal(species, family.species);
        assert.equal(land, category);
        const { painted, ...rest } = look;
        assert.equal(painted, undefined, 'whoever draws it need not know of it');
        for (const [key, value] of Object.entries(family.look)) assert.equal(rest[key], value, `${id} ${key}`);
        for (const key of Object.keys(rest)) assert.ok(Object.hasOwn(family.look, key) || MORE.includes(key), `${id} ${key}`);
        assert.ok(!look.marks || (coatOf(look) && !MANE_COLOURS[look.element].patches), `${id}: ${look.marks} would not be seen under the patches of a giraffe`);
        assert.ok(!look.wingClaws || !['butterfly', 'dragonfly', 'stubs'].includes(look.wingType), `${id}: claws on ${look.wingType}`);
    }
});

test('one that is only spoken of has the first look of its family', () => {
    for (const { id, maned } of MANED) for (const look of [undefined, null, {}, { painted: 'frostling' }]) assert.deepEqual(asPainted({ species: id, look }), { species: MANED_KINDS[maned][0].species, category: SPECIES.find((one) => one.id === id).category, look: MANED_KINDS[maned][0].look });
});

test('it has about it and in its eyes what its own land gives, even on the body of a kind from the mountains', () => {
    for (const { id, maned, category } of MANED) for (const { species } of MANED_KINDS[maned]) {
        const dragon = asPainted({ species: id, look: { painted: species } }), like = { species: SPECIES.find((one) => one.category === category).id };
        assert.equal(auraOf(dragon), auraOf(like), `${id} ${species}`);
        assert.equal(reflectionsOf(dragon), reflectionsOf(like), `${id} ${species}`);
    }
});

test('from behind it is in the colours of its look, with its mane', () => {
    for (const { id, maned } of MANED) for (const { species, look } of MANED_KINDS[maned]) {
        const back = lookOf({ species: id, look: { painted: species } });
        assert.equal(back.body, MANE_COLOURS[look.element].body);
        assert.ok(back.hat[0] === 'mane' && /^#[0-9a-f]{6}$/.test(back.hat[1]), JSON.stringify(back.hat));
    }
});

test('a still picture of each look stands in for it until its form is there, never one of another dragon', () => {
    const names = new Set();
    for (const { id, maned } of MANED) for (const { species } of MANED_KINDS[maned]) {
        const dragon = asPainted({ species: id, look: { painted: species } }), { name, ways } = stillsOf(dragon);
        names.add(name);
        assert.deepEqual(ways, ['standing', 'lying'], 'asleep it lies, with its eyes closed');
        for (const way of ways) {
            const bytes = new Uint8Array(readFileSync(new URL(`../public/art/dragons/${way}/${name}.webp`, import.meta.url))), [wide, high] = packedSize(bytes);
            assert.ok(Math.abs(wide / high - DRAWN.wide / DRAWN.high) < 0.01 && bytes.length < 24_000, `${name}: ${wide} x ${high}, ${bytes.length}`);
        }
        assert.ok(isLikeItsKind(dragon, DRAWN.growth) && !isLikeItsKind(asPainted({ species: id, look: { painted: species, marks: 'tiger' } }), DRAWN.growth) && !isLikeItsKind(dragon, 1), 'at once only if it shows the dragon itself');
    }
    assert.equal(names.size, 16);
    assert.deepEqual(stillsOf({ species: 'frostling', look: { element: 'fire' } }), { name: 'frostling', ways: ['standing', 'sitting', 'lying'] });
});
