import test from 'node:test';
import assert from 'node:assert/strict';
import { createStore } from '../src/storage/store.js';
import { STARS_FOR, earningWith, starsFor, validStars } from '../src/garden/stars.js';

function fakeBackend() {
    const data = new Map();
    return { get: async (key) => data.get(key), set: async (key, text) => void data.set(key, text) };
}

test('every reason gives a whole, positive number of stars; an unknown one gives none', () => {
    for (const reason of ['task', 'game', 'dragon', 'berries', 'quest', 'sights']) assert.ok(Number.isInteger(STARS_FOR[reason]) && STARS_FOR[reason] > 0, reason);
    assert.equal(starsFor('cheating'), 0);
    assert.equal(starsFor(undefined), 0);
    assert.equal(starsFor('toString'), 0);
});

test('earning adds up in the store and tells how many stars were added', async () => {
    const store = createStore(fakeBackend());
    const earnStars = earningWith(store);
    assert.equal(await earnStars('task'), STARS_FOR.task);
    assert.equal(await earnStars('dragon'), STARS_FOR.dragon);
    assert.equal(await earnStars('nothing'), 0);
    assert.equal(await store.load('stars', 0), STARS_FOR.task + STARS_FOR.dragon);
});

test('stars earned at the same moment are all counted', async () => {
    const store = createStore(fakeBackend());
    const earnStars = earningWith(store);
    await Promise.all(Array.from({ length: 20 }, () => earnStars('task')));
    assert.equal(await store.load('stars', 0), 20 * STARS_FOR.task);
});

test('a broken stored value counts as no stars and is repaired by the next star', async () => {
    const store = createStore(fakeBackend());
    for (const broken of [null, 'viele', -4, NaN, {}]) assert.equal(validStars(broken), 0);
    assert.equal(validStars(7.9), 7);
    await store.save('stars', 'viele');
    await earningWith(store)('game');
    assert.equal(await store.load('stars', 0), STARS_FOR.game);
});
