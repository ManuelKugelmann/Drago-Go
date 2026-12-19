import test from 'node:test';
import assert from 'node:assert/strict';
import { EARNS, TOP_LEVEL, earn, growthOf } from '../src/care/growth.js';
import { bookPages } from '../src/book/pages.js';
import { CATEGORIES, SPECIES } from '../src/data/dragons.js';

test('a new friend is a level 1 hatchling; five tasks make level 2', () => {
    assert.deepEqual(growthOf(0), { level: 1, progress: 0, growth: 0 });
    assert.equal(growthOf(4 * EARNS.task).level, 1);
    assert.equal(growthOf(5 * EARNS.task).level, 2);
    for (const broken of [undefined, null, NaN, -20, 'viel', Infinity]) assert.equal(growthOf(broken).level, 1);
});

test('learning counts clearly more than feeding', () => {
    assert.ok(EARNS.task >= 3 * EARNS.feed && EARNS.game >= EARNS.task);
});

test('growing never goes backwards and ends fully grown at the top level', () => {
    let last = growthOf(0);
    for (let xp = 1; xp <= 2000; xp++) {
        const now = growthOf(xp);
        assert.ok(now.level >= last.level && now.growth >= last.growth, `at ${xp}`);
        assert.ok(now.level - last.level <= 1 && now.progress >= 0 && now.progress <= 1 && now.growth <= 1);
        last = now;
    }
    assert.deepEqual(last, { level: TOP_LEVEL, progress: 1, growth: 1 });
    assert.equal(TOP_LEVEL, 10);
});

test('the top level takes weeks of regular care, not days and not months', () => {
    const perDay = 3 * EARNS.task + EARNS.game + EARNS.feed;
    const days = (level) => { let xp = 0, day = 0; while (growthOf(xp).level < level) { xp += perDay; day += 1; } return day; };
    assert.ok(days(TOP_LEVEL) >= 21 && days(TOP_LEVEL) <= 42, `${days(TOP_LEVEL)} days`);
    assert.ok(days(3) <= 4);
    // feeding alone, once every three days, never gets far
    assert.ok(growthOf(30 * EARNS.feed).level <= 2);
});

test('earning adds to one friend only and leaves the old book untouched', () => {
    const before = { a: 40 };
    const after = earn(before, 'a', 'task');
    assert.deepEqual(after, { a: 50 });
    assert.deepEqual(before, { a: 40 });
    assert.deepEqual(earn(after, 'b', 'feed'), { a: 50, b: EARNS.feed });
    assert.deepEqual(earn(undefined, 'b', 'game'), { b: EARNS.game });
    assert.deepEqual(earn({ a: NaN }, 'a', 'game'), { a: EARNS.game });
    assert.equal(earn(before, 'a', 'cheat'), before);
});

const friend = (id, species, extra = {}) => ({ id, species, name: species, category: 'ice', subject: 'math', seed: 7, since: 0, ...extra });

test('the book lists every species once, by category; an empty book knows none', () => {
    const book = bookPages([]);
    assert.equal(book.known, 0);
    assert.equal(book.total, SPECIES.length);
    assert.deepEqual(book.pages.map((page) => page.category), Object.keys(CATEGORIES));
    const entries = book.pages.flatMap((page) => page.entries);
    assert.equal(entries.length, SPECIES.length);
    assert.equal(new Set(entries.map((entry) => entry.dragon.species)).size, SPECIES.length);
    for (const entry of entries) {
        assert.equal(entry.known, false);
        assert.ok(!('name' in entry) && Number.isFinite(entry.dragon.seed) && entry.dragon.category in CATEGORIES);
    }
    assert.equal(bookPages(undefined).known, 0);
});

test('a befriended species shows its name, subject, how many joined and the furthest grown one', () => {
    const friends = [friend('a', 'frostling'), friend('b', 'frostling'), friend('c', 'glutnase', { category: 'fire' })];
    const book = bookPages(friends, { b: 300, c: 60 });
    assert.equal(book.known, 2);
    const ice = book.pages.find((page) => page.category === 'ice').entries;
    const frostling = ice.find((entry) => entry.known);
    assert.deepEqual({ name: frostling.name, subject: frostling.subject, count: frostling.count, level: frostling.level }, { name: 'Frostling', subject: 'Mathe', count: 2, level: 4 });
    assert.equal(frostling.dragon.id, 'b');
    assert.equal(ice.filter((entry) => entry.known).length, 1);
    assert.equal(book.pages.find((page) => page.category === 'fire').entries.find((entry) => entry.known).level, 2);
    // a friend of a species that no longer exists is simply not in the book
    assert.equal(bookPages([friend('x', 'gone')]).known, 0);
});
