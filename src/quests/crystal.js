// The ember crystal of learning, pure: it grows with every day on which something was learned, one right answer is enough, and every right answer of the day
// charges it, from its foot up. A day without never makes it smaller: it stands in ice then, and right answers crack the ice. The caller passes `now` (ms).
// Stored under the key `flame` (it was one before): { version, days: on how many something was learned, last: the last of them (dayOf in rules.js),
//     charge: right answers of that day, ice: what is left of it once cracking has begun }
import { dayOf } from './rules.js';

export const VERSION = 1;
/** Ice is never thicker, however long the child was away: so many right answers and the crystal glows again. */
export const MOST_ICE = 3;
/** From so many days on it is of the next size. */
export const SIZES = [0, 1, 3, 7, 14, 30, 60];
/** So many right answers a day charge it to its tip. */
export const FULL = 10;

const wholeNumber = (value) => (Number.isFinite(value) && value > 0 ? Math.floor(value) : 0);
const sound = (stored) => (stored?.version === VERSION
    ? { days: wholeNumber(stored.days), last: wholeNumber(stored.last), charge: Math.min(FULL, Math.max(1, wholeNumber(stored.charge))), ice: stored.ice == null ? null : Math.min(MOST_ICE, wholeNumber(stored.ice)) }
    : { days: 0, last: 0, charge: 0, ice: null });

/** How it is now. -> { days, size: 0 (there is none yet) .. 6, charge: 0 .. 1 of today, ice: 0 .. MOST_ICE, today: was something learned today? } */
export function crystalNow(stored, now) {
    const { days, last, charge, ice } = sound(stored), missed = days ? Math.max(0, dayOf(now) - last - 1) : 0, today = days > 0 && dayOf(now) <= last;
    return { days, size: SIZES.findLastIndex((from) => days >= from), charge: today ? charge / FULL : 0, ice: missed ? ice ?? Math.min(MOST_ICE, missed) : 0, today };
}

/**
 * Something was answered right. -> { state: what is stored, cracked: ice came off, grown: a day was added, full: it is charged to its tip by this very answer };
 * state is `stored` itself when nothing changed.
 */
export function learned(stored, now) {
    const { ice, today } = crystalNow(stored, now), { days, last, charge } = sound(stored), day = dayOf(now), nothing = { cracked: false, grown: false, full: false };
    if (ice > 1) return { ...nothing, state: { version: VERSION, days, last, charge, ice: ice - 1 }, cracked: true };
    if (!today) return { ...nothing, state: { version: VERSION, days: days + 1, last: day, charge: 1 }, cracked: ice > 0, grown: true };
    if (charge === FULL && last === day) return { ...nothing, state: stored };
    // a clock that was set back: nothing is added until the days have caught up, but it need not wait for ever
    const more = Math.min(FULL, charge + 1);
    return { ...nothing, state: { version: VERSION, days, last: day, charge: more }, full: more === FULL && charge < FULL };
}
