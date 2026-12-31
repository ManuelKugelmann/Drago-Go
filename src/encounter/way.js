// How a dragon goes from one spot of the meeting place to another, or leaps where there is nothing to walk on. Pure.
const PER_SECOND = 4.2; // world units
const LEAST_SECONDS = 0.45;
const LEAP = { high: 0.24, most: 1.1 }; // how high a leap is for its length, and at the most, world units

const longOf = (way) => way.slice(1).map((to, i) => Math.hypot(to[0] - way[i][0], to[2] - way[i][2]));
/** way: [x, y, z] of its feet at the spots it goes by, one after the other. */
export const secondsAlong = (way) => Math.max(LEAST_SECONDS, longOf(way).reduce((sum, one) => sum + one, 0) / PER_SECOND);

const pieceAt = (longs, gone) => { let piece = 0; while (piece < longs.length - 1 && gone > longs[piece]) gone -= longs[piece++]; return { piece, gone }; };
/** t: 0 .. 1 of the whole way. -> on which of its pieces it is, the first is 0 */
export const pieceOf = (way, t) => { const longs = longOf(way); return pieceAt(longs, t * longs.reduce((sum, one) => sum + one, 0)).piece; };

/** t: 0 .. 1 of the whole way, at an even pace, a corner is no new start; leaps: it flies over all of it in one leap. -> [x, y, z] */
export function goAlong(way, t, leaps = false) {
    const longs = longOf(way), whole = longs.reduce((sum, one) => sum + one, 0), { piece, gone } = pieceAt(longs, t * whole);
    const share = longs[piece] ? Math.min(1, gone / longs[piece]) : t, spot = way[piece].map((value, i) => value + (way[piece + 1][i] - value) * share);
    if (leaps) spot[1] += Math.min(LEAP.most, LEAP.high * whole) * Math.sin(t * Math.PI);
    return spot;
}
