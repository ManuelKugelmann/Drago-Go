import test from 'node:test';
import assert from 'node:assert/strict';
import { hourIn, withLantern } from '../src/base/world/hours.js';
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
    assert.deepEqual(hourIn(WORLDS.play, 'dusk').place, LIGHTS.dusk.place);
});

test('snow and lava have the same night in a cavern as where a dragon is met', () => {
    for (const [cavern, place] of [['cave-ice', 'ice'], ['cave-fire', 'fire']]) assert.deepEqual(WORLDS[cavern].light.night, PLACES[place].light.night);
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

test('what shines inside the earth comes up with the dark; a fire is there at every hour', () => {
    const at = (id, time) => hourIn(WORLDS[id], time).glows;
    for (const id of ['cave-fire', 'pantry']) for (const time of ['day', 'dusk', 'night']) assert.equal(at(id, time), WORLDS[id].glows);
    for (const [id, world] of Object.entries(WORLDS)) {
        for (const time of ['day', 'dusk', 'night']) assert.ok(at(id, time).length <= 3, `${id}: more lamps than are drawn`);
        if (!world.glows || Array.isArray(world.glows)) continue;
        assert.deepEqual(at(id, 'day'), [], id);
        assert.ok(at(id, 'dusk').length && at(id, 'night').length, id);
    }
    assert.deepEqual(hourIn({}, 'night').glows, []);
});

test('the lantern a child has lit shines in its colour, stronger towards the night, beside what else shines there', () => {
    const lamp = { at: [1, 0.3, 1], color: [0.5, 0.9, 1] }, shine = (dark) => withLantern(hourIn(WORLDS.play, dark), lamp, dark).glows;
    assert.deepEqual([shine('day').length, shine('night').at(-1).color], [hourIn(WORLDS.play, 'day').glows.length + 1, lamp.color]);
    assert.ok(shine('day').at(-1).strength < shine('dusk').at(-1).strength && shine('dusk').at(-1).strength < shine('night').at(-1).strength);
    const hour = hourIn(WORLDS.play, 'day');
    assert.equal(withLantern(hour, null, 'day'), hour);
});

test('no two kinds of dragons have the same evening', () => { // the night of water and forest is the one outside, there only the lamps differ
    const evenings = Object.entries(WORLDS).filter(([id]) => id.startsWith('cave-') || id === 'nests').map(([id]) => hourIn(WORLDS[id], 'dusk').place);
    for (const [i, one] of evenings.entries()) for (const other of evenings.slice(i + 1)) assert.ok(Math.hypot(...[0, 1, 2].map((n) => one[n] - other[n])) > 0.05, `${one} and ${other}`);
});

test('at dusk the dragons in a cool cavern do not lie in golden light', () => {
    const warm = ([r, , b]) => r - b;
    for (const id of ['cave-water', 'cave-forest', 'cave-ice', 'cave-mountain']) {
        const cavern = hourIn(WORLDS[id], 'dusk'), plain = hourIn({}, 'dusk');
        for (const who of ['dragon', 'things', 'mates']) assert.ok(warm(cavern[who]) < warm(plain[who]), `${id}: ${who}`);
    }
});
