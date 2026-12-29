// A steady flow of dragons: where few are left around the child, because it has met them or because few live there, the next one comes along after a while.
// Pure: same tile + same time => same dragons, as in spawn.js.
import { offset, tileAt } from './geo.js';
import { ZOOM, hash } from './spawn.js';

/** So long one stays. */
export const STAYS_MS = 15 * 60_000;
/** So many dragons (company) shall be within these metres of the child, and so soon after one the next one comes. */
export const USUAL = { company: 4, metres: 180, every: 40_000 };
/** With a berry on the ground (bait.js) more come, and sooner. */
export const BAITED = { company: 6, metres: 180, every: 12_000 };
/** A child without a dragon has one close by from the start: it comes from so near (from, metres). */
export const FIRST = { company: 1, metres: 90, every: 40_000, from: [45, 70] };
/** In each of these stretches of time others could come. */
const SLOT_MS = 10_000;
/** It comes from so far away, metres: seen, but not at once within reach. */
const FROM_M = [75, 135];
/** So many could come: the one that is met least is taken, and some of these places may lie in a garden. */
const CHOICES = 6;

/** Whether one is missing. away: metres from the child to every dragon that is there; last: when the last one came, ms (0: none yet); wish: USUAL, BAITED or FIRST */
export const isDue = (away, now, last, { company, metres, every } = USUAL) => now - last >= every && away.filter((one) => one <= metres).length < company;

/** Who could come now: spawns as those of spawn.js, in different directions. place: { lat, lon } of the child; from: metres, the nearest and the farthest */
export function arrivalsAt(place, now, from = FROM_M) {
    const tile = tileAt(place.lat, place.lon, ZOOM), x = Math.floor(tile.x), y = Math.floor(tile.y), slot = Math.floor(now / SLOT_MS), turn = hash(x, y, slot, 0, 31) % 360;
    return Array.from({ length: CHOICES }, (_, i) => {
        const seed = hash(x, y, slot, 0, 32 + i), share = (hash(seed, 41) % 1000) / 1000;
        return { id: `A-${x}-${y}-${slot}-${from[0]}-${i}`, ...offset(place, from[0] + share * (from[1] - from[0]), (turn + (i * 360) / CHOICES) % 360), seed, roll: (hash(seed, 43) % 1000) / 1000, until: now + STAYS_MS };
    });
}

/** homes: [{ spawn, species }] of those that found a place; known: ids of species, one for every dragon the child has or sees. -> the one whose species is among them least, the first of those */
export function rarest(homes, known) {
    const many = ({ species }) => known.filter((id) => id === species.id).length;
    return homes.reduce((best, one) => (best && many(best) <= many(one) ? best : one), null);
}
