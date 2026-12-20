import assert from 'node:assert/strict';
import { test } from 'node:test';
import { away, exploreBook, FIRST_HOUR, foundCount, foundIt, HOME_XP, LAST_HOUR, localDay, TRIP_CHANCE, TRIP_HOURS, tripFor, upToDate } from '../src/care/explore.js';
import { careState, LOW } from '../src/care/care.js';
import { DAILY, earn, grow, growthOf, leftToday } from '../src/care/growth.js';
import { discoveries, EXPLORE_TEXT, exploreLine } from '../src/data/explore.js';

const HOUR = 3600000, DAY = 24 * HOUR;
const OFFSET = -60; // an hour ahead of UTC, as in Bavaria in winter
const DAY0 = 20800; // some day
const morning = (day) => localDay(day * DAY, 0).start + OFFSET * 60000 + 8 * HOUR; // 8 o'clock, local
const friends = ['a', 'b', 'c'].map((id) => ({ id, name: id.toUpperCase(), since: 0 }));
const wellAt = (now) => Object.fromEntries(friends.map(({ id }) => [id, { fedAt: now, taskAt: now }]));

// the first days from DAY0 on which a dragon goes / nobody goes, for the three well dragons
const days = Array.from({ length: 200 }, (_, i) => DAY0 + i);
const tripOn = (day, own = friends, records = wellAt(morning(day))) => tripFor(own, records, morning(day), OFFSET);
const going = days.filter((day) => tripOn(day).friendId != null);
const GO = going[0];

test('the local day starts at the child\'s midnight', () => {
    const { day, start } = localDay(morning(DAY0), OFFSET);
    assert.equal(morning(DAY0) - start, 8 * HOUR);
    assert.equal(localDay(start - 1, OFFSET).day, day - 1);
    assert.equal(localDay(start, OFFSET).day, day);
    assert.equal(localDay(5 * DAY + 1, NaN).day, 5);
});

test('about every other day one dragon goes, in the afternoon, for a few hours', () => {
    const share = going.length / days.length * 100;
    assert.ok(Math.abs(share - TRIP_CHANCE) < 12, `${share} % of the days`);
    const who = new Set();
    for (const day of going) {
        const trip = tripOn(day), { start } = localDay(morning(day), OFFSET);
        const hour = (trip.from - start) / HOUR;
        assert.ok(Number.isInteger(hour) && hour >= FIRST_HOUR && hour <= LAST_HOUR, `starts at ${hour}`);
        assert.equal(trip.until - trip.from, TRIP_HOURS * HOUR);
        assert.ok(trip.until - start <= 20 * HOUR, 'home before the evening');
        assert.equal(trip.back, null);
        who.add(trip.friendId);
    }
    assert.deepEqual([...who].sort(), ['a', 'b', 'c'], 'every dragon gets its turn');
});

test('the same day gives the same trip, whenever and in whatever order it is asked', () => {
    const records = wellAt(morning(GO));
    const first = tripFor(friends, records, morning(GO), OFFSET);
    assert.deepEqual(tripFor([...friends].reverse(), records, morning(GO) + 2 * HOUR, OFFSET), first);
});

test('nobody goes: a single dragon, no dragon well enough, or the time is already over', () => {
    assert.equal(tripOn(GO, friends.slice(0, 1)).friendId, null);
    const hungry = Object.fromEntries(friends.map(({ id }) => [id, { fedAt: morning(GO) - 2 * DAY, taskAt: morning(GO) }]));
    assert.equal(tripOn(GO, friends, hungry).friendId, null);
    assert.equal(tripOn(GO, friends, {}).friendId, null, 'no care record, no trip');
    const late = localDay(morning(GO), OFFSET).start + 23 * HOUR;
    assert.equal(tripFor(friends, wellAt(morning(GO)), late, OFFSET).friendId, null);
    assert.equal(tripOn(GO, []).friendId, null);
    assert.equal(tripOn(GO, null, null).friendId, null);
});

test('only a dragon that is still well when it comes home goes', () => {
    const now = morning(GO);
    const records = wellAt(now);
    const first = tripFor(friends, records, now, OFFSET).friendId;
    records[first] = { fedAt: now - 1.4 * DAY, taskAt: now }; // well now, asking for food by the evening
    const trip = tripFor(friends, records, now, OFFSET);
    assert.notEqual(trip.friendId, first);
    assert.notEqual(trip.friendId, null);
    const state = careState(records[trip.friendId], trip.until);
    assert.ok(state.food >= LOW && state.learning >= LOW);
});

test('the day\'s trip is decided once and kept, also when care or the friends change later', () => {
    const now = morning(GO), records = wellAt(now);
    const { book, home } = upToDate(null, friends, records, now, OFFSET);
    assert.equal(home, null);
    assert.equal(book.trip.day, localDay(now, OFFSET).day);
    const later = upToDate(book, [...friends, { id: 'd', since: 0 }], {}, now + HOUR, OFFSET);
    assert.deepEqual(later.book, book);
    // a day on which nobody goes is kept as well
    const quiet = days.find((day) => tripOn(day).friendId == null);
    const none = upToDate(null, friends, wellAt(morning(quiet)), morning(quiet), OFFSET).book;
    assert.equal(none.trip.friendId, null);
    assert.deepEqual(upToDate(none, friends, wellAt(morning(quiet)), morning(quiet) + 5 * HOUR, OFFSET).book, none);
    assert.equal(away(none, morning(quiet) + 6 * HOUR), null);
});

