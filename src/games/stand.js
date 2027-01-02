// Where the child's dragon stands in a game's picture, and how large: on firm ground, never small in the air. Pure.
const HIGH = 0.85, FLOOR = 0.91, ASPECT = 1.5; // of a live dragon's picture: how much of its height a grown one takes, where the feet are, width by height (LIVE in dragons/painted/canvas.js)
const HALF = 0.45;  // of its height its head and neck reach to each side of its feet
const HEAD = 0.5; // of its height its head is wide and high
const AHEAD = 0.5; // of its height all of it reaches to the right, where it looks
export const LEAST = 84; // px, its own height: a hatchling is shown as large as that, and where there is less room there is none until the round is over
const SMALLER = 0.85; // so much smaller at the most it gets to stay where it is put and have room for its wing; where that is not enough it stands farther in
const AIR = 12, EDGE = 4; // px between the words and its head, and to the edges of the window

/** The box of a painting that covers this window from its middle; size: [width, height] of the painting. What stands on its floor keeps its place there in a window of any shape. */
export function paintedBox({ left, top, right, bottom }, [wide, high]) {
    const scale = Math.max((right - left) / wide, (bottom - top) / high), width = wide * scale, height = high * scale;
    return { left: (left + right - width) / 2, top: (top + bottom - height) / 2, width, height };
}

/**
 * All in px of the game. on: the box of what it stands on; at: { x: share of that box's width, y: of its height (0: on its upper edge), high: how tall a grown dragon is at the most, part: or as this share of the box's height, if that is more }; grown: how tall this one is beside a grown one (tallOf);
 * behind: how far it reaches to the left, of its height (behindOf() in dragons/extents.js); words: the box of the bubble; room: the box of the window; hangs: the box of what else hangs in the picture; only what is over it takes room from it.
 * clear: the box of what the child picks up: it never stands before that.
 * -> { left, top, width of its picture, between: whether that hangs between it and the words, head: { x: its middle, top, size } while it stands still }, or null where it has no room
 */
export function standOf(on, { x, y = 0, high, part = 0 }, words, room, grown = 1, hangs = null, behind = 0.68, clear = null) {
    const middle = on.left + on.width * x, feet = on.top + on.height * y, wants = Math.max(LEAST, Math.max(high, on.height * part) * grown);
    const under = (box) => (box && middle + wants * HALF > box.left && middle - wants * HALF < box.right ? box.bottom : room.top);
    const top = Math.max(under(words), under(hangs)) + AIR, most = Math.min(wants, feet - top), fits = (middle - room.left - EDGE) / behind, tall = Math.min(most, Math.max(LEAST, most * SMALLER, fits));
    if (tall < LEAST || feet > room.bottom - EDGE) return null;
    const picture = tall / grown / HIGH, stands = Math.min(room.right - EDGE - tall * AHEAD, Math.max(room.left + EDGE + tall * behind, middle));
    if (clear && stands + tall * AHEAD > clear.left && stands - tall * behind < clear.right && feet > clear.top && feet - tall < clear.bottom) return null;
    return { left: stands - (picture * ASPECT) / 2, top: feet - picture * FLOOR, width: picture * ASPECT, between: under(hangs) > room.top, head: { x: stands, top: feet - tall, size: tall * HEAD } };
}
