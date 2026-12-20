// Dragons take little walks on their own, to a free place in another cavern on their floor, and home again.
// Pure: who walks where next. Chance comes from the injected `random`.
import { pick } from '../tasks/chance.js';

export const WALK_SPEED = 70; // scene units a second
export const AWAY_AT_ONCE = 2; // more dragons than this are never away from their places

/** Seconds a walk from x to x takes. */
export const walkSeconds = (from, to) => Math.max(0.8, Math.abs(to - from) / WALK_SPEED);

/**
 * layout: from baseLayout. away: Map id -> { x, room } of dragons that stand somewhere else than their place.
 * staying: ids that do not walk now (the chosen dragon, sick ones – they rest).
 * -> { id, x, room, home: true when it walks back to its own place } or null when nobody can go anywhere.
 */
export function nextWalk(layout, away, staying, random) {
    const walkers = layout.places.filter((place) => !staying.has(place.id));
    const back = walkers.filter((place) => away.has(place.id));
    const fresh = walkers.filter((place) => !away.has(place.id));
    const home = (place) => ({ id: place.id, x: place.x, room: place.room, home: true });
    if (back.length >= AWAY_AT_ONCE || (back.length && random() < 0.5)) return home(pick(random, back));

    // places somebody stands on or will come back to are taken
    const taken = new Set([...layout.places.map((place) => place.x), ...[...away.values()].map((spot) => spot.x)]);
    const trips = fresh.flatMap((place) => layout.rooms
        .filter((room) => !room.closed && room.floor === place.floor && room.id !== place.room)
        .flatMap((room) => room.slots.filter((x) => !taken.has(x)).map((x) => ({ id: place.id, x, room: room.id, home: false }))));
    if (trips.length) return pick(random, trips);
    return back.length ? home(pick(random, back)) : null;
}

/** Where everybody stands right now: the places, with the walkers where they went. For dropping a berry on a dragon. */
export const standing = (layout, away) => layout.places.map((place) => (away.has(place.id) ? { ...place, x: away.get(place.id).x } : place));
