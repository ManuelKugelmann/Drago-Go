// A dragon of the child's own goes exploring now and then, to learn something new. Pure: the caller passes
// `now` (ms timestamp) and `offset` (minutes, as Date#getTimezoneOffset gives it), so the trip falls into the
// child's own afternoon. Nothing is ever lost: found by the child the dragon comes home at once and has grown;
// not found, it comes home by itself when the time is up, with a little something.
//
// The day's trip is decided once, the first time it is asked for, and stored – so feeding a dragon or making
// a new friend later the same day does not change who is away. Stored under the key `explore` as
//     { trip: { day, friendId | null, from, until, back: null | 'found' | 'home' } | null, found: { [friendId]: count } }
// `friendId: null` means: nobody goes today. Only times and ids are stored, never a place.
import { careState, LOW } from './care.js';

const HOUR = 60 * 60 * 1000, DAY = 24 * HOUR;

/** On how many days out of a hundred a dragon sets off (when one may): about every other day. */
export const TRIP_CHANCE = 50;
/** A trip starts at a full hour from FIRST_HOUR to LAST_HOUR (local time) and lasts TRIP_HOURS. */
export const FIRST_HOUR = 11;
export const LAST_HOUR = 15;
export const TRIP_HOURS = 4;
/** Experience for coming home: found by the child, or by itself. Given on top of the day's growth (growth.js). */
export const HOME_XP = { found: 25, home: 5 };

const count = (number) => (Number.isInteger(number) && number > 0 ? number : 0);

// A small stable number from text, 0..2^32-1 (FNV-1a).
function hash(text) {
    let value = 2166136261;
    for (let i = 0; i < text.length; i++) value = Math.imul(value ^ text.charCodeAt(i), 16777619);
    return value >>> 0;
}

/** The child's own day at `now`: -> { day (a running number), start (ms of its midnight) }. */
export function localDay(now, offset = 0) {
    const shift = (Number.isFinite(offset) ? offset : 0) * 60 * 1000;
    const day = Math.floor((now - shift) / DAY);
    return { day, start: day * DAY + shift };
}

/** The stored book in a sound shape, whatever was stored. */
export function exploreBook(stored) {
    const trip = stored?.trip && Number.isInteger(stored.trip.day) ? stored.trip : null;
    const found = {};
    for (const [id, number] of Object.entries(stored?.found ?? {})) if (count(number)) found[id] = number;
    return { trip, found };
}

// A dragon may go when it is still well at the end of the trip: neither sick nor asking for anything.
function mayGo(record, until) {
    if (!record) return false;
    const state = careState(record, until);
    return state.food >= LOW && state.learning >= LOW;
}

/**
 * The trip of the day of `now`, decided from the friends and their care records ({ [friendId]: record }).
 * Nobody goes when: the day's luck says no, the child has only one dragon, no dragon is well enough,
 * or the trip's time is already over.
 */
export function tripFor(friends, records, now, offset = 0) {
    const { day, start } = localDay(now, offset);
    const nobody = { day, friendId: null, from: 0, until: 0, back: null };
    const own = friends ?? [];
    if (own.length < 2 || hash(`trip ${day}`) % 100 >= TRIP_CHANCE) return nobody;
    const from = start + (FIRST_HOUR + hash(`hour ${day}`) % (LAST_HOUR - FIRST_HOUR + 1)) * HOUR;
    const until = from + TRIP_HOURS * HOUR;
    if (now >= until) return nobody;
    const able = own.filter((friend) => mayGo(records?.[friend.id], until));
    if (able.length === 0) return nobody;
    const order = (friend) => hash(`${day} ${friend.id}`);
    const [goes] = [...able].sort((a, b) => order(a) - order(b) || String(a.id).localeCompare(String(b.id)));
    return { day, friendId: goes.id, from, until, back: null };
}

/**
 * The book for `now`: a trip whose time is up is settled (the dragon came home by itself), and the trip of a
 * new day is decided. -> { book, home: the id of a dragon that just came home by itself, or null }
 * Call it before anything else looks at the book.
 */
export function upToDate(stored, friends, records, now, offset = 0) {
    let book = exploreBook(stored), home = null;
    const { day } = localDay(now, offset);
    const open = book.trip?.friendId != null && !book.trip.back;
    if (open && (now >= book.trip.until || book.trip.day !== day)) {
        home = book.trip.friendId;
        book = { ...book, trip: { ...book.trip, back: 'home' } };
    }
    // a clock set back to an earlier day keeps the stored day, like care.js treats it as "just now"
    if (!book.trip || book.trip.day < day) book = { ...book, trip: tripFor(friends, records, now, offset) };
    return { book, home };
}

/** Who is away at `now`: -> { friendId, until } or null. */
export function away(book, now) {
    const trip = exploreBook(book).trip;
    if (!trip || trip.friendId == null || trip.back) return null;
    return now >= trip.from && now < trip.until ? { friendId: trip.friendId, until: trip.until } : null;
}

/**
 * The child found the dragon and solved its tasks: it comes home at once. Counts once – a second call, or a
 * call for a dragon that is not away, changes nothing. A trip that was not settled yet still counts as found,
 * even when its time ran out during the meeting. -> { book, found: whether this call brought it home }
 */
export function foundIt(stored, friendId) {
    const book = exploreBook(stored);
    if (!book.trip || book.trip.friendId == null || book.trip.friendId !== friendId || book.trip.back) return { book, found: false };
    return { book: { trip: { ...book.trip, back: 'found' }, found: { ...book.found, [friendId]: count(book.found[friendId]) + 1 } }, found: true };
}

/** How many times a dragon was found on its trips ("Entdeckungen"). */
export const foundCount = (book, friendId) => count(exploreBook(book).found[friendId]);
