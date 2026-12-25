import test from 'node:test';
import assert from 'node:assert/strict';
import { hourIn } from '../src/base/world/hours.js';
import { LIGHTS, NIGHTS } from '../src/data/light.js';
import { PLACES } from '../src/data/meetings.js';
import { WORLDS } from '../src/data/worlds.js';

const bright = ([r, g, b]) => 0.3 * r + 0.59 * g + 0.11 * b;

test('a cavern lies in the light of the hour outside, unless it has its own', () => {
    for (const time of ['day', 'dusk', 'night']) {
        assert.deepEqual(hourIn({}, time).place, LIGHTS[time].place);
        assert.deepEqual(hourIn({}, time).dragon, LIGHTS[time].dragon);
    }
    assert.deepEqual(hourIn(WORLDS['cave-ice'], 'night').place, NIGHTS.white);
    assert.deepEqual(hourIn(WORLDS['cave-ice'], 'dusk').place, LIGHTS.dusk.place);
});

test('snow, sand and lava have the same night in a cavern as where a dragon is met', () => {
    for (const [cavern, place] of [['cave-ice', 'ice'], ['cave-desert', 'desert'], ['cave-fire', 'fire']]) assert.deepEqual(WORLDS[cavern].light.night, PLACES[place].light.night);
});

test('every cavern gets darker towards the night, and its dragons stay lighter than an unlit place', () => {
    for (const [id, world] of Object.entries(WORLDS)) {
        const [day, dusk, night] = ['day', 'dusk', 'night'].map((time) => hourIn(world, time));
        assert.ok(bright(day.place) >= bright(dusk.place) && bright(dusk.place) > bright(night.place), id);
        assert.ok(day.sun > dusk.sun && dusk.sun > night.sun);
        assert.ok(bright(night.things) > bright(LIGHTS.night.place) * 1.5, id);
    }
});
