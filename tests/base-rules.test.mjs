import test from 'node:test';
import assert from 'node:assert/strict';
import { DISCOVERIES, ROOMS, ROOM_FOR_MOOD } from '../src/data/base.js';
import { HEAPS_IN } from '../src/data/rubble.js';
import { allHits } from '../src/clear/heap.js';
import { STEPS } from '../src/data/garden.js';
import { STARS_FOR } from '../src/garden/stars.js';
import { farthest, keepsakes } from '../src/base/rules.js';
import { ISLANDS } from '../src/data/islands.js';
import { SAVE_VERSION } from '../src/adventure/rules.js';
import { baseBalance, canDiscover, closedRooms, dig, discover, found, homeNow, isOpen, relit, roomLights, spentOnBase, tasksLeft, validBase } from '../src/base/rules.js';

const EMPTY = validBase(null), tasksOf = (id) => allHits(HEAPS_IN[id]);
const digAll = (base, id) => { let next = base; for (let i = 0; i < 20; i++) next = dig(next, id); return next; };

test('the plan is sound: known rooms, reachable in order, kinds and targets fit', () => {
    const ids = new Set(DISCOVERIES.map((one) => one.id));
    assert.equal(ids.size, DISCOVERIES.length);
    for (const one of DISCOVERIES) {
        assert.ok(ROOMS.some((room) => room.id === one.room), `${one.id}: no room ${one.room}`);
        assert.ok((one.shown ? one.cost === 0 : one.cost > 0) && tasksOf(one.id) > 0 && one.name && one.line);
        for (const before of one.after) assert.ok(ids.has(before) && before !== one.id);
        if (one.shown) assert.equal(one.looks.length, 0, one.id);
        else if (one.kind === 'passage') assert.ok(one.target === 'adventure' && one.looks.length === 0, one.id);
        else { assert.equal(one.kind, 'room'); assert.ok(one.looks.length >= 2, one.id); }
    }
    let base = EMPTY;
    for (let round = 0; round < DISCOVERIES.length; round++) {
        for (const one of DISCOVERIES) base = discover(digAll(base, one.id), 999, one.id, one.looks[0]?.id ?? true);
    }
    assert.equal(Object.keys(base.done).length, DISCOVERIES.length, 'not everything can be discovered');
    assert.equal(closedRooms(base).size, 0);
});

test('the home starts with a place to sleep and to eat, and the way out', () => {
    const closed = closedRooms(EMPTY);
    for (const mood of ['hungry', 'sick']) assert.ok(!closed.has(ROOM_FOR_MOOD[mood]), mood);
    const open = ROOMS.filter((room) => !closed.has(room.id));
    for (const id of ['pantry', 'nest', 'sky']) assert.ok(open.some((room) => room.id === id), id); // the basket and the board with today's goals lie on the ledge in front
});

test('a new child sees the home change on the first day', () => {
    const afterFirstDragon = STARS_FOR.dragon - STEPS[0].cost; // one new friend, and the nest in the garden built
    const first = DISCOVERIES.find((one) => one.after.length === 0);
    assert.ok(first.cost <= afterFirstDragon, 'the first discovery is too dear');
    assert.ok(tasksOf(first.id) <= 6, 'too much lies in the way'); // short questions, and every one of them changes something
});

test('digging counts solved tasks, only where work can go on, and never past the end', () => {
    assert.ok(isOpen(EMPTY, 'play') && !isOpen(EMPTY, 'sea') && !isOpen(EMPTY, 'nowhere'));
    assert.equal(dig(EMPTY, 'sea'), EMPTY);
    const once = dig(EMPTY, 'play');
    assert.equal(tasksLeft(once, 'play'), tasksOf('play') - 1);
    assert.equal(tasksLeft(EMPTY, 'play'), tasksOf('play'));
    const last = HEAPS_IN.play.at(-1), chosen = dig(EMPTY, 'play', last.id);
    assert.deepEqual(chosen.dug, { play: { [last.id]: 1 } }, 'the child chooses the piece');
    assert.equal(dig(chosen, 'play', last.id), chosen, 'what is gone is gone');
    const ready = digAll(EMPTY, 'play');
    assert.equal(tasksLeft(ready, 'play'), 0);
    assert.deepEqual(validBase(ready), ready);
});

