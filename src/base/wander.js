// Dragons take little walks on their own, to a free place in another cavern on their floor, and home again.
// Pure: who walks where next. Chance comes from the injected `random`.
import { pick } from '../tasks/chance.js';

export const WALK_SPEED = 70; // scene units a second
export const AWAY_AT_ONCE = 2; // more dragons than this are never away from their places

/** Seconds a walk from x to x takes. */
export const walkSeconds = (from, to) => Math.max(0.8, Math.abs(to - from) / WALK_SPEED);

const spotKey = (floor, x) => `${floor}/${x}`;
const homeKey = (place) => `${place.room}/${place.x}`;

// The caverns a dragon can walk to from its own: open ones on its floor with no closed cavern on the way.
function reachable(layout, place) {
    const row = layout.rooms.filter((room) => room.floor === place.floor).sort((a, b) => a.x - b.x);
    const own = row.findIndex((room) => room.id === place.room);
    const rooms = [];
    for (const way of [-1, 1]) {
        for (let at = own + way; row[at] && !row[at].closed; at += way) rooms.push(row[at]);
    }
    return rooms;
}

/**
 * layout: from baseLayout. away: Map id -> { x, floor, room, from } of dragons that stand somewhere else than
 * their place. staying: ids that do not set off now (the chosen dragon; sick and hungry ones, who wait where
 * they are looked after; dragons still on their way). -> { id, x, floor, room, from, home: true when it walks back to its own place } or null
 * when nobody can go anywhere.
 */
export function nextWalk(layout, away, staying, random) {
    const walkers = layout.places.filter((place) => !staying.has(place.id));
    const back = walkers.filter((place) => away.has(place.id));
    const fresh = walkers.filter((place) => !away.has(place.id));
    const walk = (place, x, room, home) => ({ id: place.id, x, floor: place.floor, room, from: homeKey(place), home });
    const home = (place) => walk(place, place.x, place.room, true);
    if (back.length >= AWAY_AT_ONCE || (back.length && random() < 0.5)) return home(pick(random, back));

    // places somebody stands on or will come back to are taken
    const taken = new Set([...layout.places, ...away.values()].map((spot) => spotKey(spot.floor, spot.x)));
    const trips = fresh.flatMap((place) => reachable(layout, place)
        .flatMap((room) => room.slots.filter((x) => !taken.has(spotKey(room.floor, x))).map((x) => walk(place, x, room.id, false))));
    if (trips.length) return pick(random, trips);
    return back.length ? home(pick(random, back)) : null;
}

/**
 * The walkers that may stay where they went after the home changed: the dragon still lives at the place it
 * left, its spot is still a place in an open cavern, and nobody else was given that spot. The others are home again.
 */
export function stillAway(layout, away) {
    const lives = new Map(layout.places.map((place) => [place.id, place]));
    const homes = new Set(layout.places.map((place) => spotKey(place.floor, place.x)));
    return new Map([...away].filter(([id, spot]) => {
        const place = lives.get(id);
        const room = layout.rooms.find((one) => one.id === spot.room);
        return place && homeKey(place) === spot.from && place.floor === spot.floor
            && room && !room.closed && room.slots.includes(spot.x) && !homes.has(spotKey(spot.floor, spot.x));
    }));
}
