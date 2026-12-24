// How a dragon hops from one spot of the meeting place to another. Pure.
const PER_SECOND = 4.2; // world units
const LEAST_SECONDS = 0.45;
const HOP_LONG = 1.1, HOP_HIGH = 0.3; // world units

const longOf = (way) => way.slice(1).map((to, i) => Math.hypot(to[0] - way[i][0], to[2] - way[i][2]));
/** way: [x, y, z] of its feet at the spots it goes by, one after the other. */
export const secondsAlong = (way) => Math.max(LEAST_SECONDS, longOf(way).reduce((sum, one) => sum + one, 0) / PER_SECOND);

const pieceAt = (longs, gone) => { let piece = 0; while (piece < longs.length - 1 && gone > longs[piece]) gone -= longs[piece++]; return { piece, gone }; };
/** t: 0 .. 1 of the whole way. -> on which of its pieces it is, the first is 0 */
export const pieceOf = (way, t) => { const longs = longOf(way); return pieceAt(longs, t * longs.reduce((sum, one) => sum + one, 0)).piece; };

/** t: 0 .. 1 of the whole way; it hops evenly over all of it, a corner is no new start. -> [x, y, z] */
export function hopAlong(way, t) {
    const longs = longOf(way), whole = longs.reduce((sum, one) => sum + one, 0), hops = Math.max(1, Math.round(whole / HOP_LONG));
    const { piece, gone } = pieceAt(longs, t * whole);
    const share = longs[piece] ? Math.min(1, gone / longs[piece]) : t, spot = way[piece].map((value, i) => value + (way[piece + 1][i] - value) * share);
    spot[1] += Math.abs(Math.sin(t * hops * Math.PI)) * HOP_HIGH;
    return spot;
}

/** The straight way from one spot to another. t: 0 .. 1. -> [x, y, z] */
export const hopAt = (from, to, t) => hopAlong([from, to], t);