test('a discovery needs its tasks, its stars and a light that exists; stars are paid only then', () => {
    const ready = digAll(EMPTY, 'play');
    assert.equal(canDiscover(EMPTY, 99, 'play', 'warm'), false, 'tasks first');
    assert.equal(canDiscover(ready, 1, 'play', 'warm'), false, 'too few stars');
    assert.equal(canDiscover(ready, 99, 'play', 'purple'), false);
    assert.equal(canDiscover(ready, 99, 'play', true), false);
    assert.equal(spentOnBase(ready), 0);
    assert.equal(discover(ready, 1, 'play', 'warm'), ready);
    const done = discover(ready, 2, 'play', 'sea');
    assert.deepEqual(done, { done: { play: 'sea' }, dug: {} });
    assert.equal(spentOnBase(done), 2);
    assert.equal(baseBalance(10, done), 8);
    assert.equal(baseBalance(1, done), 0);
    assert.equal(discover(done, 99, 'play', 'warm'), done, 'done is done');
    assert.equal(tasksLeft(done, 'play'), 0);
    assert.deepEqual(roomLights(done), { play: '#8fe3ff' });
    assert.deepEqual([relit(done, 'play', 'rose').done.play, spentOnBase(relit(done, 'play', 'rose'))], ['rose', 2], 'another light can be chosen later, and costs nothing');
    assert.ok(relit(done, 'play', 'green') === done && relit(ready, 'play', 'warm') === ready, 'only one there is, only where one burns');
    assert.ok(!closedRooms(done).has('play') && closedRooms(done).has('sea'));
    assert.ok(closedRooms(EMPTY).has('nook') && !closedRooms(homeNow(null, null)).has('nook'), 'a dragon leads a new child to the library, for all others it is open');
    const way = digAll(done, 'sea');
    assert.equal(canDiscover(way, 99, 'sea', 'warm'), false);
    assert.equal(discover(way, 99, 'sea', true).done.sea, true);
});

test('who comes up through a cave has found the way to the adventure: it is open and costs nothing', () => {
    const way = found(dig(EMPTY, 'play'), 'sea');
    assert.ok(!closedRooms(way).has('sea') && closedRooms(way).has('play'));
    assert.equal(spentOnBase(way), 0);
    assert.deepEqual(validBase(way), way, 'it is kept');
    assert.equal(found(way, 'sea'), way);
    const dug = { done: { play: 'warm', sea: true }, dug: {} };
    assert.equal(found(dug, 'sea'), dug, 'what was dug stays dug');
    assert.deepEqual(found(validBase({ dug: { play: 1, sea: 2 } }), 'sea'), { done: { sea: 'found' }, dug: { play: { a: 1 } } });
    for (const none of ['play', 'nowhere']) assert.equal(found(EMPTY, none), EMPTY);
    assert.deepEqual(validBase({ done: { play: 'found' } }).done, {}, 'only ways are found');
});

test('broken storage gives an untouched home; half-done work is kept', () => {
    for (const broken of [null, 7, 'x', [], { done: 'x' }, { done: { play: 'purple', sea: 'warm', gate: true, nowhere: true }, dug: { play: -2, sea: 'a' } }]) {
        assert.deepEqual(validBase(broken), { done: {}, dug: {} });
    }
    assert.deepEqual(validBase({ done: { play: 'rose', nook: 'warm' }, dug: { play: 1, nook: 2, sea: 99 } }), { done: { play: 'rose' }, dug: { sea: Object.fromEntries(HEAPS_IN.sea.map(({ id, kind }) => [id, allHits([{ id, kind }])])) } }, 'a number of older games goes to the first pieces, and what the library cost in them comes back');
});

test('the treasury shows the crystals any dragon found, one place per adventure', () => {
    const levels = ISLANDS.map((island) => island.id);
    assert.ok(levels.length >= 4);
    assert.deepEqual(keepsakes(null, levels), levels.map(() => false));
    assert.deepEqual(keepsakes('nonsense', levels), levels.map(() => false));
    const adventure = {
        a: { version: SAVE_VERSION, count: 1, states: {}, secrets: { [levels[1]]: true } },
        b: { version: SAVE_VERSION, count: 2, states: {}, secrets: { [levels[3]]: true, unknown: true, [levels[0]]: 'yes' } },
        c: { version: -1, secrets: { [levels[2]]: true } },
    };
    assert.deepEqual(keepsakes(adventure, levels), levels.map((_, index) => index === 1 || index === 3));
});

test('through the passage goes the dragon that has got farthest on the island', () => {
    const levels = ISLANDS.map((level) => level.id), save = (...ids) => ({ version: SAVE_VERSION, count: ids.length, finished: Object.fromEntries(ids.map((id) => [id, true])) });
    const book = { a: save(levels[0]), b: save(levels[0], levels[1]), c: save(...levels) };
    assert.equal(farthest(book, ['a', 'b'], levels), 'b');
    assert.equal(farthest(book, ['a', 'b', 'c'], levels), 'c');
    assert.equal(farthest(book, ['a', 'x'], levels), 'a');
    for (const [none, ids] of [[null, ['a']], [{}, ['a', 'b']], [book, []], [book, ['x']], ['nonsense', ['a']]]) assert.equal(farthest(none, ids, levels), null);
});
