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

test('who sleeps in a cavern with a fire of its own lies in that light, elsewhere deeper in the dark than those who are awake', () => {
    const sum = ([r, g, b]) => r + g + b, plain = hourIn({}, 'night');
    assert.deepEqual(plain.mates, LIGHTS.night.mates);
    assert.ok(sum(plain.mates) < sum(plain.dragon));
    for (const id of ['pantry', 'cave-fire']) {
        const { mates, dragon } = hourIn(WORLDS[id], 'night');
        assert.ok(sum(mates) > sum(plain.mates) && mates.slice(0, 3).every((part, i) => part <= dragon[i]), id);
    }
});

test('the magic sun has a colour at every hour: its own for the dusk where one is given', () => {
    const world = { sun: { colour: '#ffd873', dusk: '#ff9d52' } };
    assert.deepEqual(['day', 'dusk', 'night'].map((time) => hourIn(world, time).shine), ['#ffd873', '#ff9d52', '#ffd873']);
    assert.equal(hourIn({}, 'day').shine, undefined);
});
