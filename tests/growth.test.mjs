import test from 'node:test';
import assert from 'node:assert/strict';
import { growthText } from '../src/data/base.js';
import { EARNS, DAILY, TOP_LEVEL, earn, leftToday, growthOf } from '../src/care/growth.js';
import { bookPages } from '../src/book/pages.js';
import { CATEGORIES, SPECIES } from '../src/data/dragons.js';

test('a new friend is a level 1 hatchling; five tasks make level 2', () => {
    assert.deepEqual(growthOf(undefined), { level: 1, progress: 0, tasksLeft: 5, growth: 0 });
    assert.equal(growthOf({ xp: 4 * EARNS.task }).level, 1);
    assert.equal(growthOf({ xp: 5 * EARNS.task }).level, 2);
    for (const broken of [null, NaN, -20, 'viel', {}, { xp: NaN }, { xp: -5 }, { xp: Infinity }, { xp: 'viel' }]) assert.equal(growthOf(broken).level, 1);
});

test('learning counts clearly more than feeding', () => {
    assert.ok(EARNS.task >= 3 * EARNS.feed && EARNS.game >= EARNS.task);
});

test('growing never goes backwards and ends fully grown at the top level', () => {
    let last = growthOf({ xp: 0 });
    for (let xp = 1; xp <= 2000; xp++) {
        const now = growthOf({ xp });
        assert.ok(now.level >= last.level && now.growth >= last.growth, `at ${xp}`);
        assert.ok(now.level - last.level <= 1 && now.progress >= 0 && now.progress <= 1 && now.growth <= 1);
        last = now;
    }
    assert.deepEqual(last, { level: TOP_LEVEL, progress: 1, tasksLeft: 0, growth: 1 });
    assert.equal(TOP_LEVEL, 10);
});

const DAY = 24 * 60 * 60 * 1000;
const NOON = 20000 * DAY + DAY / 2;

test('the top level takes weeks: a dragon grows only so much in one day, however much the child plays', () => {
    const daysTo = (level, perDay) => {
        let all = {};
        for (let day = 0; day < 400; day++) {
            for (const what of perDay) all = earn(all, 'a', what, NOON + day * DAY);
            if (growthOf(all.a).level >= level) return day + 1;
        }
        return Infinity;
    };
    const regular = ['task', 'task', 'task', 'game', 'feed'];
    const endless = Array.from({ length: 200 }, () => 'game');
    assert.ok(daysTo(TOP_LEVEL, regular) >= 21 && daysTo(TOP_LEVEL, regular) <= 35, daysTo(TOP_LEVEL, regular) + ' days of regular care');
    assert.ok(daysTo(TOP_LEVEL, endless) >= 21, daysTo(TOP_LEVEL, endless) + ' days of endless play');
    assert.equal(daysTo(2, ['task', 'task', 'task', 'task', 'task']), 1);
    assert.ok(daysTo(3, regular) <= 4);
    assert.ok(daysTo(3, ['feed']) > 40); // feeding alone gets nowhere fast
});

test('earning adds to one friend only, stops at the day\'s limit and starts again the next day', () => {
    const before = { a: { xp: 40, day: 20000, today: 40 } };
    const after = earn(before, 'a', 'task', NOON);
    assert.deepEqual(after.a, { xp: 50, day: 20000, today: 50 });
    assert.deepEqual(before.a, { xp: 40, day: 20000, today: 40 });
    assert.equal(leftToday(after, 'a', NOON), DAILY - 50);
    const full = earn(after, 'a', 'game', NOON); // only what is left of today counts
    assert.deepEqual(full.a, { xp: 60, day: 20000, today: DAILY });
    assert.equal(leftToday(full, 'a', NOON), 0);
    assert.equal(earn(full, 'a', 'task', NOON + 1000), full);
    assert.equal(leftToday(full, 'a', NOON + DAY), DAILY);
    assert.deepEqual(earn(full, 'a', 'feed', NOON + DAY).a, { xp: 60 + EARNS.feed, day: 20001, today: EARNS.feed });
    assert.deepEqual(earn(full, 'b', 'feed', NOON).b, { xp: EARNS.feed, day: 20000, today: EARNS.feed });
    assert.deepEqual(earn(undefined, 'b', 'game', NOON), { b: { xp: EARNS.game, day: 20000, today: EARNS.game } });
    assert.deepEqual(earn({ a: { xp: NaN, day: 'x', today: -3 } }, 'a', 'game', NOON).a, { xp: EARNS.game, day: 20000, today: EARNS.game });
    assert.equal(earn(before, 'a', 'cheat', NOON), before);
    assert.equal(earn({}, 'c', 'island', NOON).c.xp, EARNS.island);
    assert.ok(EARNS.island <= DAILY / 2); // an island leaves room for the day's other care
    assert.equal(leftToday({}, 'nobody', NOON), DAILY);
});

