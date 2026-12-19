// How a befriended dragon grows. Pure. Every bit of care gives experience; experience never goes
// down, so a level once reached stays. Stored under the key `growth` as { [friendId]: experience }:
//     update('growth', {}, (all) => earn(all, friend.id, 'task'))

/** Experience for one act of care: learning counts clearly more than feeding. */
export const EARNS = { task: 10, game: 15, feed: 3 };

// Experience at which each level starts: level 2 after five tasks; level 10 after about four weeks
// of daily care (three tasks, one game, one feeding a day are 48 a day).
const LEVEL_STARTS = [0, 50, 140, 250, 380, 520, 680, 850, 1030, 1220];
export const TOP_LEVEL = LEVEL_STARTS.length;

const sound = (xp) => (Number.isFinite(xp) && xp > 0 ? xp : 0);

/** The growth book with `what` ('task' | 'game' | 'feed') added for one friend. Anything else changes nothing. */
export function earn(all, friendId, what) {
    const gain = EARNS[what];
    if (!gain) return all;
    return { ...all, [friendId]: sound(all?.[friendId]) + gain };
}

/**
 * -> { level: 1..10, progress: 0..1 towards the next level (1 at the top level),
 *      growth: 0..1 for the dragon picture (0 = hatchling, 1 = fully grown) }
 */
export function growthOf(xp) {
    const have = sound(xp);
    let level = 1;
    while (level < TOP_LEVEL && have >= LEVEL_STARTS[level]) level += 1;
    if (level === TOP_LEVEL) return { level, progress: 1, growth: 1 };
    const from = LEVEL_STARTS[level - 1], to = LEVEL_STARTS[level];
    const progress = (have - from) / (to - from);
    return { level, progress, growth: (level - 1 + progress) / (TOP_LEVEL - 1) };
}
