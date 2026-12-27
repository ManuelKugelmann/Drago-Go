import test from 'node:test';
import assert from 'node:assert/strict';
import { newRecord, careState, explored, feed, played, taskMissed, taskSolved, EXPLORE_LASTS, FOOD_LASTS, LEARNING_LASTS, PLAY_LASTS } from '../src/care/care.js';

const DAY = 24 * 60 * 60 * 1000;
const JOINED = 1_797_724_000_000;
const friend = { id: 'a', species: 'frostling', seed: 7, since: JOINED };

const tasks = (record, many, now) => Array.from({ length: many }).reduce((one) => taskSolved(one, now), record);

test('a new friend has eaten and learned as much as its five tasks', () => {
    assert.deepEqual(careState(newRecord(friend), JOINED), { food: 1, learning: 0.5, play: 1, explore: 1, mood: 'happy' });
});

test('only ten tasks make it content with its learning, from nothing; more do no harm', () => {
    const later = JOINED + 20 * DAY, empty = feed(newRecord(friend), later);
    assert.equal(careState(empty, later).learning, 0);
    for (let many = 1; many <= 12; many++) assert.ok(Math.abs(careState(tasks(empty, many, later), later).learning - Math.min(1, many / 10)) < 1e-9, `${many}`);
    assert.equal(careState(tasks(empty, 1, later), later).mood, 'curious', 'one task and it is up again, and wants more');
    assert.equal(careState(tasks(empty, 10, later), later).mood, 'happy');
});

test('a wrong answer takes a little of it, never the last, and makes nobody sick', () => {
    const now = JOINED + DAY, full = tasks(newRecord(friend), 10, now), once = taskMissed(full, now);
    assert.equal(careState(once, now).learning, 0.95);
    let record = full;
    for (let i = 0; i < 50; i++) record = taskMissed(record, now);
    assert.ok(careState(record, now).learning >= 0.1);
    assert.notEqual(careState(record, now + LEARNING_LASTS - 1000).mood === 'sick' && careState(full, now + LEARNING_LASTS - 1000).mood !== 'sick', true);
    const empty = newRecord(friend);
    assert.equal(careState(taskMissed(empty, JOINED + 3 * DAY), JOINED + 3 * DAY).learning, 0);
});

test('a record from before learning was counted keeps what it had', () => {
    const old = { fedAt: JOINED, taskAt: JOINED };
    assert.equal(careState(old, JOINED).learning, 1);
    assert.equal(careState(old, JOINED + LEARNING_LASTS / 2).learning, 0.5);
    assert.ok(Math.abs(careState(taskSolved(old, JOINED + LEARNING_LASTS / 2), JOINED + LEARNING_LASTS / 2).learning - 0.6) < 1e-9);
});

test('needs run down evenly and stay between 0 and 1', () => {
    const record = newRecord(friend);
    let last = careState(record, JOINED);
    for (let hours = 1; hours <= 24 * 10; hours++) {
        const state = careState(record, JOINED + hours * 3_600_000);
        assert.ok(state.food >= 0 && state.food <= last.food);
        assert.ok(state.learning >= 0 && state.learning <= last.learning);
        last = state;
    }
    assert.equal(careState(record, JOINED + FOOD_LASTS / 2).food, 0.5);
    assert.equal(careState(tasks(record, 5, JOINED), JOINED + LEARNING_LASTS / 4).learning, 0.75);
});

test('a dragon first asks, and only gets sick when a need is empty', () => {
    const record = tasks(newRecord(friend), 5, JOINED);
    assert.equal(careState(record, JOINED + DAY).mood, 'happy');
    assert.equal(careState(record, JOINED + 2 * DAY).mood, 'hungry');
    assert.equal(careState(record, JOINED + FOOD_LASTS).mood, 'sick');
});

test('fed but without tasks it becomes curious, then sick', () => {
    const fed = feed(newRecord(friend), JOINED + 2 * DAY);
    assert.equal(careState(fed, JOINED + 2 * DAY).mood, 'curious');
    assert.equal(careState(fed, JOINED + LEARNING_LASTS).mood, 'sick');
});

test('tasks alone do not replace food', () => {
    const taught = tasks(newRecord(friend), 10, JOINED + 2 * DAY);
    assert.equal(careState(taught, JOINED + 2 * DAY).mood, 'hungry');
    assert.equal(careState(taught, JOINED + FOOD_LASTS).mood, 'sick');
});

test('a very long absence is no worse than sick, and one feeding plus one task cures it', () => {
    const later = JOINED + 400 * DAY;
    const record = newRecord(friend);
    assert.deepEqual(careState(record, later), { food: 0, learning: 0, play: 0, explore: 0, mood: 'sick' });
    assert.equal(careState(feed(record, later), later).mood, 'sick');
    assert.deepEqual(careState(taskSolved(feed(record, later), later), later), { food: 1, learning: 0.1, play: 1, explore: 1, mood: 'curious' });
});

test('playing and seeing the world run down too, but never make it sick or sad', () => {
    const later = JOINED + 30 * DAY, played30 = played(newRecord(friend), later), seen = explored(played30, later);
    assert.equal(careState(played30, later + PLAY_LASTS / 2).play, 0.5);
    assert.equal(careState(seen, later + EXPLORE_LASTS / 4).explore, 0.75);
    const bored = { ...tasks(feed(newRecord(friend), later), 10, later), playedAt: JOINED, exploredAt: JOINED };
    assert.deepEqual(careState(bored, later), { food: 1, learning: 1, play: 0, explore: 0, mood: 'happy' });
});

test('feed and taskSolved return new records and leave the old one alone', () => {
    const record = Object.freeze(newRecord(friend));
    assert.deepEqual(feed(record, JOINED + 5), { fedAt: JOINED + 5, taskAt: JOINED, content: record.content });
    assert.deepEqual(taskSolved(record, JOINED), { fedAt: JOINED, taskAt: JOINED, content: { level: 0.6, at: JOINED } });
});

test('a clock set back or a broken record never throws and never punishes', () => {
    const record = newRecord(friend);
    assert.deepEqual(careState(record, JOINED - 10 * DAY), { food: 1, learning: 0.5, play: 1, explore: 1, mood: 'happy' });
    for (const broken of [{}, { fedAt: NaN, taskAt: undefined }, { fedAt: 'x', taskAt: null }, newRecord({})]) {
        const state = careState(broken, JOINED);
        assert.ok(state.food >= 0 && state.food <= 1 && state.learning >= 0 && state.learning <= 1, JSON.stringify(broken));
        assert.notEqual(state.mood, undefined);
    }
});

test('the rules use no clock of their own', (t) => {
    t.mock.method(Date, 'now', () => {
        throw new Error('Date.now must not be used');
    });
    careState(feed(newRecord(friend), JOINED), JOINED + DAY);
});
