// The exploring dragons on the device: reads and writes the `explore` book (rules in explore.js) and gives
// the experience for coming home (growth.js).
import { load, update } from '../storage/storage.js';
import { explored, newRecord } from './care.js';
import { away, foundIt, HOME_XP, upToDate } from './explore.js';
import { grow } from './growth.js';

const offsetAt = (now) => new Date(now).getTimezoneOffset();

/** It has seen something of the world. */
const sawTheWorld = (friendId, now) => update('care', {}, (all) => ({ ...all, [friendId]: explored(all[friendId] ?? newRecord({ since: now }), now) }));

/**
 * Brings the book up to `now` and says who is away. A dragon whose time ran out while nobody looked comes
 * home here, with its small gift.
 * friends: the child's dragons; records: their care records ({ [friendId]: record }).
 * -> [{ friend, until }] – empty, or the one dragon that is away right now
 */
export async function awayNow(friends, records, now = Date.now()) {
    let cameHome = null;
    const book = await update('explore', null, (stored) => {
        const result = upToDate(stored, friends, records, now, offsetAt(now));
        cameHome = result.home;
        return result.book;
    });
    if (cameHome != null) await Promise.all([update('growth', {}, (all) => grow(all, cameHome, HOME_XP.home)), sawTheWorld(cameHome, now)]);
    const trip = away(book, now);
    const friend = trip && (friends ?? []).find((each) => each.id === trip.friendId);
    return friend ? [{ friend, until: trip.until }] : [];
}

/**
 * A dragon is back. found: the child met it and solved its tasks – it comes home at once, has learned
 * something (HOME_XP.found) and has one more discovery. Without `found` nothing happens here: a dragon whose
 * time is up comes home through awayNow. Safe to call twice.
 * -> { found: whether this call brought it home, xp: experience given }
 */
export async function cameBack(friendId, { found = false } = {}) {
    if (!found) return { found: false, xp: 0 };
    let brought = false;
    await update('explore', null, (stored) => {
        const result = foundIt(stored, friendId);
        brought = result.found;
        return result.book;
    });
    if (!brought) return { found: false, xp: 0 };
    await Promise.all([update('growth', {}, (all) => grow(all, friendId, HOME_XP.found)), sawTheWorld(friendId, Date.now())]);
    return { found: true, xp: HOME_XP.found };
}

/** Who is away right now, for screens that only show it: -> friendId or null. Changes nothing. */
export async function awayId(now = Date.now()) {
    return away(await load('explore', null), now)?.friendId ?? null;
}
