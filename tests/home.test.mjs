import test from 'node:test';
import assert from 'node:assert/strict';
import { homeCards } from '../src/home/view.js';
import { feed, taskSolved, newRecord } from '../src/care/care.js';

const DAY = 24 * 60 * 60 * 1000;
const NOW = 1_797_724_000_000;
const friend = (id, since, more = {}) => ({ id, species: 'frostling', name: 'Frostling', category: 'ice', subject: 'math', seed: 7, since, ...more });

test('no friends gives no cards, whatever is stored', () => {
    for (const stored of [[], undefined, null, 'x', {}]) assert.deepEqual(homeCards(stored, {}, NOW), []);
});

test('a friend without a care record has eaten and learned its first tasks', () => {
    const [card] = homeCards([friend('a', NOW)], {}, NOW);
    assert.equal(card.mood, 'happy');
    assert.equal(card.says, 'Mir geht es gut!');
    assert.equal(card.kind, 'Eisdrache', 'one of them, not several');
    assert.equal(card.about, 'mag Mathe');
    assert.deepEqual([card.food, card.learning, card.canFeed], [100, 50, false]);
});

test('missing or broken care storage does not break the list', () => {
    for (const records of [undefined, null, {}]) assert.equal(homeCards([friend('a', NOW)], records, NOW).length, 1);
});

test('every mood has something to say and whole-number meters', () => {
    const learned = (since) => ({ fedAt: since, taskAt: NOW, content: { level: 1, at: NOW } }), records = { a: learned(NOW - DAY), b: learned(NOW - 2 * DAY) };
    const cards = homeCards([friend('a', NOW - DAY), friend('b', NOW - 2 * DAY), friend('c', NOW - 9 * DAY)], records, NOW);
    for (const card of cards) {
        assert.ok(card.says.length > 0, card.mood);
        assert.ok(Number.isInteger(card.food) && card.food >= 0 && card.food <= 100);
        assert.ok(Number.isInteger(card.learning) && card.learning >= 0 && card.learning <= 100);
    }
    assert.deepEqual(cards.map((card) => card.mood), ['sick', 'hungry', 'happy']);
});

test('dragons that need something come first, then the newest friend', () => {
    const friends = [friend('old', NOW - 5 * DAY), friend('new', NOW - 10), friend('mid', NOW - DAY)];
    const records = { old: taskSolved(feed(newRecord(friends[0]), NOW), NOW) };
    assert.deepEqual(homeCards(friends, records, NOW).map((card) => card.friend.id), ['new', 'mid', 'old']);
    assert.deepEqual(homeCards(friends, {}, NOW).map((card) => card.friend.id), ['old', 'new', 'mid']);
});

test('feeding is offered only when the dragon has room, and a fed dragon then wants to learn', () => {
    const hungry = friend('a', NOW - 2 * DAY);
    assert.equal(homeCards([hungry], {}, NOW)[0].canFeed, true);
    const [fed] = homeCards([hungry], { a: feed(newRecord(hungry), NOW) }, NOW);
    assert.deepEqual([fed.canFeed, fed.mood, fed.says], [false, 'curious', 'Ich möchte etwas lernen.']);
});

test('unknown category or subject still gives a readable line, and broken entries are skipped', () => {
    const cards = homeCards([null, {}, friend('a', NOW, { category: 'moon', subject: 'music' })], {}, NOW);
    assert.equal(cards.length, 1);
    assert.equal(cards[0].kind, '');
    assert.equal(cards[0].about, 'mag Aufgaben');
});
