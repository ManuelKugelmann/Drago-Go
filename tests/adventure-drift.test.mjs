// The small things that move in a level have their places in its world and stay over its ground.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { AMBIENT_LEVELS } from '../src/data/ambientLevels.js';
import { driftAt, pickedOf, placesOf } from '../src/adventure/deep/drift.js';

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
});

test('a level without water shows nothing that belongs on it', () => {
    const line = AMBIENT_LEVELS.cave.find(({ on }) => on), places = placesOf(line, island, () => false);
    assert.deepEqual(places, []);
    for (let n = 0; n < 200; n++) assert.equal(driftAt(line, places, n * 0.15), null);
});

test('each thing is at one of its places, goes its way from there and stays over the ground', () => {
    for (const [theme, lines] of Object.entries(AMBIENT_LEVELS)) for (const line of lines) {
        const places = placesOf(line, island, pond), [across = 0, up = 0] = line.way ?? [], name = `${theme} ${line.kind}`;
        let seen = 0, highest = -Infinity, lowest = Infinity, widest = 0;
        for (let n = 0; n < 2400; n++) {
            const now = driftAt(line, places, n * 0.15);
            if (!now) continue;
            seen++;
            assert.ok(Number.isInteger(now.place) && now.place >= 0 && now.place < places.length, `${name}: place ${now.place}`);
            assert.ok(now.up >= -0.01, `${name}: under the ground, ${now.up}`);
            assert.ok(now.size > 0 && now.size <= line.size * 1.2 && now.show > 0 && now.show <= 1, name);
            highest = Math.max(highest, now.up); lowest = Math.min(lowest, now.up); widest = Math.max(widest, Math.abs(now.aside));
        }
        assert.ok(seen > 100, `${name} is seen`);
        assert.ok(widest <= Math.abs(across) + 0.5, `${name}: ${widest} aside`);
        // up is up: what falls ends lower than it began, what rises higher
        if (up < -1) assert.ok(highest > line.high - 0.5 && lowest < line.high + up + 0.5, `${name} falls from ${highest} to ${lowest}`);
        if (up > 0.3) assert.ok(highest > line.high + up - 0.2, `${name} rises to ${highest}`);
    }
});

test('a leaf sways by about a third of a tile, not by a hair', () => {
    const line = { ...AMBIENT_LEVELS.forest.find(({ kind }) => kind === 'leaf'), way: [0, -2.5] }, places = placesOf(line, island, pond);
    const asides = Array.from({ length: 600 }, (_, n) => driftAt(line, places, n * 0.15)?.aside).filter((one) => one !== undefined);
    assert.ok(Math.max(...asides) > 0.25 && Math.max(...asides) < 0.45, String(Math.max(...asides)));
});