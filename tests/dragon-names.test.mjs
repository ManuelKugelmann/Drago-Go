// What a single dragon is called (src/care/naming.js, src/data/dragonNames.js): one word that is true of it and one half of the name of its kind, never more than these two parts.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { joins, nameOf, wideOf } from '../src/care/naming.js';
import { wildLook } from '../src/care/wild.js';
import { COATS } from '../src/data/dragonElements.js';
import { COLOURED, GROWN_WORDS, KIND_WORDS, LAND_WORDS, NOT_SAID, SEEN_WORDS, TRAIT_WORDS } from '../src/data/dragonNames.js';
import { coatOf } from '../src/data/dragonMarks.js';
import { SPECIES } from '../src/data/dragons.js';
import { asPainted } from '../src/dragons/kinds.js';

const seeds = Array.from({ length: 1500 }, (_, i) => (i * 2654435761 + 17) >>> 0), born = (kind) => seeds.map((seed) => { const look = wildLook(seed, kind); return { seed, look, name: nameOf(kind, seed, look), seen: asPainted({ species: kind, look }).look }; }); // seen: how it looks once it is put together
const all = SPECIES.map((kind) => ({ ...kind, ...KIND_WORDS[kind.id], dragons: born(kind.id) }));
/** All words of these tables for what is seen on it. */
const toldBy = (tables, look) => tables.flatMap((table) => Object.entries(table).flatMap(([trait, words]) => words[look?.[trait]] ?? []));

test('the same dragon always has the same name, and dragons of a kind have many', () => {
    for (const { id, name, dragons } of all) {
        for (const { seed, look, name: own } of dragons.slice(0, 40)) assert.equal(nameOf(id, seed, look), own);
        assert.ok(new Set(dragons.map((one) => one.name)).size >= 80, `${name}: ${new Set(dragons.map((one) => one.name)).size}`);
        const plain = dragons.filter((one) => one.name === name).length / dragons.length;
        assert.ok(plain > 0.02 && plain < 0.12, `${name} alone: ${plain}`);
    }
    assert.ok(new Set(all.flatMap(({ dragons }) => dragons.map(({ name }) => name))).size > 1800);
});

test('a tiger has stripes: a word for a coat is only said of one that wears it all over', () => {
    const words = ['Tiger', 'Streifen', 'Luchs', 'Flecken', 'Tupfen', 'Tüpfel'];
    for (const { last, own, dragons } of all) for (const { name, seen } of dragons) for (const word of words) if (name === word + last && !own.includes(word)) assert.ok(TRAIT_WORDS.marks[coatOf(seen)]?.includes(word), name);
    assert.ok(Object.keys(TRAIT_WORDS.marks).every((marks) => coatOf({ marks })) && all.some(({ dragons }) => dragons.some(({ name }) => name === 'Tigerflitz')));
});

test('two parts: a word that is true of the dragon and half of its kind, or half of its kind or its land and what is seen on it', () => {
    for (const { name: kind, category, first, last, own, dragons } of all) for (const { seen: look, name } of dragons) {
        assert.match(name, /^[A-ZÄÖÜ][a-zäöüß]+$/);
        if (name === kind) continue;
        const before = [...own, ...toldBy([TRAIT_WORDS, GROWN_WORDS], look)].some((word) => word + last === name), behind = [first, ...LAND_WORDS[category]].some((word) => toldBy([SEEN_WORDS], look).some((part) => word + part === name));
        assert.ok(before || behind, `${name} of ${kind}: nothing on it says so`);
        const word = name.slice(0, name.length - last.length), told = toldBy([TRAIT_WORDS, GROWN_WORDS], look);
        if (!behind && ((look?.element && category !== 'sky') || COATS.includes(look?.style)) && COLOURED.includes(word)) assert.ok(told.includes(word), `${name} has the colours of ${look.element ?? look.style}`);
        if (!behind && look?.capTint && GROWN_WORDS.mushroom[look.mushroom]?.includes(word) && !own.includes(word)) assert.ok(!COLOURED.includes(word), `${name} wears a cap in ${look.capTint}`);
    }
});

test('no name is wider than the widest of the kinds, so each goes on every sign, and none is that of another kind or teases', () => {
    const kinds = SPECIES.map(({ name }) => name), widest = Math.max(...kinds.map(wideOf));
    for (const { name: kind, dragons } of all) for (const { name } of dragons) {
        assert.ok(wideOf(name) <= widest, name);
        assert.ok(name === kind || !kinds.includes(name), name);
        assert.ok(!NOT_SAID.includes(name) && !/(.)\1\1/i.test(name), name);
    }
});

test('nothing is said twice', () => {
    for (const [first, last] of [['Schuppen', 'schuppe'], ['Moos', 'moos'], ['Frost', 'frostling'], ['Fluss', 'segel'], ['Holz', 'kopf'], ['Echo', 'horn']]) assert.equal(joins(first, last), false, first + last);
    assert.equal(joins('Blau', 'frostling'), true);
});

test('the names the owner gave as examples are there', () => {
    const names = new Set(all.find(({ id }) => id === 'frostling').dragons.map(({ name }) => name));
    for (const name of ['Blaufrostling', 'Schneefrostling', 'Eisfrostling', 'Kristallfrostling', 'Reiffrostling', 'Hagelfrostling']) assert.ok(names.has(name), name);
});

test('every kind has words of its own that join its second half', () => {
    assert.deepEqual(Object.keys(KIND_WORDS).sort(), SPECIES.map(({ id }) => id).sort());
    for (const { name, last, own } of all) for (const word of own) assert.ok(joins(word, last), `${name}: ${word + last}`);
    assert.deepEqual(Object.keys(LAND_WORDS).sort(), [...new Set(SPECIES.map(({ category }) => category))].sort());
});
