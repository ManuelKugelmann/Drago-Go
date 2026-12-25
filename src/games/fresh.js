// What a game takes from a list (words, numbers, tasks) is seldom what it took last time: what came lately waits until the other part of the
// list has had its turn. Pure; games.js keeps what each game showed on the device.
import { shuffled } from '../tasks/chance.js';

/** So many things a game remembers, and so much of a list may be waiting. */
const KEEPS = 240, WAITING = 0.6;

/** seen: what this game showed so far, the latest at the end; it is written on. */
export function createFresh(seen = []) {
    const fresh = {
        seen,
        /** These were shown now. */
        saw(keys) {
            const now = new Set(keys), before = seen.filter((key) => !now.has(key));
            seen.splice(0, seen.length, ...[...before, ...now].slice(-KEEPS));
        },
        /** The list mixed, what came lately behind the rest, the latest last. */
        order(random, list, keyOf = String) {
            const lately = new Map(seen.map((key, at) => [key, at])), when = (one) => lately.get(keyOf(one)) ?? -1;
            const wait = list.filter((one) => when(one) >= 0).sort((a, b) => when(b) - when(a)).slice(0, Math.floor(list.length * WAITING)).reverse(), waits = new Set(wait);
            return [...shuffled(random, list.filter((one) => !waits.has(one))), ...wait];
        },
        /** So many of the list, in any order; they count as shown. */
        take(random, list, count, keyOf = String) {
            const taken = fresh.order(random, list, keyOf).slice(0, count);
            fresh.saw(taken.map(keyOf));
            return shuffled(random, taken);
        },
        one: (random, list, keyOf) => fresh.take(random, list, 1, keyOf)[0],
    };
    return fresh;
}
