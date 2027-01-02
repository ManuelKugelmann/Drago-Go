import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { registerHooks } from 'node:module';
import test from 'node:test';
import { FORK_MEADOW } from '../src/data/forkMeadow.js';
import { BARE, PICKED } from '../src/data/meetings.js';
import { WINTER_GAMES } from '../src/data/winterGames.js';
import { GAMES } from '../src/games/games.js';
import { winterLight } from '../src/kit/winter.js';
import { landInside, tellHome, tellSky, tellValley } from '../src/map/outdoors.js';
import { WEATHERS } from '../src/map/weather.js';

registerHooks({ load: (url, context, next) => (url.endsWith('.css') ? { format: 'module', source: '', shortCircuit: true } : next(url, context)) });
const { snowLies } = await import('../src/games/in-snow.js');
const { snowedOf } = await import('../src/games/place.js');
const { hourOf, hourOnDragon } = await import('../src/games/hour.js');
const there = (art) => existsSync(new URL(`../public/art/${art}.webp`, import.meta.url));

test('every picture that is white in winter is there, and land has its form', () => {
    for (const [id, dress] of Object.entries(WINTER_GAMES)) {
        assert.ok(GAMES.some((game) => game.id === id), id);
        for (const [art, how] of Object.values({ ...dress.always, ...dress.upright, ...dress.across }).filter(Boolean)) {
            assert.ok(there(art), art);
            assert.ok(['land', 'far', 'vista', 'thing', 'cap', 'straw', 'swept'].includes(how), how);
            if (how === 'land') assert.ok(there(`${art}-shape`), art);
        }
    }
});

test('no flowers stand in the snow: what is painted with blossoms has something to lie over them', () => {
    const lake = ['encounter-water', 'deep/water-wide-behind'].map((art) => snowedOf({ art }));
    for (const art of [FORK_MEADOW.upright.art, FORK_MEADOW.across.art, lake[0].near, lake[1].art]) assert.ok(BARE.includes(art) || PICKED[art], art);
});

test('all games lie in the hollow world: snow from outside does not get in there', () => {
    for (const weather of [WEATHERS.snow, WEATHERS.white, WEATHERS.rain]) {
        tellSky(weather);
        assert.deepEqual(GAMES.filter(snowLies).map(({ id }) => id), []);
    }
});

test('behind the portals of the ice dragons snow lies wherever it can, but not in the other valleys and not in the home', () => {
    tellValley('ice');
    const white = GAMES.filter(snowLies).map(({ id }) => id);
    for (const id of ['pyramid', 'compare', 'lovers', 'articles', 'sentence', 'path', 'sudoku', 'hike', 'bridge', 'dig']) assert.ok(white.includes(id), id);
    for (const id of ['trio', 'maze', 'kitchen', 'gems']) assert.ok(!white.includes(id), id);
    tellHome(true);
    assert.deepEqual(GAMES.filter(snowLies), []);
    tellHome(false);
    assert.equal(GAMES.filter(snowLies).length, white.length);
    for (const valley of ['desert', null]) { tellValley(valley); assert.deepEqual(GAMES.filter(snowLies), []); }
});

test('a game that shows the land of its dragon lies behind a portal in a valley in the land of those who live there, whoever goes along', () => {
    assert.equal(landInside('fire'), 'fire');
    tellValley('ice');
    assert.equal(landInside('fire'), 'ice');
    tellValley('water');
    assert.equal(landInside('fire'), 'water');
    tellHome(true);
    assert.equal(landInside('fire'), 'fire');
    tellHome(false);
    tellValley(null);
});

test('where a game that is white ends in another picture, that one is white, too', () => {
    tellValley('ice');
    for (const { id, end } of GAMES.filter((game) => game.end && snowLies(game))) assert.ok(snowedOf({ art: end }), id);
    tellValley(null);
});

test('what is painted with snow already is there, and lies where the green one lies', () => {
    const { art, near, how } = snowedOf({ art: 'start' });
    assert.equal(how, null);
    assert.ok(there(art) && there(near));
});

test('snow in a game has the cool light of a winter evening, not golden light that would make sand of it', () => {
    const game = { ...GAMES.find(({ id }) => id === 'compare'), white: true }; // one that plays outside
    assert.equal(hourOf(game, 'day'), null);
    assert.deepEqual(hourOf(game, 'dusk'), winterLight('dusk').place);
    assert.deepEqual(hourOnDragon(game, 'dusk'), winterLight('dusk').dragon);
    assert.ok(hourOf(game, 'dusk')[2] > hourOf(game, 'dusk')[1]); // more blue than green
});
