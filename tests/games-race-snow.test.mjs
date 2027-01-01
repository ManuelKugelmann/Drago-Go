import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { registerHooks } from 'node:module';
import test from 'node:test';
import { RACE_LANDS } from '../src/data/raceLands.js';
import { tellSky, tellValley } from '../src/map/outdoors.js';
import { WEATHERS } from '../src/map/weather.js';

registerHooks({ load: (url, context, next) => (url.endsWith('.css') ? { format: 'module', source: '', shortCircuit: true } : next(url, context)) });
const { blownOver, dressOf, whiteLand } = await import('../src/games/race/white.js');
const there = (art) => existsSync(new URL(`../public/art/${art}.webp`, import.meta.url));
const SNOWY = Object.entries(RACE_LANDS).filter(([, land]) => land.snow);

test('every picture of a land that is white in winter is there, and its painting has its form', () => {
    assert.ok(SNOWY.length);
    for (const [kind, land] of SNOWY) {
        assert.ok(land.sheets, kind);
        for (const across of [false, true]) {
            const dress = dressOf(land, across), names = dress.map(([art]) => art);
            assert.equal(new Set(names).size, names.length, kind);
            for (const [art, how] of dress) {
                assert.ok(there(art), art);
                assert.ok(['land', 'far', 'trodden', 'frost', 'straw', 'thing'].includes(how), how);
                if (how === 'land') assert.ok(there(`${art}-shape`), art);
            }
        }
    }
});

test('the mountains behind the land of ice in a wide window have their form, for snow on the meadow at their foot', () => {
    assert.ok(there(`${RACE_LANDS.ice.painting.wide.art}-shape`));
});

test('the middle of the way stays free of snow, its edge is under it, and the meadow has its own', () => {
    for (let along = 0; along < 1; along += 0.01) {
        for (const across of [0, 0.2, 0.4]) assert.equal(blownOver(across, along), 0);
        assert.ok(blownOver(1, along) > 0.3, `${along}`);
        assert.equal(blownOver(1.8, along), 0);
    }
});

test('the snow on the way goes on over the ends of its picture', () => {
    for (let across = 0; across < 1.8; across += 0.1) assert.ok(Math.abs(blownOver(across, 0) - blownOver(across, 1)) < 1e-9);
});

test('snow from outside changes nothing about the flight; behind a portal of the ice dragons it goes over the land of ice where a land has no winter', () => {
    globalThis.window = { innerWidth: 390, innerHeight: 780 };
    for (const weather of [WEATHERS.rain, WEATHERS.snow]) {
        tellSky(weather);
        for (const kind of Object.keys(RACE_LANDS)) assert.equal(whiteLand(kind)?.land.painting ?? null, kind === 'ice' ? RACE_LANDS.ice.painting : null, kind); // in the land of ice it always lies
    }
    tellSky(WEATHERS.rain);
    tellValley('ice');
    for (const kind of Object.keys(RACE_LANDS)) if (!RACE_LANDS[kind].snow) {
        const { land, pictures } = whiteLand(kind);
        assert.equal(land.painting, RACE_LANDS.ice.painting, kind);
        assert.equal(land.place, 'ice', kind);
        assert.equal(pictures, null, kind);
    }
    tellValley(null);
    delete globalThis.window;
});
