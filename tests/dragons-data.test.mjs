import test from 'node:test';
import assert from 'node:assert/strict';
import { SUBJECTS, CATEGORIES, SPECIES, pickSpecies } from '../src/data/dragons.js';

test('subjects are the four from the brief, each with a name', () => {
  assert.deepEqual(Object.keys(SUBJECTS).sort(), ['english', 'german', 'italian', 'math']);
  for (const subject of Object.values(SUBJECTS)) assert.ok(subject.name);
});

test('every category has a name and a hex colour; ice and desert exist', () => {
  assert.ok(CATEGORIES.ice && CATEGORIES.desert);
  for (const [id, category] of Object.entries(CATEGORIES)) {
    assert.match(id, /^[a-z]+$/);
    assert.ok(category.name);
    assert.match(category.color, /^#[0-9a-f]{6}$/);
  }
});

test('every species has a unique id and name and points at a known category and subject', () => {
  for (const species of SPECIES) {
    assert.match(species.id, /^[a-z]+$/, species.id);
    assert.ok(species.name, species.id);
    assert.ok(CATEGORIES[species.category], `${species.id}: unknown category ${species.category}`);
    assert.ok(SUBJECTS[species.subject], `${species.id}: unknown subject ${species.subject}`);
  }
  assert.equal(new Set(SPECIES.map((species) => species.id)).size, SPECIES.length);
  assert.equal(new Set(SPECIES.map((species) => species.name)).size, SPECIES.length);
});

test('every category offers every subject', () => {
  for (const category of Object.keys(CATEGORIES)) {
    const subjects = new Set(SPECIES.filter((species) => species.category === category).map((species) => species.subject));
    assert.deepEqual([...subjects].sort(), Object.keys(SUBJECTS).sort(), category);
  }
});

test('pickSpecies stays inside the category and reaches each of its species', () => {
  for (const category of Object.keys(CATEGORIES)) {
    const found = new Set();
    for (let i = 0; i <= 1000; i++) {
      const species = pickSpecies(i / 1000, category);
      assert.equal(species.category, category);
      found.add(species.id);
    }
    assert.equal(found.size, SPECIES.filter((species) => species.category === category).length);
  }
});

test('pickSpecies without a known category can return every species but those with rules of their own', () => {
  for (const category of [undefined, null, 'moon']) {
    const found = new Set();
    for (let i = 0; i <= 1000; i++) found.add(pickSpecies(i / 1000, category).id);
    assert.equal(found.size, SPECIES.filter((species) => !CATEGORIES[species.category].apart).length);
    assert.ok(!found.has('skymoon'));
  }
});

test('pickSpecies takes a kind that is seen least around there', () => {
  const ice = SPECIES.filter(({ category }) => category === 'ice').map(({ id }) => id);
  for (let i = 0; i <= 20; i++) {
    assert.equal(pickSpecies(i / 20, 'ice', ice.slice(1)).id, ice[0]);
    assert.notEqual(pickSpecies(i / 20, 'ice', [...ice, ice[2]]).id, ice[2]);
    assert.equal(pickSpecies(i / 20, 'ice', ice), pickSpecies(i / 20, 'ice'));
  }
  const met = [];
  for (let i = 0; i < 12; i++) met.push(pickSpecies(0.5, undefined, met).id);
  assert.equal(new Set(met).size, 12);
});

test('pickSpecies is stable and survives odd rolls', () => {
  assert.equal(pickSpecies(0.4127, 'ice'), pickSpecies(0.4127, 'ice'));
  for (const roll of [0, 1, -1, 2, NaN, undefined]) assert.ok(SPECIES.includes(pickSpecies(roll)));
});
