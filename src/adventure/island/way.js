// The adventure's island as numbers: how large it hangs in a window, where its places lie there, and the path the dragon walks. Pure.
// The island itself: data/island.js; the camera that is moved over it: kit/pan.js.
import { ISLAND } from '../../data/island.js';

const SIDES = 10, ABOVE = 5, BELOW = 2.5; // metres at the edges that are never seen: the eye moves a little, and what lies far back moves with it
const LEAST = 1.9; // px a metre at least, or two places would lie under one finger: then the island is larger than the window and is panned
const FINGER = 48; // px

/** How long the path is, metres. */
export const LONG = (ISLAND.path.length - 1) * ISLAND.step;
/** Where the path is after so many metres. -> [x, y, z] */
export function onPath(s) {
    const at = Math.min(1, Math.max(0, s / LONG)) * (ISLAND.path.length - 1), first = Math.min(ISLAND.path.length - 2, Math.floor(at)), a = ISLAND.path[first], b = ISLAND.path[first + 1];
    return a.map((from, i) => from + (b[i] - from) * (at - first));
}

/**
 * width, height: of the window, px. -> how the island hangs there (kit/pan.js), and
 *   { places: { [id]: { x, y, width, height, foot: { x, y } } } }: every place in px of the picture at rest, at least as large as a finger
 */
export function islandOn(width, height) {
    const size = ISLAND.unit;
    const unit = Math.max(LEAST, height / (size[1] - ABOVE - BELOW), width / (size[0] - 2 * SIDES)), seen = { unit, middle: [width / 2, height / 2], size, away: ISLAND.away, sides: SIDES, above: ABOVE, below: BELOW };
    seen.places = Object.fromEntries(Object.entries(ISLAND.places).map(([id, { at, box: [left, top, right, bottom] }]) => {
        const px = (u, v) => [seen.middle[0] + (u - 0.5) * ISLAND.unit[0] * unit, seen.middle[1] + (v - 0.5) * ISLAND.unit[1] * unit], [x0, y0] = px(left, top), [x1, y1] = px(right, bottom);
        const broad = Math.max(FINGER, x1 - x0), tall = Math.max(FINGER, y1 - y0), [x, y] = seenOn(seen, at);
        return [id, { x: (x0 + x1 - broad) / 2, y: (y0 + y1 - tall) / 2, width: broad, height: tall, foot: { x, y } }];
    }));
    return seen;
}

/** Where a point of the island is seen by the eye at rest, px of the picture at rest, and how many px a metre has there. */
export function seenOn({ unit, middle, away }, [x, y, z]) {
    const share = (unit * away) / (away - z);
    return [middle[0] + x * share, middle[1] - y * share, share];
}

/** The place on the path that is nearest to a point of the picture. -> { s: metres along the path, apart: px } */
export function nearestOn(seen, [x, y]) {
    let best = { s: 0, apart: Infinity };
    for (const [i, point] of ISLAND.path.entries()) {
        const [px, py] = seenOn(seen, point), apart = Math.hypot(px - x, py - y);
        if (apart < best.apart) best = { s: i * ISLAND.step, apart };
    }
    return best;
}

const AHEAD = 0.25; // of the window: so far from its middle the dragon may be, that the place it can go to is seen too
/** Metres from the edge of the window the dragon stays at least: all of it is seen. */
export const BESIDE = 17;
/**
 * Where the eye looks to when the dragon is at x and will go to x = goal (px of the picture at rest) in a window so wide: at the dragon, with room towards the goal; a
 * little further where that brings all of the goal's sign into sight, and less far where the goal stays out of the window anyway: then the sign of the place the dragon is
 * at stays whole. sign: how wide it is; room: from the edge of the window to the dragon at least; own: where the place is that the dragon is at, px.
 */
export function lookAhead(x, goal, width, sign, room, own = x) {
    const to = Math.sign(goal - x), apart = Math.abs(goal - x), half = Math.min(AHEAD * width, apart / 2), whole = apart + sign / 2 - width / 2;
    if (whole <= width / 2 - room) return x + to * Math.max(half, whole);
    return x + to * (apart - half < width / 2 ? half : Math.min(half, Math.max(0, (width - sign) / 2 - (x - own) * to)));
}

/** Whether the sign of a place is all in the window, for the eye at look. place: of seen.places; sign: { wide, tall } px. */
export function signInSight(look, place, sign, width, height) {
    const middle = (place.x + place.width / 2 - look.x) * look.zoom + width / 2, foot = (place.foot.y - look.y) * look.zoom + height / 2;
    return middle >= sign.wide / 2 && middle <= width - sign.wide / 2 && foot >= sign.tall && foot + sign.tall <= height;
}

