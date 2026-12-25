// Discovering the dragons' home. Pure. The stored home is { done: { [discoveryId]: lookId | true }, dug: { [discoveryId]: tasks solved } }.
// Stars are shared with the garden: `stars` here is always what is left after the garden's steps.
import { DISCOVERIES } from '../data/base.js';
import { savedFinished, savedSecrets } from '../adventure/rules.js';

/** How a way is kept that the child came upon by itself, from its other end: nobody dug it, so it cost nothing. */
const FOUND = 'found';
const discoveryOf = (id) => DISCOVERIES.find((one) => one.id === id);

/** A stored home with everything unknown or broken removed. */
export function validBase(value) {
    const done = {}, dug = {};
    for (const one of DISCOVERIES) {
        const look = value?.done?.[one.id];
        if (look === true || look === FOUND ? one.looks.length === 0 : one.looks.some((known) => known.id === look)) done[one.id] = look;
        const count = value?.dug?.[one.id];
        if (!done[one.id] && Number.isInteger(count) && count > 0) dug[one.id] = Math.min(count, one.tasks);
    }
    return { done, dug };
}

/** Stars the discoveries have cost so far. */
export const spentOnBase = (base) => DISCOVERIES.reduce((sum, one) => sum + (base.done[one.id] && base.done[one.id] !== FOUND ? one.cost : 0), 0);

/** Stars left for the home. stars: earned stars minus what the garden has cost. */
export const baseBalance = (stars, base) => Math.max(0, stars - spentOnBase(base));

/** Whether work on a discovery can go on now: not done, and everything before it is. */
export const isOpen = (base, id) => Boolean(discoveryOf(id)) && !base.done[id] && discoveryOf(id).after.every((before) => base.done[before]);

/** Tasks still to solve before the discovery is ready. */
export const tasksLeft = (base, id) => Math.max(0, (discoveryOf(id)?.tasks ?? 0) - (base.done[id] ? Infinity : base.dug[id] ?? 0));

/** The home after one more solved task for a discovery; the same home if it is not open. */
export function dig(base, id) {
    if (!isOpen(base, id) || tasksLeft(base, id) === 0) return base;
    return { done: base.done, dug: { ...base.dug, [id]: (base.dug[id] ?? 0) + 1 } };
}

/** Whether the discovery can be finished now: open, all tasks solved, enough stars, a look that exists (true for none). */
export function canDiscover(base, stars, id, look) {
    const one = discoveryOf(id);
    if (!one || !isOpen(base, id) || tasksLeft(base, id) > 0 || baseBalance(stars, base) < one.cost) return false;
    return one.looks.length === 0 ? look === true : one.looks.some((known) => known.id === look);
}

/** The home with the discovery made; the same home if that is not possible. */
export function discover(base, stars, id, look) {
    if (!canDiscover(base, stars, id, look)) return base;
    const dug = { ...base.dug };
    delete dug[id];
    return { done: { ...base.done, [id]: look }, dug };
}

/** The home when a child has come upon a way from its other end. */
export function found(base, id) {
    if (base.done[id] || discoveryOf(id)?.kind !== 'passage') return base;
    const { [id]: _, ...dug } = base.dug;
    return { done: { ...base.done, [id]: FOUND }, dug };
}

/** Which glitter crystals lie on the shelf: one true/false per adventure level, found by any dragon. */
export function keepsakes(adventure, levels) {
    const saves = adventure && typeof adventure === 'object' ? Object.values(adventure) : [];
    return levels.map((level) => saves.some((save) => savedSecrets(save)[level] === true));
}

/** Who goes along where the child chose no dragon: of `ids` the one that has finished most adventures, so the island looks as the child left it. -> id, or null while none has finished any */
export function farthest(adventure, ids, levels) {
    const done = (id) => Object.keys(savedFinished(adventure?.[id], levels)).length;
    const best = ids.reduce((most, id) => (done(id) > done(most) ? id : most), ids[0]);
    return ids.length && done(best) ? best : null;
}

/** The caverns (ids of ROOMS) that are still closed. */
export const closedRooms = (base) => new Set(DISCOVERIES.filter((one) => !base.done[one.id]).map((one) => one.room));

/** The chosen light of each discovered room: { [roomId]: colour }. */
export function roomLights(base) {
    const lights = {};
    for (const one of DISCOVERIES) {
        const look = one.looks.find((known) => known.id === base.done[one.id]);
        if (look) lights[one.room] = look.color;
    }
    return lights;
}
