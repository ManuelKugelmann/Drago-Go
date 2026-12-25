// A steady flow of dragons: where few are left around the child, because it has met them or because few live there, the next one comes along after a while.
// Pure: same tile + same time => same dragons, as in spawn.js.
import { offset, tileAt } from './geo.js';
import { ZOOM, hash } from './spawn.js';

/** So many dragons shall be within these metres of the child. */
export const COMPANY = 4, COMPANY_M = 180;
/** So soon after one the next one comes, and so long it stays. */
export const EVERY_MS = 40_000, STAYS_MS = 15 * 60_000;
/** With a berry on the ground (bait.js) more come, and sooner. */
export const BAITED = { company: 6, every: 12_000 };
/** In each of these stretches of time others could come. */
const SLOT_MS = 10_000;
/** It comes from so far away, metres: seen, but not at once within reach. */
const FROM_M = [75, 135];
/** So many could come: the one that is met least is taken, and some of these places may lie in a garden. */
const CHOICES = 6;

/** Whether one is missing. away: metres from the child to every dragon that is there; last: when the last one came, ms; baited: a berry lies there. */
export const isDue = (away, now, last, baited = false) => now - last >= (baited ? BAITED.every : EVERY_MS) && away.filter((one) => one <= COMPANY_M).length < (baited ? BAITED.company : COMPANY);

/** Who could come now: spawns as those of spawn.js, in different directions. place: { lat, lon } of the child */
export function arrivalsAt(place, now, worldSeed = 0) {
    const tile = tileAt(place.lat, place.lon, ZOOM), x = Math.floor(tile.x), y = Math.floor(tile.y), slot = Math.floor(now / SLOT_MS), turn = hash(x, y, slot, worldSeed, 31) % 360;
    return Array.from({ length: CHOICES }, (_, i) => {
        const seed = hash(x, y, slot, worldSeed, 32 + i), share = (hash(seed, 41) % 1000) / 1000;
        return { id: `A-${x}-${y}-${slot}-${i}`, ...offset(place, FROM_M[0] + share * (FROM_M[1] - FROM_M[0]), (turn + (i * 360) / CHOICES) % 360), seed, roll: (hash(seed, 43) % 1000) / 1000, until: now + STAYS_MS };
    });
}

/** homes: [{ spawn, species }] of those that found a place; known: ids of species, one for every dragon the child has or sees. -> the one whose species is among them least, the first of those */
export function rarest(homes, known) {
    const many = ({ species }) => known.filter((id) => id === species.id).length;
    return homes.reduce((best, one) => (best && many(best) <= many(one) ? best : one), null);
}
