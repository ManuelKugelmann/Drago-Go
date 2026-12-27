// Where dragons, berry bushes, signposts and portals stand: on public ground, never in a garden or a house. Pure.
// view: { under(lat, lon) -> [{ layer, class }] or null while the map there is not known,
//         around(lat, lon, gap) -> { ways, houses, water } within so many metres: lines and polygons in metres from the place }
import { distanceMeters } from './geo.js';
import { isPrivateGround, isWet } from './publicLand.js';
import { distanceToLine, inPolygon } from './tiles/ask.js';
import { createFrame } from './tiles/frame.js';

/** So far a dragon or a bush goes to the nearest way: mostly one is close by, so the wide search is the second one. */
const SEARCH_M = [30, 80];
/** On a way a place is looked for in such steps. */
const STEP_M = 5;
/** A bush stands so far from the middle of the way: beside it where there is room, else on its edge or on it. */
const BESIDE_WAY_M = [4, 2, 0];
/** Half the width of a bush: so far it keeps from walls. */
const ROOM_M = 3;
/** Half the width of a dragon on a phone: with less room its picture would cut into a wall. In a narrow street it has to do with what is ENOUGH, or with the widest place there. */
const DRAGON_ROOM_M = 9;
export const ENOUGH_M = 6;
/** Two dragons appear so far apart at least: side by side, never in one another. */
const APART_M = 22;
/** A portal is seen from afar and wants an open place: so much room, or at least this much before it is looked for farther away. */
const PORTAL_ROOM_M = 24, PORTAL_ENOUGH_M = 17;
/** So many points of the ways are tried for a bush, and for a dragon. */
const TRIES = 60, DRAGON_TRIES = 200;

/** Points of the ways within reach of 0, 0, the nearest first: the nearest one of every stretch, and one every few steps. */
function pointsOnWays(ways, gap) {
    const points = [];
    const add = (x, y) => { const away = Math.hypot(x, y); if (away <= gap) points.push({ x, y, away }); };
    for (const way of ways) {
        for (let i = 0; i + 1 < way.length; i++) {
            const [ax, ay] = way[i], dx = way[i + 1][0] - ax, dy = way[i + 1][1] - ay, length = Math.hypot(dx, dy);
            if (length === 0) continue;
            const nearest = Math.max(0, Math.min(1, -(ax * dx + ay * dy) / (length * length)));
            add(ax + dx * nearest, ay + dy * nearest);
            const reach = gap / length;
            for (let t = Math.max(0, nearest - reach); t <= Math.min(1, nearest + reach); t += STEP_M / length) add(ax + dx * t, ay + dy * t);
        }
    }
    return points.sort((a, b) => a.away - b.away);
}

/** Polygons with their outer box, so most of them are ruled out at a glance. */
export const boxed = (areas) => areas.map((rings) => {
    let left = Infinity, low = Infinity, right = -Infinity, high = -Infinity;
    for (const [x, y] of rings[0]) { left = Math.min(left, x); low = Math.min(low, y); right = Math.max(right, x); high = Math.max(high, y); }
    return { rings, left, low, right, high };
});
const close = (one, x, y, gap) => x >= one.left - gap && x <= one.right + gap && y >= one.low - gap && y <= one.high + gap;
const within = (areas, x, y) => areas.some((one) => close(one, x, y, 0) && inPolygon(x, y, one.rings));

/** houses: boxed(). Metres to the nearest wall, 0 inside a house; more than `most` is all the same. */
export function wallAway(houses, x, y, most = ROOM_M) {
    let away = most;
    for (const one of houses) {
        if (!close(one, x, y, away)) continue;
        if (inPolygon(x, y, one.rings)) return 0;
        for (const ring of one.rings) away = Math.min(away, distanceToLine(x, y, ring), distanceToLine(x, y, [ring.at(-1), ring[0]]));
    }
    return away;
}

/** Does somebody of the others, [{ lat, lon }], stand too near this place for one more? */
export const crowded = (place, others) => others.some((one) => distanceMeters(place, one) < APART_M);

/**
 * Where a dragon may stand near this point: { under, lat, lon } – the point itself on public ground with room around it (or in the water), else
 * the nearest place on a way under the open sky that has room, or the widest one; { under } alone when a garden or a house has no way near.
 * null while the map there is not known yet. most: more room than this makes no place better; enough: with this much nothing is looked for farther away;
 * others: [{ lat, lon }] who stands there already: a place too near to one of them is none.
 */
export function standingPlace(view, lat, lon, { most = DRAGON_ROOM_M, enough = ENOUGH_M, others = [] } = {}) {
    const under = view?.under(lat, lon) ?? null;
    if (!under) return null;
    const here = { x: 0, y: 0, away: 0 }, free = !isPrivateGround(under) && !crowded({ lat, lon }, others);
    const { toXY, toPlace } = createFrame({ lat, lon }), taken = others.map((one) => toXY(one.lat, one.lon));
    if (free && isWet(under)) return { under, lat, lon };
    let best = null, room = 0;
    for (const gap of SEARCH_M) {
        const { ways, ...areas } = view.around(lat, lon, gap + most), houses = boxed(areas.houses);
        for (const point of [...(free ? [here] : []), ...pointsOnWays(ways, gap).slice(0, DRAGON_TRIES)]) {
            if (taken.some(([x, y]) => Math.hypot(point.x - x, point.y - y) < APART_M)) continue;
            const away = wallAway(houses, point.x, point.y, most);
            if (away > room) { best = point; room = away; }
            if (room === most) break;
        }
        if (room >= enough) break;
    }
    if (!best) return free ? { under, lat, lon } : { under };
    return { under, ...(best === here ? { lat, lon } : toPlace(best.x, best.y)) };
}

/**
 * Where a berry bush or a signpost stands: most places of the map are shops, their point lies inside the house. It comes
 * out to a way close by and stops beside it, clear of walls and water. -> { lat, lon }; false: there is no such place; null: not known yet
 */
export function besideWay(view, lat, lon) {
    const under = view?.under(lat, lon) ?? null;
    if (!under) return null;
    let best = null, clear = 0;
    for (const gap of SEARCH_M) {
        const { ways, ...areas } = view.around(lat, lon, gap), houses = boxed(areas.houses), water = boxed(areas.water);
        if (!isPrivateGround(under) && wallAway(houses, 0, 0) >= ROOM_M) return { lat, lon };
        for (const point of pointsOnWays(ways, gap).slice(0, TRIES)) {
            for (const beside of BESIDE_WAY_M) {
                // back towards the shop it belongs to; a bush on a bridge stays on the bridge
                const share = point.away > beside ? 1 - beside / point.away : 1, x = point.x * share, y = point.y * share;
                if (share < 1 && within(water, x, y)) continue;
                const room = wallAway(houses, x, y);
                if (room > clear) { best = { x, y }; clear = room; }
                if (clear >= ROOM_M) return createFrame({ lat, lon }).toPlace(best.x, best.y);
            }
        }
    }
    return best ? createFrame({ lat, lon }).toPlace(best.x, best.y) : false;
}

/** Where a portal floats: over the most open place close by. -> as besideWay() */
export function openPlace(view, lat, lon) {
    const found = standingPlace(view, lat, lon, { most: PORTAL_ROOM_M, enough: PORTAL_ENOUGH_M });
    return found && (found.lat === undefined ? false : { lat: found.lat, lon: found.lon });
}
