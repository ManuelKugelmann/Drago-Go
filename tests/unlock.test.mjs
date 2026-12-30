import test from 'node:test';
import assert from 'node:assert/strict';
import { ROOMS } from '../src/data/base.js';
import { UNLOCKS } from '../src/data/unlocks.js';
import { STARS_FOR } from '../src/garden/stars.js';
import { isOpen, knownAt, nextToShow, shown, shutRooms } from '../src/unlock/rules.js';

const ALL = UNLOCKS.map(({ id }) => id);

test('unlock: whoever has played before has everything, only a new child meets the order', () => {
    assert.deepEqual(knownAt(null, true), ALL);
    assert.deepEqual(knownAt(null, false), []);
    assert.deepEqual(knownAt([], true), [], 'it has begun with the order and has seen nothing of it yet');
    assert.deepEqual(knownAt(['garden', 'no such thing', 'library'], true), ['library', 'garden']);
    assert.equal(shutRooms(ALL).size, 0);
});

test('unlock: one thing a visit, in the order, each where it is', () => {
    let known = [];
    assert.equal(nextToShow(known, 14, 'home'), null);
    assert.equal(nextToShow(known, 1000, 'home').id, 'library', 'the first, however many stars there are');
    assert.equal(nextToShow(known, 1000, 'map').id, 'portals', 'what is at home does not hold it up');
    const met = [];
    for (let visit = 0; visit < 20; visit++) {
        const one = nextToShow(known, 1000, 'home') ?? nextToShow(known, 1000, 'map');
        if (!one) break;
        met.push(one.id);
        known = shown(known, one.id);
    }
    assert.deepEqual([...met].sort(), [...ALL].sort());
    assert.deepEqual(known, ALL);
    assert.equal(nextToShow(known, 1000, 'home'), null);
});

test('unlock: nothing closes again, and what has no place in the order is open', () => {
    const known = shown([], 'garden');
    assert.ok(isOpen(known, 'garden') && !isOpen(known, 'market') && isOpen(known, 'kitchen'));
    assert.deepEqual(shown(known, 'garden'), known);
    assert.deepEqual([...shutRooms(known)].sort(), ['nook', 'station', 'world']);
});

test('unlock: the things come after the first dragon and apart from each other, their rooms exist, their words are short', () => {
    const first = 5 * STARS_FOR.task + STARS_FOR.dragon;
    for (const [i, { stars, room, line, where }] of UNLOCKS.entries()) {
        assert.ok(stars >= (i ? UNLOCKS[i - 1].stars + 10 : first + 3), `${stars}`);
        assert.ok(!room || ROOMS.some(({ id }) => id === room), room);
        assert.ok(line.length <= 70, line);
        assert.ok(where === 'home' || where === 'map');
    }
    assert.ok(!UNLOCKS.some(({ room }) => ['pantry', 'nest', 'sky'].includes(room)), 'kitchen, nests and the way out are there from the start');
});
