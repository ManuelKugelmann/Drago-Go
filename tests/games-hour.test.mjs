import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import test from 'node:test';
import { LIGHTS, NIGHTS } from '../src/data/light.js';
import { GAMES } from '../src/games/games.js';

registerHooks({ load: (url, context, next) => (url.endsWith('.css') ? { format: 'module', source: '', shortCircuit: true } : next(url, context)) });
const { boardLight, hourOf, hourOnDragon, placeOfGame } = await import('../src/games/hour.js');
const game = (id) => GAMES.find((one) => one.id === id);

test('by day every game shows its picture as painted', () => {
    for (const one of GAMES) assert.equal(hourOf(one, 'day'), null, one.id);
});

test('outside it gets dusk and night, inside it does not', () => {
    for (const time of ['dusk', 'night']) {
        assert.deepEqual(hourOf(game('pyramid'), time), time === 'night' ? NIGHTS.white : LIGHTS.dusk.place); // much sky
        assert.deepEqual(hourOf(game('path'), time), LIGHTS[time].place);
        for (const id of ['gems', 'pairs', 'maze', 'kitchen', 'story', 'tidy']) assert.equal(hourOf(game(id), time), null, id);
    }
});

test('a game at a meeting place has the light of that place', () => {
    assert.notDeepEqual(hourOf(game('trio'), 'night'), LIGHTS.night.place);
    assert.equal(hourOf({ id: 'plain' }, 'night'), null);
    // a wall the stones lie in goes half of the way into the dark, so that their numbers are read easily
    const wall = boardLight(LIGHTS.night.place);
    assert.ok(wall.every((part, i) => (i < 3 ? part > LIGHTS.night.place[i] && part < 1 : part > 0 && part < LIGHTS.night.place[i])));
    assert.deepEqual(boardLight(NIGHTS.lava).length, 4);
});

test('a dragon that stands in the picture is lit by the hour, brighter than the place, and never where the picture is not', () => {
    for (const time of ['day', 'dusk', 'night']) for (const one of GAMES) {
        const place = hourOf(one, time), dragon = hourOnDragon(one, time);
        assert.equal(dragon === null, place === null, `${one.id} ${time}`);
        if (dragon) assert.ok([3, 4].includes(dragon.length) && dragon.slice(0, 3).every((part, i) => part >= place[i]) && (dragon[3] ?? 0) <= (place[3] ?? 0), `${one.id} ${time}`); // and keeps more of its colour
    }
    const [r, g, b] = hourOnDragon(game('pyramid'), 'night');
    assert.ok(0.3 * r + 0.59 * g + 0.11 * b > 0.8 && r < b, `a dark dragon is found at night, too, and it is night all the same: ${[r, g, b]}`);
});

test('every picture behind a game throws its colours back on the dragon before it, inside at every hour, outside less by night', () => {
    for (const one of GAMES) assert.ok(!one.art || placeOfGame(one, 'day'), `${one.id}: run scripts/find-surroundings.py --write`);
    assert.deepEqual(placeOfGame(game('pyramid'), 'day'), { name: 'field', much: 1 });
    assert.deepEqual(placeOfGame(game('pyramid'), 'night'), { name: 'field', much: LIGHTS.night.thrown });
    assert.deepEqual(placeOfGame(game('kitchen'), 'night'), { name: 'cave-pantry', much: 1 });
    assert.deepEqual(placeOfGame({ art: 'encounter-fire' }, 'night'), { name: 'fire', much: 1 });
    assert.equal(placeOfGame({ id: 'plain' }, 'day'), null);
});
