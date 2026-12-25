// A berry the child throws from its basket onto the ground lures the dragons: those near it come for it, new ones come along sooner. What one kind likes best
// (data/foods.js) lures only that kind, but from farther away. Pure.
import { FOODS } from '../data/foods.js';
import { distanceMeters } from './geo.js';
import { isWet } from './publicLand.js';
import { standingPlace } from './standing.js';
import { groundAround } from './stroll.js';
import { createFrame } from './tiles/frame.js';

/** So far a berry can be thrown, metres, and so far it rolls on to a place where a dragon can stand. */
const THROWN_M = 110, ROLLS_M = 45;
/** So near a dragon stands to it when it eats, and so near it wants to get. */
export const EATS_M = 11, STANDS_M = 6;
/** Two who fly there do not come down closer to each other than this, metres. */
const APART_M = 9;
/** So far away they smell it, and so many come for the same one. */
const SMELLS_M = 230, BEST_SMELLS_M = 380, GUESTS = 3;

/** Where a berry comes to lie that is thrown to this place: { lat, lon }, or null where no dragon can come. me: the child */
export function landsAt(view, me, to) {
    const frame = createFrame(me), [x, y] = frame.toXY(to.lat, to.lon), share = Math.min(1, THROWN_M / Math.max(1e-6, Math.hypot(x, y)));
    const falls = frame.toPlace(x * share, y * share), spot = standingPlace(view, falls.lat, falls.lon);
    if (spot?.lat === undefined || isWet(view.under(spot.lat, spot.lon) ?? [])) return null;
    const place = { lat: spot.lat, lon: spot.lon };
    return distanceMeters(falls, place) <= ROLLS_M ? place : null;
}

/** The berry a dragon goes for: the nearest of those for which it is among the first guests. place: of the dragon; others: places of the other dragons; baits: [{ place, food }];
 * category: its own; what it likes best it goes for first */
export function baitFor(place, others, baits, category = null) {
    let best = null, least = 1;
    for (const bait of baits) {
        const away = distanceMeters(place, bait.place), special = FOODS[bait.food], share = away / (special ? BEST_SMELLS_M : SMELLS_M) * (special ? 0.25 : 1);
        if (special && (special.likes !== category || away > BEST_SMELLS_M)) continue;
        if (share <= least && others.filter((other) => distanceMeters(other, bait.place) < away).length < GUESTS) { best = bait; least = share; }
    }
    return best;
}

/** The category that is lured by what lies there, or null: berries are for all. */
export const luredBy = (baits) => baits.map(({ food }) => FOODS[food]?.likes).find(Boolean) ?? null;

/** Where a dragon comes down that flies to a berry: beside it, rather on its own side. place: of the dragon; others: places of the others. -> [x, y] in metres from the dragon, or null */
export function comesDown(view, place, bait, others) {
    const ground = groundAround(view, bait.place);
    if (!ground) return null;
    const from = ground.frame.toXY(place.lat, place.lon), start = Math.atan2(from[1], from[0]), taken = others.map(({ lat, lon }) => ground.frame.toXY(lat, lon));
    for (let i = 0; i < 9; i++) {
        const turn = start + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.7, spot = [Math.cos(turn) * (STANDS_M + 1), Math.sin(turn) * (STANDS_M + 1)];
        if (taken.every(([x, y]) => Math.hypot(x - spot[0], y - spot[1]) >= APART_M) && ground.reaches(spot)) return [spot[0] - from[0], spot[1] - from[1]];
    }
    return null;
}
