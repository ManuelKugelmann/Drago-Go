// Which dragons of a scene are alive, and whose turn it is to be drawn anew (lively.js). Pure.
import { KEEPS_PLACE } from '../data/dragonsAlive.js';

/**
 * all: [{ id, near: the larger the nearer, seen: whether it is in sight, sleeps, hid: seconds since it was in sight last }], now: ids of those that are alive, most: so many may be.
 * Who is alive stays so as long as it is seen, or nobody in sight waits for its place: nothing goes to and fro. -> ids
 */
export function aliveOf(all, now, most) {
    const held = new Set(now), up = all.filter(({ sleeps }) => !sleeps), rank = ({ id, seen, hid }) => (seen ? 2 : 0) + (held.has(id) && (seen || hid < KEEPS_PLACE) ? 1 : 0);
    return up.filter((one) => one.seen || held.has(one.id)).sort((a, b) => rank(b) - rank(a) || b.near - a.near || (a.id < b.id ? -1 : 1)).slice(0, most).map(({ id }) => id);
}

/** wants: [{ id, near, waits: ms since it was drawn last, gap: ms it wants between two pictures }]. Who waits longest against what it wants comes first, a near one a little sooner. -> ids of those that are drawn now */
export function drawnNext(wants, most) {
    const due = ({ near, waits, gap }) => (waits / gap) * (1 + near);
    return wants.filter(({ waits, gap }) => waits >= gap).sort((a, b) => due(b) - due(a)).slice(0, most).map(({ id }) => id);
}
