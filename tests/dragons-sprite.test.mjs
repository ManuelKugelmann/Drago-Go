import test from 'node:test';
import assert from 'node:assert/strict';
import { dragonSvg } from '../src/dragons/sprite.js';
import { SPECIES } from '../src/data/dragons.js';

const dragonOf = (species, seed) => ({ seed, species: species.id, category: species.category, subject: species.subject });

function assertValidSvg(svg, size) {
  assert.ok(svg.startsWith(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="${size}" height="${size}">`));
  assert.ok(svg.endsWith('</svg>'));
  assert.doesNotMatch(svg, /NaN|undefined|null|Infinity/);
  assert.doesNotMatch(svg, /href|url\(|<image|<script|<style/, 'no outside resources');
  assert.doesNotMatch(svg, /<rect/, 'no background');
  assert.ok(svg.length < 5000, `markup too heavy: ${svg.length}`);
  const opened = svg.match(/<(svg|g)[ >]/g).length;
  const closed = svg.match(/<\/(svg|g)>/g).length;
  assert.equal(opened, closed);
}

test('every species draws as a valid, self-contained SVG for many seeds', () => {
  for (const species of SPECIES) {
    for (const seed of [0, 1, 2891336453, 0xffffffff]) assertValidSvg(dragonSvg(dragonOf(species, seed), 64), 64);
  }
});

test('the same dragon always looks the same', () => {
  const dragon = dragonOf(SPECIES[0], 2891336453);
  assert.equal(dragonSvg(dragon, 96), dragonSvg({ ...dragon }, 96));
});

test('every individual of a species looks different', () => {
  const looks = new Set();
  for (let seed = 1; seed <= 200; seed++) looks.add(dragonSvg(dragonOf(SPECIES[0], seed), 64));
  assert.equal(looks.size, 200);
});

test('species differ from each other at the same seed', () => {
  const looks = new Set(SPECIES.map((species) => dragonSvg(dragonOf(species, 7), 64)));
  assert.equal(looks.size, SPECIES.length);
});

test('an unknown category or species still draws', () => {
  assertValidSvg(dragonSvg({ seed: 5, species: 'neuling', category: 'moon' }, 48), 48);
  assertValidSvg(dragonSvg({ seed: 5 }, 48), 48);
});

test('the look does not use Math.random', (t) => {
  t.mock.method(Math, 'random', () => {
    throw new Error('Math.random must not be used');
  });
  dragonSvg(dragonOf(SPECIES[3], 11), 64);
});
