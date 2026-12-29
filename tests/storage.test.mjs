import test from 'node:test';
import assert from 'node:assert/strict';
import { createStore } from '../src/storage/store.js';
import { GRADES, validGrade } from '../src/storage/grade-value.js';

function fakeBackend() {
    const data = new Map();
    return { data, get: async (key) => data.get(key), set: async (key, text) => void data.set(key, text) };
}

const brokenBackend = {
    get: async () => {
        throw new Error('storage blocked');
    },
    set: async () => {
        throw new Error('storage blocked');
    },
};

test('load gives the fallback until something is saved, then the saved value', async () => {
    const { load, save } = createStore(fakeBackend());
    assert.equal(await load('grade', null), null);
    await save('grade', 3);
    assert.equal(await load('grade', null), 3);
    assert.deepEqual(await load('friends', []), []);
});

test('a second store on the same backend sees the data (next app start)', async () => {
    const backend = fakeBackend();
    await createStore(backend).save('friends', [{ id: 'a', seed: 7 }]);
    assert.deepEqual(await createStore(backend).load('friends', []), [{ id: 'a', seed: 7 }]);
});

test('callers get their own copy and cannot change what is stored', async () => {
    const { load, save } = createStore(fakeBackend());
    const friends = [{ id: 'a' }];
    await save('friends', friends);
    friends.push({ id: 'b' });
    (await load('friends', [])).push({ id: 'c' });
    assert.deepEqual(await load('friends', []), [{ id: 'a' }]);
});

test('a broken backend falls back to memory for the session', async () => {
    const { load, save } = createStore(brokenBackend);
    assert.equal(await load('grade', null), null);
    await save('grade', 5);
    assert.equal(await load('grade', null), 5);
});

test('a backend that breaks later keeps what was saved this session', async () => {
    const backend = fakeBackend();
    const { load, save } = createStore(backend);
    await save('grade', 2);
    backend.get = brokenBackend.get;
    assert.equal(await load('grade', null), 2);
});

test('unreadable stored text gives the fallback', async () => {
    const backend = fakeBackend();
    backend.data.set('friends', '{not json');
    assert.deepEqual(await createStore(backend).load('friends', []), []);
});

test('save rejects values that are not JSON-serialisable', async () => {
    const { save } = createStore(fakeBackend());
    await assert.rejects(save('grade', undefined), TypeError);
    await assert.rejects(save('grade', () => 1), TypeError);
});

test('updates started together all land', async () => {
    const { load, update } = createStore(fakeBackend());
    const added = await Promise.all(['a', 'b', 'c'].map((id) => update('friends', [], (friends) => [...friends, { id }])));
    assert.deepEqual(await load('friends', []), [{ id: 'a' }, { id: 'b' }, { id: 'c' }]);
    assert.equal(added[2].length, 3);
});

test('a store that only pretends reads what is there and writes nothing', async () => {
    const backend = fakeBackend(), { load, save, update, pretend } = createStore(backend);
    await save('stars', 5);
    pretend();
    await update('stars', 0, (stars) => stars + 1);
    await save('food', 3);
    assert.deepEqual([await load('stars', 0), await load('food', 0)], [6, 3]);
    const later = createStore(backend);
    assert.deepEqual([await later.load('stars', 0), await later.load('food', 0)], [5, 0]);
});

test('a failing update does not block the next one', async () => {
    const { load, update } = createStore(fakeBackend());
    const failing = update('grade', null, () => {
        throw new Error('bad change');
    });
    await assert.rejects(failing, /bad change/);
    assert.equal(await update('grade', null, () => 4), 4);
    assert.equal(await load('grade', null), 4);
});

test('grades are 1 to 13, anything else counts as not chosen', () => {
    assert.deepEqual(GRADES, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13]);
    for (const grade of GRADES) assert.equal(validGrade(grade), grade);
    for (const other of [0, 14, 2.5, '3', null, undefined, NaN, {}]) assert.equal(validGrade(other), null);
});