test('a dragon is away only during its trip, and at most one at a time', () => {
    const { book } = upToDate(null, friends, wellAt(morning(GO)), morning(GO), OFFSET);
    const { from, until, friendId } = book.trip;
    assert.equal(away(book, from - 1), null);
    assert.deepEqual(away(book, from), { friendId, until });
    assert.deepEqual(away(book, until - 1), { friendId, until });
    assert.equal(away(book, until), null);
    assert.equal(away(null, from), null);
    assert.equal(away({ trip: 'broken' }, from), null);
});

test('found: the dragon is home at once and has one more discovery – exactly once', () => {
    const { book } = upToDate(null, friends, wellAt(morning(GO)), morning(GO), OFFSET);
    const id = book.trip.friendId, during = book.trip.from + HOUR;
    const other = friends.find((friend) => friend.id !== id).id;
    assert.equal(foundIt(book, other).found, false, 'a dragon that is not away');
    const once = foundIt(book, id);
    assert.equal(once.found, true);
    assert.equal(once.book.trip.back, 'found');
    assert.equal(foundCount(once.book, id), 1);
    assert.equal(away(once.book, during), null, 'home at once');
    const twice = foundIt(once.book, id);
    assert.equal(twice.found, false);
    assert.deepEqual(twice.book, once.book);
    // it does not set off again the same day, and coming home by itself is not counted on top
    const evening = upToDate(once.book, friends, wellAt(morning(GO)), book.trip.until + HOUR, OFFSET);
    assert.equal(evening.home, null);
    assert.deepEqual(evening.book, once.book);
});

test('not found: it comes home by itself when the time is up, once, also days later', () => {
    const { book } = upToDate(null, friends, wellAt(morning(GO)), morning(GO), OFFSET);
    const id = book.trip.friendId;
    const during = upToDate(book, friends, wellAt(morning(GO)), book.trip.from + HOUR, OFFSET);
    assert.equal(during.home, null);
    const after = upToDate(book, friends, wellAt(morning(GO)), book.trip.until, OFFSET);
    assert.equal(after.home, id);
    assert.equal(after.book.trip.back, 'home');
    assert.equal(foundCount(after.book, id), 0);
    assert.equal(upToDate(after.book, friends, wellAt(morning(GO)), book.trip.until + HOUR, OFFSET).home, null, 'only once');
    assert.equal(foundIt(after.book, id).found, false, 'home already');
    // the app was closed for three days: the dragon is home, and the new day has its own trip
    const next = upToDate(book, friends, wellAt(morning(GO + 3)), morning(GO + 3), OFFSET);
    assert.equal(next.home, id);
    assert.equal(next.book.trip.day, localDay(morning(GO + 3), OFFSET).day);
    assert.equal(next.book.trip.back, null);
});

test('found wins while the trip is not settled, even when its time ran out during the meeting', () => {
    const { book } = upToDate(null, friends, wellAt(morning(GO)), morning(GO), OFFSET);
    const late = foundIt(book, book.trip.friendId); // nothing looked at the book since the meeting began
    assert.equal(late.found, true);
    assert.equal(upToDate(late.book, friends, wellAt(morning(GO)), book.trip.until + HOUR, OFFSET).home, null);
});

test('a clock set back keeps the stored day; a broken book starts fresh and keeps sound counts', () => {
    const { book } = upToDate(null, friends, wellAt(morning(GO)), morning(GO), OFFSET);
    const back = upToDate(book, friends, wellAt(morning(GO - 2)), morning(GO - 2), OFFSET);
    assert.equal(back.book.trip.day, book.trip.day);
    assert.deepEqual(exploreBook({ trip: { day: 'x' }, found: { a: 2, b: -1, c: 'many' } }), { trip: null, found: { a: 2 } });
    assert.deepEqual(exploreBook(undefined), { trip: null, found: {} });
});

test('coming home gives experience on top of the day\'s growth; found gives clearly more', () => {
    assert.ok(HOME_XP.found >= 3 * HOME_XP.home && HOME_XP.home > 0);
    const now = morning(GO);
    let book = {};
    for (let i = 0; i < 10; i++) book = earn(book, 'a', 'task', now);
    assert.equal(leftToday(book, 'a', now), 0);
    const full = book.a.xp;
    book = grow(book, 'a', HOME_XP.found);
    assert.equal(book.a.xp, full + HOME_XP.found);
    assert.equal(leftToday(book, 'a', now), 0, 'the day\'s share is untouched');
    assert.equal(book.a.today, DAILY);
    assert.equal(grow(book, 'a', 0), book);
    assert.equal(grow(book, 'a', -5), book);
    assert.equal(growthOf(grow({}, 'new', 60).new).level, 2);
    // a dragon that only comes home still grows a little the same day it could grow normally
    const fresh = grow({}, 'b', HOME_XP.home);
    assert.equal(leftToday(fresh, 'b', now), DAILY);
});

test('the lines name the dragon and count discoveries', () => {
    for (const key of Object.keys(EXPLORE_TEXT)) assert.ok(EXPLORE_TEXT[key].length <= 90, key);
    assert.equal(exploreLine('away', 'Fino'), 'Fino ist auf Entdeckungsreise und lernt etwas Neues.');
    assert.ok(!exploreLine('found', 'Fino').includes('{'));
    assert.equal(discoveries(1), '1 Entdeckung');
    assert.equal(discoveries(4), '4 Entdeckungen');
});
