// What a single dragon is called (src/care/naming.js, src/data/dragonNames.js): a word that is true of it and the name of its kind.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { joins, nameOf, wideOf } from '../src/care/naming.js';
import { wildLook } from '../src/care/wild.js';
import { COLOURED, GROWN_WORDS, KIND_WORDS, NAMING, TRAIT_WORDS } from '../src/data/dragonNames.js';
import { SPECIES } from '../src/data/dragons.js';

const ON = { ...NAMING, shown: true };
const seeds = Array.from({ length: 1500 }, (_, i) => (i * 2654435761 + 17) >>> 0), born = (kind) => seeds.map((seed) => { const look = wildLook(seed, kind); return { seed, look, name: nameOf(kind, seed, look, ON) }; });
const wordOf = (name, kind) => name.slice(0, name.length - kind.length), all = SPECIES.map((kind) => ({ ...kind, dragons: born(kind.id) }));

test('the same dragon always has the same name, and dragons of a kind have many', () => {
    for (const { id, name, dragons } of all) {
        for (const { seed, look, name: own } of dragons.slice(0, 40)) assert.equal(nameOf(id, seed, look, ON), own);
        assert.ok(new Set(dragons.map((one) => one.name)).size >= 6, `${name}: ${new Set(dragons.map((one) => one.name)).size}`);
        const plain = dragons.filter((one) => one.name === name).length / dragons.length;
        assert.ok(plain > 0.03 && plain < 0.15, `${name} alone: ${plain}`);
    }
});

test('switched off, every dragon is called like its kind', () => {
    for (const { id, name, dragons } of all) for (const { seed, look } of dragons.slice(0, 40)) assert.equal(nameOf(id, seed, look, { ...NAMING, shown: false }), name);
});

test('one word, one capital letter, the name of the kind at the end, and never too long for a sign', () => {
    for (const { name: kind, dragons } of all) for (const { name } of dragons) {
        assert.match(name, /^[A-ZÄÖÜ][a-zäöüß]+$/);
        assert.ok(name === kind || name.endsWith(kind.toLowerCase()), name);
        assert.ok(wideOf(name) <= NAMING.widest, name);
        assert.ok(name.length <= NAMING.letters || name.length <= kind.length + NAMING.short, name);
    }
});

test('nothing is said twice', () => {
    for (const [word, name] of [['Schnee', 'Schneeflitz'], ['Funken', 'Funkenfloh'], ['Kohlen', 'Kohlebauch'], ['Sonnen', 'Sonnenschuppe'], ['Mond', 'Mondhörnchen'], ['Moos', 'Moosrücken']]) assert.equal(joins(word, name), false, word + name);
    assert.equal(joins('Blau', 'Frostling'), true);
});

test('the names the owner gave as examples are there', () => {
    const names = new Set(all.find(({ id }) => id === 'frostling').dragons.map(({ name }) => name));
    for (const name of ['Blaufrostling', 'Schneefrostling', 'Eisfrostling', 'Kristallfrostling', 'Reiffrostling', 'Hagelfrostling']) assert.ok(names.has(name), name);
});

test('the word is true of the dragon one sees', () => {
    for (const { id, name: kind, dragons } of all) for (const { look, name } of dragons) {
        const word = wordOf(name, kind), own = [...KIND_WORDS[id]], told = [TRAIT_WORDS, GROWN_WORDS].flatMap((table) => Object.entries(table).flatMap(([trait, words]) => words[look?.[trait]] ?? []));
        if (!word) continue;
        assert.ok(told.includes(word) || own.includes(word), `${name}: nothing on it says so`);
        if (look?.capTint && !TRAIT_WORDS.element[look.element]?.includes(word)) assert.ok(!COLOURED.includes(word), `${name} wears a cap in ${look.capTint}`);
        if (look?.element && COLOURED.includes(word)) assert.ok(told.includes(word), `${name} has the colours of ${look.element}`);
    }
});

test('every kind has words of its own that join its name', () => {
    assert.deepEqual(Object.keys(KIND_WORDS).sort(), SPECIES.map(({ id }) => id).sort());
    for (const { id, name } of SPECIES) for (const word of KIND_WORDS[id]) assert.ok(joins(word, name), word + name);
});
