import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { registerHooks } from 'node:module';

registerHooks({ load: (url, context, next) => (url.endsWith('.css') ? { format: 'module', source: '', shortCircuit: true } : next(url, context)) });
const { paintingFor, snowedOf } = await import('../src/games/place.js');
const { GAMES } = await import('../src/games/games.js');
const { PLACES } = await import('../src/data/meetings.js');

test('a wide window shows the wide painting of a place, an upright one the upright painting', () => {
    assert.deepEqual(paintingFor('encounter-town', 844, 390), { art: 'deep/town-wide-behind', near: null, moves: 'encounter-town-wide' });
    assert.deepEqual(paintingFor('encounter-town', 390, 780), { art: 'encounter-town', near: null, moves: 'encounter-town' });
    assert.equal(paintingFor('encounter-town', 700, 700).art, 'encounter-town');
});

test('a painting of a game of its own may have a wide one, too', () => {
    assert.equal(paintingFor('game-clock', 844, 390).art, 'game-clock-wide');
    assert.equal(paintingFor('game-market', 844, 390).art, 'game-market-wide');
    assert.equal(paintingFor('game-market', 390, 844).art, 'game-market');
    assert.equal(paintingFor('game-clock', 390, 780).art, 'game-clock');
    assert.equal(paintingFor('encounter-sky', 844, 390).art, 'encounter-sky-wide'); // no meeting place with depths of its own
});

test('a game that paints its own place names the upright painting; a wide window gets the wide one of the same place', () => {
    for (const [upright, across] of [['deep/mountain-behind', 'deep/mountain-wide-behind'], ['deep/field-behind', 'deep/field-wide-behind'], ['sort/meadow', 'sort/meadow-wide']]) {
        assert.equal(paintingFor(upright, 390, 780).art, upright);
        assert.equal(paintingFor(upright, 844, 390).art, across);
        for (const art of [upright, across]) assert.ok(existsSync(new URL(`../public/art/${art}.webp`, import.meta.url)), art);
    }
});

test('where a wide painting has a nearer layer, it hangs there, too', () => {
    for (const [place, { wide }] of Object.entries(PLACES)) if (wide) {
        const layer = `deep/${place}-wide-near`;
        assert.equal(paintingFor(`encounter-${place}`, 844, 390).near, existsSync(new URL(`../public/art/${layer}.webp`, import.meta.url)) ? layer : null, place);
    }
});

test('snow lies on the town and the meadow behind a game, in layers whose form is known', () => {
    for (const art of ['encounter-town', 'encounter-meadow']) for (const [width, height] of [[390, 780], [844, 390]]) {
        const snowed = snowedOf(paintingFor(art, width, height));
        for (const layer of [snowed.art, snowed.near].filter(Boolean)) for (const file of [layer, `${layer}-shape`]) assert.ok(existsSync(new URL(`../public/art/${file}.webp`, import.meta.url)), file);
    }
    for (const art of ['deep/field-behind', 'cave-mountain', 'encounter-desert', 'game-clock']) assert.equal(snowedOf(paintingFor(art, 390, 780)), null, art);
});

test('what has no wide painting stays as it is', () => {
    assert.equal(paintingFor('game-lonely', 844, 390).art, 'game-lonely');
    assert.equal(paintingFor(undefined, 844, 390).art, undefined);
});

test('every game has its painting for both shapes of window', () => {
    for (const { id, art } of GAMES.filter((game) => game.art)) for (const [width, height] of [[390, 780], [844, 390]])
        assert.ok(existsSync(new URL(`../public/art/${paintingFor(art, width, height).art}.webp`, import.meta.url)), `${id} ${width}x${height}`);
});
