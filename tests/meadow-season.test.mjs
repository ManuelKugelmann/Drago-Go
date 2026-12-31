// The meadow of the first questions goes with the season outside: storage/meadow-season.js.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { ALIKE } from '../src/data/alike.js';
import { FAR, GRASS, MOVING, PLANTS } from '../src/data/schoolway.js';
import { seasonMix } from '../src/map/three/seasons.js';
import { dressFor, inItsTime, inTheAir, pastBloom, snowLies } from '../src/storage/meadow-season.js';

const only = (season) => seasonMix({ from: season, to: season, share: 0 }), [spring, summer, autumn, winter] = ['spring', 'summer', 'autumn', 'winter'].map(only);
const names = (season) => inItsTime(PLANTS, season).map(({ art }) => art), pictures = { far: FAR.paintings.map(({ art }) => art), part: FAR.part, ground: GRASS.ground };

test('trees blossom in spring only, bear apples in summer and autumn, and nothing flowers after that', () => {
    assert.ok(names(spring).includes('sprites/tree-blossom') && !names(spring).includes('sprites/tree-apple'));
    for (const season of [summer, autumn]) assert.ok(names(season).includes('sprites/tree-apple') && !names(season).includes('sprites/tree-blossom'));
    assert.ok(!names(winter).some((art) => /apple|blossom/.test(art)));
    for (const season of [autumn, winter]) assert.ok(pastBloom(season) && !names(season).includes('encounter/flowers'));
    for (const season of [spring, summer]) assert.ok(!pastBloom(season) && names(season).includes('encounter/flowers'));
});

test('whatever stands there has a picture, in every season and in every look', () => {
    for (const season of [spring, summer, autumn, winter]) for (const art of names(season)) for (const [look] of ALIKE.get(art) ?? [[art]]) assert.ok(existsSync(new URL(`../public/art/${look}.webp`, import.meta.url)), look);
});

test('snow lies as long as the hill of the start screen is more in winter than not, and no leaf and no pollen flies over it', () => {
    assert.ok(snowLies(winter) && !snowLies(autumn));
    assert.ok(snowLies(seasonMix({ from: 'winter', to: 'spring', share: 0.4 })) && !snowLies(seasonMix({ from: 'winter', to: 'spring', share: 0.6 })));
    assert.deepEqual(inTheAir(MOVING, winter), []);
    assert.equal(inTheAir(MOVING, summer), MOVING);
    assert.equal(inTheAir(MOVING, autumn).length, MOVING.length);
});

test('in summer every picture stays as it was painted', () => {
    assert.equal(dressFor(summer, pictures), null);
    assert.equal(typeof dressFor(autumn, pictures), 'function');
});
