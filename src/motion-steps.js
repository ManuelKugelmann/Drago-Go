// The numbers behind the small movements of motion.js: when things come in, what a counting number shows, where a
// star flies, where sparks go, where a dragon looks. Pure.
const clamp = (low, value, high) => Math.min(high, Math.max(low, value));

/**
 * When each of `count` things comes in, ms after the first: one after the other, on a board (`wide` things in a row)
 * by its diagonals. Never more than `gap` apart, and the last one no later than `all`.
 */
export function arriveDelays(count, wide = count, { gap = 50, all = 350 } = {}) {
    const waves = Array.from({ length: count }, (_, index) => (index % wide) + Math.floor(index / wide));
    const step = Math.min(gap, all / Math.max(1, ...waves));
    return waves.map((wave) => Math.round(wave * step));
}

/** What a number shows on its way from..to: share 0..1 of the time, fast first, slow at the end; whole numbers only. */
export const countAt = (from, to, share) => Math.round(from + (to - from) * (1 - (1 - clamp(0, share, 1)) ** 3));

/** A point of the flight from..to ({ x, y }, y down): straight sideways, in a bow `lift` px high; share 0..1. */
export const flightAt = (from, to, share, lift) => ({
    x: from.x + (to.x - from.x) * share,
    y: from.y + (to.y - from.y) * share - lift * 4 * share * (1 - share),
});

/** Where `count` sparks fly to from their middle: evenly around it, `far` px away, the whole ring turned by `turn` (0..1). */
export const sparkWays = (count, far, turn = 0) => Array.from({ length: count }, (_, index) => {
    const angle = (index / count + turn) * 2 * Math.PI;
    return { x: Math.round(Math.sin(angle) * far) + 0, y: Math.round(-Math.cos(angle) * far) + 0 }; // + 0: no minus zero
});

/** How a dragon with its eyes at `eyes` looks at `thing` (both { x, y } on the screen): x to the right, y down, -1..1; `reach` px away it looks fully there. */
export const lookAt = (eyes, thing, reach) => ({
    x: clamp(-1, (thing.x - eyes.x) / reach, 1),
    y: clamp(-1, (thing.y - eyes.y) / reach, 1),
});
export const LOOK_REACH = 220; // px at which it looks fully at a thing
/** The same for things that lie about as boxes on the screen, for a dragon whose picture is `picture` (all { left, top, width, height }): options.sights of mountDragon. One that is not to be seen is left out. */
export const sightsOf = (picture, things, reach = LOOK_REACH) => things.filter(({ width, height }) => width && height).map((box) => lookAt({ x: picture.left + picture.width / 2, y: picture.top + picture.height * 0.35 }, { x: box.left + box.width / 2, y: box.top + box.height / 2 }, reach));
