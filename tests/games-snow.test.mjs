import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { registerHooks } from 'node:module';
import test from 'node:test';
import { WINTER_GAMES } from '../src/data/winterGames.js';
import { GAMES } from '../src/games/games.js';
import { winterLight } from '../src/kit/winter.js';
import { tellSky } from '../src/map/outdoors.js';
import { WEATHERS } from '../src/map/weather.js';

registerHooks({ load: (url, context, next) => (url.endsWith('.css') ? { format: 'module', source: '', shortCircuit: true } : next(url, context)) });
const { snowLies } = await import('../src/games/in-snow.js');
const { hourOf, hourOnDragon } = await import('../src/games/hour.js');
const there = (art) => existsSync(new URL(`../public/art/${art}.webp`, import.meta.url));

test('every picture that is white in winter is there, and land has its form', () => {
    for (const [id, dress] of Object.entries(WINTER_GAMES)) {
        assert.ok(GAMES.some((game) => game.id === id), id);
        for (const [art, how] of Object.values({ ...dress.always, ...dress.upright, ...dress.across }).filter(Boolean)) {
            assert.ok(there(art), art);
            assert.ok(['land', 'far', 'thing', 'cap', 'straw'].includes(how), how);
            if (how === 'land') assert.ok(there(`${art}-shape`), art);
        }
    }
});

test('games outside are white while snow lies there, a room never is', () => {
    const white = () => GAMES.filter(snowLies).map(({ id }) => id);
    assert.deepEqual(white(), []);
    tellSky(WEATHERS.snow);
    const now = white();
    tellSky(WEATHERS.rain);
    for (const id of ['pyramid', 'sentence', 'articles', 'compare', 'lovers', 'slice']) assert.ok(now.includes(id), id);
    assert.ok(GAMES.filter(({ inside }) => inside).every(({ id }) => !now.includes(id)));
});

test('snow in a game has the cool light of a winter evening, not golden light that would make sand of it', () => {
    const game = { ...GAMES.find(({ id }) => id === 'slice'), white: true };
    assert.equal(hourOf(game, 'day'), null);
    assert.deepEqual(hourOf(game, 'dusk'), winterLight('dusk').place);
    assert.deepEqual(hourOnDragon(game, 'dusk'), winterLight('dusk').dragon);
    assert.ok(hourOf(game, 'dusk')[2] > hourOf(game, 'dusk')[1]); // more blue than green
});