const friend = (id, species, extra = {}) => ({ id, species, name: species, category: 'ice', subject: 'math', seed: 7, since: 0, ...extra });

const knownIn = (book) => book.pages.flatMap((page) => page.entries).filter((entry) => entry.known).length;

test('the book lists every species once, by category; an empty book knows none', () => {
    const book = bookPages([]);
    assert.equal(knownIn(book), 0);
    assert.deepEqual(book.pages.map((page) => page.category), Object.keys(CATEGORIES));
    assert.ok(book.pages.every((page) => page.can.startsWith(page.name)), 'every page says what its kind of dragon is good at');
    const entries = book.pages.flatMap((page) => page.entries);
    assert.equal(entries.length, SPECIES.length);
    assert.equal(new Set(entries.map((entry) => entry.dragon.species)).size, SPECIES.length);
    for (const entry of entries) {
        assert.equal(entry.known, false);
        assert.ok(!('name' in entry) && Number.isFinite(entry.dragon.seed) && entry.dragon.category in CATEGORIES);
    }
    assert.equal(knownIn(bookPages(undefined)), 0);
});

test('a befriended species shows its name, subject, how many joined and the furthest grown one', () => {
    const friends = [friend('a', 'frostling'), friend('b', 'frostling'), friend('c', 'glutnase', { category: 'fire' })];
    const book = bookPages(friends, { b: { xp: 300 }, c: { xp: 60 } });
    assert.equal(knownIn(book), 2);
    const ice = book.pages.find((page) => page.category === 'ice').entries;
    const frostling = ice.find((entry) => entry.known);
    assert.deepEqual({ name: frostling.name, subject: frostling.subject, count: frostling.count, level: frostling.level }, { name: 'Frostling', subject: 'Mathe', count: 2, level: 4 });
    assert.equal(frostling.dragon.id, 'b');
    assert.equal(ice.filter((entry) => entry.known).length, 1);
    assert.equal(book.pages.find((page) => page.category === 'fire').entries.find((entry) => entry.known).level, 2);
    // a friend of a species that no longer exists is simply not in the book
    assert.equal(knownIn(bookPages([friend('x', 'gone')])), 0);
});

test('the book counts the glitter crystals of the friend who found the most', () => {
    const friends = [friend('a', 'frostling'), friend('b', 'frostling'), friend('c', 'glutnase', { category: 'fire' })];
    const adventure = { a: { version: 2, count: 3, states: {}, secrets: { sea: true, cavern: true, gone: true } }, b: { version: 2, count: 1, states: {}, secrets: { sea: true } } };
    const book = bookPages(friends, {}, adventure);
    assert.ok(book.crystals >= 4);
    const known = book.pages.flatMap((page) => page.entries).filter((entry) => entry.known);
    assert.deepEqual(known.map((entry) => [entry.name, entry.crystals]).sort(), [['Frostling', 2], ['Glutnase', 0]]);
    assert.equal(bookPages(friends).pages.flatMap((page) => page.entries).find((entry) => entry.known).crystals, 0);
});

test('a dragon knows how many tasks are missing to its next level', () => {
    assert.equal(growthOf({ xp: 1 }).tasksLeft, 5);
    assert.equal(growthOf({ xp: 49 }).tasksLeft, 1);
    assert.equal(growthOf({ xp: 50 }).tasksLeft, 9);
    assert.equal(growthOf({ xp: 99999 }).tasksLeft, 0);
    assert.equal(growthText(1, 1), 'Noch 1 Aufgabe, dann wachse ich: Stufe 2!');
    assert.equal(growthText(3, 4), 'Noch 4 Aufgaben, dann wachse ich: Stufe 4!');
    assert.ok(!growthText(10, 0).includes('Stufe'));
});
