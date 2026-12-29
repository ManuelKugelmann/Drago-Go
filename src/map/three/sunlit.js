// How far the day has sunk into the night, by the sun over the middle of Bavaria (never by where the child is), and everything that is known for day, dusk and night as something in between. Pure.
import { sunAt } from './sun.js';

const MIDDLE = [48.95, 11.4];
/** Degrees over the horizon: from HIGH on it is day, between the two GOLDEN ones wholly dusk, from DEEP on night. */
const HIGH = 6, GOLDEN = [0, -1.5], DEEP = -8;
const STEPS = 40; // from one to the next: such a step changes a colour by less than a fiftieth, and in spring there is a new one about every minute
const NAMES = ['day', 'dusk', 'night'];
/** The light that leaves everything as it is painted: what "no light" (null) is mixed as. */
export const PLAIN = [1, 1, 1, 0];

const share = (from, to, value) => { const t = Math.max(0, Math.min(1, (value - from) / (to - from))); return t * t * (3 - 2 * t); };

/** at: ms since 1970. -> 0 is day, 1 dusk, 2 night, in steps of 1 / 40; mornings are evenings that go back */
export function darkAt(at) {
    const { height } = sunAt(at, ...MIDDLE);
    return Math.round((share(HIGH, GOLDEN[0], height) + share(GOLDEN[1], DEEP, height)) * STEPS) / STEPS;
}

/** dark: of darkAt(), or one of the three names, as in all functions that light something. -> 'day', 'dusk' or 'night', whichever is nearer: for all that can only be one of them (words, paintings, who is awake) */
export const nameOf = (dark) => (typeof dark === 'string' ? dark : NAMES[Math.min(2, Math.floor(dark + 0.5))]);

const numbers = (value) => Array.isArray(value) && value.every((one) => typeof one === 'number');

/**
 * Something between two of a kind, share 0..1. Numbers and lists of numbers glide (one a number short has a 0 there, null beside a list is PLAIN), and so do
 * all parts of an object, one by one; anything else, as names, texts, pictures and yes or no, changes at one half.
 */
export function mix(from, to, share) {
    if (from === to) return from;
    if (typeof from === 'number' && typeof to === 'number') return from + (to - from) * share;
    if ((numbers(from) || numbers(to)) && (numbers(from) || from === null) && (numbers(to) || to === null)) {
        const [a, b] = [from ?? PLAIN, to ?? PLAIN];
        return Array.from({ length: Math.max(a.length, b.length) }, (_, i) => mix(a[i] ?? 0, b[i] ?? 0, share));
    }
    if (from?.constructor === Object && to?.constructor === Object) {
        return Object.fromEntries([...new Set([...Object.keys(from), ...Object.keys(to)])].map((key) => [key, mix(from[key], to[key], share)]));
    }
    return share < 0.5 ? from : to;
}

/** dark: of darkAt(), or one of the three names. byName(name) -> what there is at 'day', 'dusk' and 'night'. -> just that at each of the three, and what lies between two of them elsewhere */
export function blend(dark, byName) {
    if (typeof dark === 'string') return byName(dark);
    const first = Math.min(2, Math.floor(dark)), beyond = dark - first;
    return beyond ? mix(byName(NAMES[first]), byName(NAMES[first + 1]), beyond) : byName(NAMES[first]);
}
