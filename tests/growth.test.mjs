import test from 'node:test';
import assert from 'node:assert/strict';
import { growthText } from '../src/data/base.js';
import { EARNS, OLD_FROM, OLDEST, TOP_LEVEL, earn, growthOf } from '../src/care/growth.js';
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

test('a grown dragon stays as it is for some 2000 tasks and is very old after some 10 000, at the same level', () => {
    assert.ok(OLD_FROM / EARNS.task >= 2000 && OLDEST / EARNS.task >= 10000);
    for (const xp of [1220, OLD_FROM]) assert.equal(growthOf({ xp }).growth, 1);
    for (let xp = 0, last = 0; xp <= OLDEST * 1.2; xp += 500) { const { growth } = growthOf({ xp }); assert.ok(growth >= last && growth <= 2, `${xp}`); last = growth; }
    assert.equal(growthOf({ xp: (OLD_FROM + OLDEST) / 2 }).growth, 1.5);
    assert.deepEqual(growthOf({ xp: OLDEST * 9 }), { level: TOP_LEVEL, progress: 1, tasksLeft: 0, growth: 2 });
});

test('a child may practise with one dragon all day: every task counts, and some 120 of them make it grown up', () => {
    let all = {}, tasks = 0;
    while (growthOf(all.a).level < TOP_LEVEL) { all = earn(all, 'a', 'task'); tasks += 1; }
    assert.ok(tasks > 100 && tasks < 140, `${tasks}`);
    let fed = {};
    for (let i = 0; i < 40; i++) fed = earn(fed, 'a', 'feed');
    assert.ok(growthOf(fed.a).level <= 2, 'feeding alone gets nowhere fast');
});

test('earning adds to one friend only and leaves the old book alone', () => {
    const before = { a: { xp: 40, day: 20000, today: 40 } };
    assert.deepEqual(earn(before, 'a', 'task').a, { xp: 50 });
    assert.deepEqual(before.a, { xp: 40, day: 20000, today: 40 });
    assert.deepEqual(earn(before, 'b', 'feed'), { ...before, b: { xp: EARNS.feed } });
    assert.deepEqual(earn(undefined, 'b', 'game'), { b: { xp: EARNS.game } });
    assert.deepEqual(earn({ a: { xp: NaN } }, 'a', 'game').a, { xp: EARNS.game });
    assert.equal(earn(before, 'a', 'cheat'), before);
    assert.equal(earn({}, 'c', 'island').c.xp, EARNS.island);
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