const EDGE = 8, TIP = 24, TAIL = 10, ROUND = 10; // px: air to the edge of the window, so far the tip of a bubble keeps from its ends, so high it is; so much is empty at both ends of its box, for it is round
/** So far aside (px) goes the sign of a place that is in the window, so that all of it can be read. at: the middle of the sign, wide: of the sign, width: of the window. */
export function signShift(at, wide, width) {
    if (at < 0 || at > width) return 0;
    return Math.min(Math.max(at, EDGE + wide / 2), Math.max(width / 2, width - EDGE - wide / 2)) - at;
}
/**
 * Where the dragon's words hang, px of the window: over its head, as far aside as it takes to leave free what is to be read; under the header (tip: null) where more is free then.
 * head: [x, y] over the dragon; size: of the bubble; window: [width, height]; low: where the header ends; signs: [[left, top, right, bottom]]. -> { left, top, tip: from the left of the bubble }
 */
export function wordsAt([x, y], [wide, tall], [width], low, signs) {
    const inside = (left) => Math.max(EDGE, Math.min(width - EDGE - wide, left)), top = y - tall - TAIL, tip = (left) => Math.max(TIP, Math.min(wide - TIP, x - left));
    const over = (left, up) => signs.reduce((sum, [a, b, c, d]) => sum + Math.max(0, Math.min(left + wide - ROUND, c) - Math.max(left + ROUND, a)) * Math.max(0, Math.min(up + tall, d) - Math.max(up, b)), 0);
    const beside = signs.flatMap(([a, , c]) => [c + EDGE, a - EDGE - wide]).filter((left) => left <= x - TIP && left + wide >= x + TIP); // just past a sign, still over the head
    const asides = [x - TIP, x + TIP - wide, ...beside].sort((a, b) => Math.abs(a + wide / 2 - x) - Math.abs(b + wide / 2 - x));
    const spots = top < low ? [] : [x - wide / 2, ...asides].map(inside).map((left) => ({ left, top, tip: tip(left) }));
    const high = { left: (width - wide) / 2, top: low, tip: null };
    return [...spots, high].reduce((best, spot) => (over(spot.left, spot.top) < over(best.left, best.top) ? spot : best));
}

const LIGHTS = 47, LIGHTS_NEAR = 30, FLOOR = 12, LITTLE = 0.1; // metres over the foot of the summit, and nearer than it, to where the ember lights above it end (marks.js); metres of ground under the dragon; of the window
/**
 * How high the eye looks (px of the picture at rest) when it wants to look at y and the dragon's feet are at `feet`: where only a little is missing it goes so much higher
 * that the ember lights over the summit are in the window, too. high: of the window, px of the picture.
 */
export function lookUp(seen, y, feet, high) {
    const [sx, sy, sz] = ISLAND.places.summit.at, lowest = seen.middle[1] + (seen.size[1] / 2 - seen.below) * seen.unit - high / 2;
    const now = Math.min(y, lowest), up = seenOn(seen, [sx, sy + LIGHTS, sz + LIGHTS_NEAR])[1] + high / 2;
    return up < now && now - up <= LITTLE * high && feet + FLOOR * seen.unit <= up + high / 2 ? up : y;
}

/** The next place along the path from where the dragon stands, way: 1 up, -1 down; null: there is none. */
export function nextAlong(s, way) {
    const ahead = Object.entries(ISLAND.places).filter(([, { stand }]) => (stand - s) * way > 1);
    return ahead.sort(([, a], [, b]) => (a.stand - b.stand) * way)[0]?.[0] ?? null;
}

const BODY = 6, HIGH = 16, BACK = 90, ON = 40; // metres: half of the dragon's width, its height, and so far before and behind a place it may stop
/** Metres along the path where the dragon stops at a place that lies in the clouds: as near as all of it can be seen. clouds: cloudsOver() of marks.js. */
export function besideClouds(id, [left, low, right, high]) {
    const { stand } = ISLAND.places[id];
    const free = (s) => { const [x, y, z] = onPath(s), share = ISLAND.away / (ISLAND.away - z); return (x + BODY) * share < left || (x - BODY) * share > right || y * share > high || (y + HIGH) * share < low; };
    for (let far = 0; far <= BACK; far += 2) for (const s of far > ON ? [stand - far] : [stand - far, stand + far]) if (s >= 0 && s <= LONG && free(s)) return s;
    return stand;
}

const PACE = 62, SOONEST = 0.35, LATEST = 2.6; // metres a second; seconds: nobody waits for a long way
/** How many seconds the dragon takes for so many metres. */
export const walkSeconds = (metres) => Math.min(LATEST, Math.max(SOONEST, Math.abs(metres) / PACE));

const LANDS = 18; // metres along the path: where a dragon stands that has not been anywhere yet
/** What a spot shows and where the dragon stands. places: of levelChoices (rules.js); map: of finaleChoice (story.js); at: the id of the place the dragon was at last.
 *  -> { spots: [{ id, name, parts, theme, open, finished, begun, crystal, next, pieces?, total? }] in the order of the path, s: metres along the path } */
export function islandNow(places, map, at) {
    const finale = map && { id: map.id, name: map.name, parts: map.parts, theme: 'summit', open: map.open, finished: map.finished, begun: map.begun, crystal: false, next: map.open && !map.finished, pieces: map.pieces, total: map.total };
    const spots = [...places, ...(finale ? [finale] : [])].filter((place) => ISLAND.places[place.id]), last = spots.find((place) => place.id === at && place.open);
    return { spots, s: last ? ISLAND.places[last.id].stand : LANDS };
}
