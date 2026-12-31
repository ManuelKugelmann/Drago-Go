import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';

registerHooks({ load: (url, context, next) => (url.endsWith('.css') ? { format: 'module', source: '', shortCircuit: true } : next(url, context)) });
const { paintingFor, snowedOf } = await import('../src/games/place.js');
const { GAMES } = await import('../src/games/games.js');
const { placeOfGame } = await import('../src/games/hour.js');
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
    for (const [upright, across] of [['encounter-mountain', 'deep/mountain-wide-behind'], ['deep/field-behind', 'deep/field-wide-behind'], ['sort/meadow', 'sort/meadow-wide']]) {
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

test('snow lies on the places under the open sky behind a game, in layers whose form is known', () => {
    for (const art of ['encounter-town', 'encounter-forest', 'encounter-meadow', 'encounter-mountain', 'encounter-water', 'deep/field-behind']) for (const [width, height] of [[390, 780], [844, 390]]) {
        const snowed = snowedOf(paintingFor(art, width, height));
        for (const layer of [snowed.art, snowed.near].filter(Boolean)) for (const file of [layer, `${layer}-shape`]) assert.ok(existsSync(new URL(`../public/art/${file}.webp`, import.meta.url)), file);
    }
    for (const art of ['cave-mountain', 'encounter-desert', 'game-clock']) assert.equal(snowedOf(paintingFor(art, 390, 780)), null, art);
});

test('what has no wide painting stays as it is', () => {
    assert.equal(paintingFor('game-lonely', 844, 390).art, 'game-lonely');
    assert.equal(paintingFor(undefined, 844, 390).art, undefined);
});

test('every game has its painting for both shapes of window', () => {
    for (const { id, art } of GAMES.filter((game) => game.art)) for (const [width, height] of [[390, 780], [844, 390]])
        assert.ok(existsSync(new URL(`../public/art/${paintingFor(art, width, height).art}.webp`, import.meta.url)), `${id} ${width}x${height}`);
});

test('where a board is seen from above, the dragon stands before another painting at the end, upright and wide, with a light of its own', () => {
    const ends = GAMES.filter((game) => game.end);
    assert.ok(ends.length);
    for (const game of ends) {
        for (const [width, height] of [[390, 780], [844, 390]]) {
            const { art, near } = paintingFor(game.end, width, height);
            for (const name of [art, near].filter(Boolean)) assert.ok(existsSync(new URL(`../public/art/${name}.webp`, import.meta.url)), `${game.id}: ${name}`);
        }
        assert.notEqual(paintingFor(game.end, 844, 390).art, game.end, `${game.id}: a band of the upright one`);
        assert.ok(placeOfGame({ ...game, art: game.end }, 0), `${game.id}: nothing is thrown back on it`);
        assert.doesNotMatch(readFileSync(new URL(`../src/games/${game.id}/${game.id}.js`, import.meta.url), 'utf8'), /homeLand: true/, `${game.id}: its end is in the land of the dragon already`);
    }
});
