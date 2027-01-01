// How far the words in the head of a game come down to whoever speaks in its picture. Pure.
const OVER = 14; // px between their lower edge and the top of the head: more than the air a standing dragon keeps under them (AIR in stand.js), so it stays as tall as it is
const AIR = 6; // px they keep from what is read or tapped
const BESIDE = 1; // so many heads the speaker may stand beside their ends

/**
 * All in px of the game. words: the box of the head's row with all that hangs on it, as it lies at the top, [left, top, right, bottom]; head: { x: its middle, top, size } of whoever speaks; things: [[left, top, right, bottom]] of
 * what is read or tapped in the game. -> px down, a whole number. 0 where the head is not under the words, where a thing lies under them already, and where they would still hang more than a head away from it:
 * then they stay where words are on every screen.
 */
export function downTo([left, , right, bottom], { x, top, size }, things) {
    const wanted = top - OVER - bottom;
    if (wanted <= 0 || x < left - size * BESIDE || x > right + size * BESIDE) return 0;
    const free = Math.min(wanted, ...things.filter(([a, , c, d]) => c > left && a < right && d > bottom).map(([, b]) => b - AIR - bottom));
    return free > 0 && wanted - free <= size ? Math.floor(free) : 0;
}
