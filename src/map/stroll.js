// How a dragon strolls on the map: it stands a while, walks to a spot close by, looks around there and walks back.
// Pure: a view (view/solid.js) is asked for the ground, the time is told.
import { isPrivateGround, isWet } from './publicLand.js';
import { hash } from './spawn.js';
import { ENOUGH_M, boxed, wallAway } from './standing.js';
import { createFrame } from './tiles/frame.js';

/** A spot is this far away. The dragon is as tall as a large tree, so that is a few of its steps. */
const NEAR_M = 10, FAR_M = 26;
/** The way there is looked at every few metres. */
const LOOK_M = 3;
/** So many spots a dragon has at most, their directions at least this far apart, and so many places are tried for them. */
const MOST = 4, APART = 0.7, TRIES = 30;
/** On its way it may pass a wall as close as this. */
const PASSING_M = 3;
/** Metres in a second. */
const SPEED = 3.5;
/** Standing, there, standing and back again takes this many seconds. */
const ROUND_S = 42;

/** Places to walk to around 0, 0: along the ways, the farthest first, then in all directions. */
function placesAround(ways) {
    const onWays = [];
    for (const way of ways) {
        for (let i = 0; i + 1 < way.length; i++) {
            const [ax, ay] = way[i], dx = way[i + 1][0] - ax, dy = way[i + 1][1] - ay, steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) / 5));
            for (let k = 0; k <= steps; k++) onWays.push([ax + (dx * k) / steps, ay + (dy * k) / steps]);
        }
    }
    const far = ([x, y]) => Math.hypot(x, y), open = Array.from({ length: 16 }, (_, i) => { const turn = (i * 5 * Math.PI) / 8, away = i < 8 ? 22 : 13; return [Math.cos(turn) * away, Math.sin(turn) * away]; });
    return [...onWays.filter((one) => far(one) >= NEAR_M && far(one) <= FAR_M).sort((a, b) => far(b) - far(a)).slice(0, TRIES - open.length), ...open];
}

/**
 * What a dragon that stands at this place can walk to: { frame, places: [[x, y]] in metres from there, reaches(spot): the whole way is public ground away
 * from walls, there is room for it where it stops, and who stands on dry land stays there }. null while the map there is not known.
 */
export function groundAround(view, { lat, lon }) {
    const start = view.under(lat, lon);
    if (!start) return null;
    const frame = createFrame({ lat, lon }), wet = isWet(start), { ways, houses } = view.around(lat, lon, FAR_M + ENOUGH_M), walls = boxed(houses);
    const free = (x, y) => { const place = frame.toPlace(x, y), under = view.under(place.lat, place.lon); return Boolean(under) && !isPrivateGround(under) && isWet(under) === wet; };
    const reaches = ([x, y]) => {
        const steps = Math.ceil(Math.hypot(x, y) / LOOK_M);
        return wallAway(walls, x, y, ENOUGH_M) >= ENOUGH_M && Array.from({ length: steps }, (_, i) => (i + 1) / steps).every((share) => wallAway(walls, x * share, y * share, PASSING_M) === PASSING_M && free(x * share, y * share));
    };
    return { frame, places: placesAround(ways), reaches };
}

/** Where the dragon that stands at this place may stroll to and back: [[x, y]] in metres from there, in different directions. Empty when there is no such place. */
export function strollSpots(view, place) {
    const ground = groundAround(view, place), spots = [];
    for (const [x, y] of ground?.places ?? []) {
        if (spots.length === MOST) break;
        const long = Math.hypot(x, y);
        if (spots.some(([a, b]) => (a * x + b * y) / (Math.hypot(a, b) * long) > Math.cos(APART))) continue;
        if (ground.reaches([x, y])) spots.push([x, y]);
    }
    return spots;
}

/** It sets off and stops gently. */
const soft = (share) => share - (0.5 * Math.sin(2 * Math.PI * share)) / (2 * Math.PI);

/** On its way to a spot and no way back: where it is so many seconds after it set off (less than 0: it still stands), and `there`: it has arrived. */
export function onTheWay(seconds, [x, y], speed = SPEED) {
    const long = Math.hypot(x, y), share = seconds * speed / long;
    if (share <= 0) return { x: 0, y: 0, goes: null, gone: 0, there: false };
    if (share >= 1) return { x, y, goes: null, gone: 0, there: true };
    return { x: x * soft(share), y: y * soft(share), goes: [x / long, y / long], gone: soft(share) * long, there: false };
}

/** The seconds at which its first round begins: it stands at its place then. */
export const setsOff = (seed) => -(seed % ROUND_S);

/**
 * Where it is after so many seconds: { x, y in metres from its place, goes: the direction it walks in or null, gone: metres
 * since it set off }. seed: every dragon has its own times and its own order.
 */
export function strollAt(seed, seconds, spots) {
    const home = { x: 0, y: 0, goes: null, gone: 0 };
    if (!spots.length) return home;
    const time = seconds + (seed % ROUND_S), round = Math.floor(time / ROUND_S), t = time - round * ROUND_S, pick = hash(seed, round, 47);
    const [x, y] = spots[pick % spots.length], long = Math.hypot(x, y), walk = long / SPEED;
    const out = 4 + ((pick >>> 8) % 5), back = out + walk + 6 + ((pick >>> 12) % 5);
    if (t < out || t >= back + walk) return home;
    if (t >= out + walk && t < back) return { x, y, goes: null, gone: 0 };
    const there = t < back, share = soft((t - (there ? out : back)) / walk), at = there ? share : 1 - share, to = there ? 1 : -1;
    return { x: x * at, y: y * at, goes: [(to * x) / long, (to * y) / long], gone: share * long };
}

/** The views a walking dragon has besides the one from the side (dragons/canvas.js). */
export const TURNED = ['halfBack', 'front'];

/**
 * How one sees a dragon that walks this way: from the side, half from behind, or from the front. goes, right: directions on the
 * ground, where it goes and what is "to the right" for the eye. now: how it is seen already; it keeps that a little longer.
 */
export function viewOf(goes, [rx, ry], now = 'side') {
    const away = goes[1] * rx - goes[0] * ry, least = (view, from) => (now === view ? from - 0.12 : from);
    if (away > least('halfBack', 0.5)) return 'halfBack';
    return -away > least('front', 0.75) ? 'front' : 'side';
}
