// Where the child's dragon stands in a game's picture, and how large: on firm ground, never small in the air. Pure.
const HIGH = 0.85, FLOOR = 0.91, ASPECT = 1.5; // of a live dragon's picture: how much of its height a grown one takes, where the feet are, width by height (LIVE in dragons/painted/canvas.js)
const HALF = 0.45;  // of its height a dragon reaches to each side of its feet
export const LEAST = 84; // px, its own height: a hatchling is shown as large as that, and where there is less room there is none until the round is over
const AIR = 12, EDGE = 4, TIP = 24, NEARBY = 280; // px between the words and its head, and to the edges of the window; the bubble's tip keeps so far from its corners, and points down no farther than that

/**
 * All in px of the game. on: the box of what it stands on; at: { x: share of that box's width, y: of its height (0: on its upper edge), high: how tall a grown dragon is at the most, part: or as this share of the box's height, if that is more }; grown: how tall this one is beside a grown one (tallOf);
 * words: the box of the bubble; room: the box of the window; roof: where the lower edge is of what else hangs over it.
 * -> { left, top, width of its picture, tip: how far to the right in the bubble its tip points down to it, or null where it does not stand under the words }, or null where it has no room
 */
export function standOf(on, { x, y = 0, high, part = 0 }, words, room, grown = 1, roof = 0) {
    const middle = on.left + on.width * x, feet = on.top + on.height * y, wants = Math.max(LEAST, Math.max(high, on.height * part) * grown);
    const beneath = (tall) => middle + tall * HALF > words.left && middle - tall * HALF < words.right;
    const top = Math.max(roof, beneath(wants) ? words.bottom : room.top) + AIR, tall = Math.min(wants, feet - top);
    if (tall < LEAST || feet > room.bottom - EDGE) return null;
    const picture = tall / grown / HIGH, half = tall * HALF, stands = Math.min(room.right - EDGE - half, Math.max(room.left + EDGE + half, middle));
    const tip = stands > words.left + TIP && stands < words.right - TIP && words.bottom < feet - tall && feet - tall - words.bottom < NEARBY ? stands - words.left : null;
    return { left: stands - (picture * ASPECT) / 2, top: feet - picture * FLOOR, width: picture * ASPECT, tip };
}
