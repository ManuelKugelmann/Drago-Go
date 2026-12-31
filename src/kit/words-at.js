// Where what a dragon says hangs in a window with names in it that are to be read as well: over its head, beside those names. Pure.
const EDGE = 8, TIP = 24, ROUND = 10; // px: air to the edge of the window and to a name; so far the tip of a bubble keeps from its ends; so much is empty at both ends of its box, for it is round
/** px between its lower edge and the head */
export const OVER_HEAD = 10;

/**
 * Where its words hang, px of the window: over its head, as far aside as it takes to leave free what is to be read, or else over the names that would be hidden; under the header (tip: null) where more is free then.
 * head: [x, y] over the dragon; size: of the bubble; window: [width, height]; low: where the header ends; signs: [[left, top, right, bottom]]; lean: px it may hang beside the head, where its tail goes there at a slant. -> { left, top, tip: from the left of the bubble }
 */
export function wordsAt([x, y], [wide, tall], [width], low, signs, lean = 0) {
    const inside = (left) => Math.max(EDGE, Math.min(width - EDGE - wide, left)), top = y - tall - OVER_HEAD, tip = (left) => Math.max(TIP, Math.min(wide - TIP, x - left));
    const over = (left, up) => signs.reduce((sum, [a, b, c, d]) => sum + Math.max(0, Math.min(left + wide - ROUND, c) - Math.max(left + ROUND, a)) * Math.max(0, Math.min(up + tall, d) - Math.max(up, b)), 0);
    const beside = signs.flatMap(([a, , c]) => [c + EDGE, a - EDGE - wide]).filter((left) => left <= x - TIP + lean && left + wide >= x + TIP - lean); // just past a sign, still over the head
    const asides = [x - TIP, x + TIP - wide, ...beside].sort((a, b) => Math.abs(a + wide / 2 - x) - Math.abs(b + wide / 2 - x));
    const spots = top < low ? [] : [x - wide / 2, ...asides].map(inside).map((left) => ({ left, top, tip: tip(left) }));
    const higher = spots.flatMap(({ left }) => signs.map(([, b]) => b - EDGE - tall).filter((up) => up >= low && up < top).sort((a, b) => b - a).map((up) => ({ left, top: up, tip: tip(left) })));
    const high = { left: (width - wide) / 2, top: low, tip: null };
    return [...spots, ...higher, high].reduce((best, spot) => (over(spot.left, spot.top) < over(best.left, best.top) ? spot : best));
}

const FARTHEST = 320; // px from its lower edge to the mouth: from farther away the tail (balloon.js), which has its longest length, no longer says whose words they are
/**
 * Where words hang in a wide window, whose upper edge is far from whoever speaks: over the mouth, and over all that would be hidden there. mouth: [x, y]; size: of the bubble, [wide, tall]; width: of the window; low: where the header ends;
 * things: [[left, top, right, bottom]], with the speaker. -> { middle, bottom }: px of its middle and its lower edge, so that it grows upwards with more words; null: no room there, or it would be too far away
 */
export function overMouth([x, y], [wide, tall], width, low, things) {
    const middle = Math.max(EDGE + wide / 2, Math.min(width - EDGE - wide / 2, x));
    const under = things.filter(([left, top, right]) => left < middle + wide / 2 && right > middle - wide / 2 && top < y).map(([, top]) => top - EDGE), bottom = Math.min(y - TIP, ...under);
    return bottom - tall < low || y - bottom > FARTHEST ? null : { middle, bottom };
}
