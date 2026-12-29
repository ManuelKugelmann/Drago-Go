// The flame of learning, pure: it grows with every day on which something was learned, one right answer is enough. A day without never makes it smaller:
// it stands in ice then, and right answers crack the ice. The caller passes `now` (ms). Stored under the key `flame`:
//     { version, days: on how many something was learned, last: the last of them (dayOf in rules.js), ice: what is left of it once cracking has begun }
import { dayOf } from './rules.js';

export const VERSION = 1;
/** Ice is never thicker, however long the child was away: so many right answers and the flame burns again. */
export const MOST_ICE = 3;
/** From so many days on it is of the next size. */
export const SIZES = [0, 1, 3, 7, 14, 30, 60];

const wholeNumber = (value) => (Number.isFinite(value) && value > 0 ? Math.floor(value) : 0);
const sound = (stored) => (stored?.version === VERSION ? { days: wholeNumber(stored.days), last: wholeNumber(stored.last), ice: stored.ice == null ? null : Math.min(MOST_ICE, wholeNumber(stored.ice)) } : { days: 0, last: 0, ice: null });

/** How it burns now. -> { days, size: 0 (only embers) .. 6, ice: 0 .. MOST_ICE, today: was something learned today? } */
export function flameNow(stored, now) {
    const { days, last, ice } = sound(stored), missed = days ? Math.max(0, dayOf(now) - last - 1) : 0;
    return { days, size: SIZES.findLastIndex((from) => days >= from), ice: missed ? ice ?? Math.min(MOST_ICE, missed) : 0, today: days > 0 && dayOf(now) <= last };
}

/** Something was answered right. -> { state: what is stored, cracked: ice came off, grown: a day was added } ; state is `stored` itself when nothing changed. */
export function learned(stored, now) {
    const { days, ice, today } = flameNow(stored, now), { last } = sound(stored);
    if (ice > 1) return { state: { version: VERSION, days, last, ice: ice - 1 }, cracked: true, grown: false };
    // a clock that was set back: nothing is added until the days have caught up, but it need not wait for ever
    if (today) return dayOf(now) < last ? { state: { version: VERSION, days, last: dayOf(now) }, cracked: false, grown: false } : { state: stored, cracked: false, grown: false };
    return { state: { version: VERSION, days: days + 1, last: dayOf(now) }, cracked: ice > 0, grown: true };
}
