// The small things that move in a level have their places in its world, come where the eye sees them and stay over its ground.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { AMBIENT_LEVELS } from '../src/data/ambientLevels.js';
import { driftAt, pickedOf, placeIn, placesOf } from '../src/adventure/deep/drift.js';

const island = { width: 9, height: 12 }, pond = (x, y) => y >= 4 && y < 6 && x >= 2 && x < 7; // ten tiles of water

test('shares of the level become tiles, the front edge nearest to the eye', () => {
    assert.deepEqual(placesOf({ at: [[0, 0], [1, 1], [0.5, 0.25]] }, island, pond), [[0, 12], [9, 0], [4.5, 9]]);
});

test('over water it is the middle of so many water tiles, picked evenly and the same every time', () => {
    const places = placesOf({ on: 'water', count: 4 }, island, pond);
    assert.equal(places.length, 4);
    assert.deepEqual(places, placesOf({ on: 'water', count: 4 }, island, pond));
    for (const [x, z] of places) assert.ok(pond(Math.floor(x), Math.floor(z)) && x % 1 === 0.5 && z % 1 === 0.5);
    assert.equal(new Set(places.map(String)).size, 4);
    assert.ok(new Set(places.map(([, z]) => z)).size > 1, 'not all in one row');
    assert.equal(placesOf({ on: 'water', count: 40 }, island, pond).length, 10, 'no more than there are');
    assert.deepEqual(pickedOf([1, 2, 3, 4, 5, 6], 3), [2, 4, 6]);
    assert.deepEqual(placesOf({ on: 'water', count: 4 }, island, () => false), []);
});

test('it comes at a place the eye sees, another one from time to time, each of them in turn', () => {
    const line = { on: 'water', count: 10 }, places = placesOf(line, island, pond), left = ([x]) => x < 4.6, came = new Map();
    for (let round = 0; round < 60; round++) {
        const place = placeIn(line, places, round, left, [3, 5]);
        assert.ok(left(place) && places.includes(place), `round ${round}`);
        assert.equal(placeIn(line, places, round, left, [8, 1]), place, 'the same all through a round, wherever the child has walked');
        came.set(place, (came.get(place) ?? 0) + 1);
    }
    assert.equal(came.size, places.filter(left).length, 'every place in view has its turn');
    assert.ok(Math.max(...came.values()) <= 2 * Math.min(...came.values()), 'none much more often than another');
});

test('with none of its places in view, what belongs on the water stays away and what belongs to the air comes near the middle', () => {
    const nowhere = () => false, middle = [20, 30];
    assert.equal(placeIn({ on: 'water', count: 4 }, placesOf({ on: 'water', count: 4 }, island, pond), 3, nowhere, middle), null);
    const leaf = AMBIENT_LEVELS.forest.find(({ kind }) => kind === 'leaf'), places = placesOf(leaf, island, pond), spots = new Set();
    for (let round = 0; round < 40; round++) {
        const [x, z] = placeIn(leaf, places, round, nowhere, middle);
        assert.ok(Math.abs(x - middle[0]) <= 2.5 && Math.abs(z - middle[1]) <= 1.5, `round ${round}: ${x}, ${z}`);
        spots.add(`${x.toFixed(1)} ${z.toFixed(1)}`);
    }
    assert.ok(spots.size > 30, 'not always at the same spot');
});

test('each thing goes its way from its place and stays over the ground', () => {
    for (const [theme, lines] of Object.entries(AMBIENT_LEVELS)) for (const line of lines) {
        const [across = 0, up = 0] = line.way ?? [], name = `${theme} ${line.kind}`, rounds = new Set();
        let seen = 0, highest = -Infinity, lowest = Infinity, widest = 0, before = null;
        for (let n = 0; n < 2400; n++) {
            const now = driftAt(line, n * 0.15);
            if (!now) { before = null; continue; }
            seen++;
            rounds.add(now.round);
            if (before) assert.equal(now.round, before.round, `${name}: one round from coming to going`);
            before = now;
            assert.ok(now.up >= -0.01, `${name}: under the ground, ${now.up}`);
            assert.ok(now.size > 0 && now.size <= line.size * 1.2 && now.show > 0 && now.show <= 1, name);
            highest = Math.max(highest, now.up); lowest = Math.min(lowest, now.up); widest = Math.max(widest, Math.abs(now.aside));
        }
        assert.ok(seen > 100 && rounds.size > 20, `${name} is seen, again and again`);
        assert.ok(widest <= Math.abs(across) + 0.5, `${name}: ${widest} aside`);
        // up is up: what falls ends lower than it began, what rises higher
        if (up < -1) assert.ok(highest > line.high - 0.5 && lowest < line.high + up + 0.5, `${name} falls from ${highest} to ${lowest}`);
        if (up > 0.3) assert.ok(highest > line.high + up - 0.2, `${name} rises to ${highest}`);
    }
});

test('a leaf sways by about a third of a tile, not by a hair', () => {
    const line = { ...AMBIENT_LEVELS.forest.find(({ kind }) => kind === 'leaf'), way: [0, -2.5] };
    const asides = Array.from({ length: 600 }, (_, n) => driftAt(line, n * 0.15)?.aside).filter((one) => one !== undefined);
    assert.ok(Math.max(...asides) > 0.25 && Math.max(...asides) < 0.45, String(Math.max(...asides)));
});