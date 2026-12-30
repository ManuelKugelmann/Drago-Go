// How a befriended dragon grows. Pure. Every bit of care gives experience, tasks most of it; experience never goes down, so a level once
// reached stays. There is no limit for a day: a child may practise with one dragon for as long as it likes.
// Stored under the key `growth` as { [friendId]: { xp } }:
//     update('growth', {}, (all) => earn(all, friend.id, 'task'))

/** Experience for one act of care: learning counts clearly more than feeding, and a won game no more than a task. A finished adventure island
 *  counts as a whole (its many tasks give no growth of their own). treat: what it likes best (treats.js). */
export const EARNS = { task: 10, game: 10, feed: 3, treat: 8, island: 30 };

// Experience at which each level starts: level 2 after five tasks, level 10 after some 120.
const LEVEL_STARTS = [0, 50, 140, 250, 380, 520, 680, 850, 1030, 1220];
export const TOP_LEVEL = LEVEL_STARTS.length;
/** From so much on a grown one gets old and wise, very slowly, and with so much it is as old as a dragon gets: some 2000 and some 10 000 tasks. */
export const OLD_FROM = 20000, OLDEST = 100000;

const sound = (number) => (Number.isFinite(number) && number > 0 ? number : 0);

/** The growth book with experience for one friend, as a dragon brings it home from exploring (explore.js). */
export function grow(all, friendId, xp) {
    const gain = sound(xp);
    return gain > 0 ? { ...all, [friendId]: { xp: sound(all?.[friendId]?.xp) + gain } } : all;
}

/** The growth book with `what` (one of EARNS) added for one friend. Anything else changes nothing. */
export const earn = (all, friendId, what) => grow(all, friendId, EARNS[what]);

/**
 * For a friend's entry of the growth book (or nothing, for a new friend):
 * -> { level: 1..10, progress: 0..1 towards the next level (1 at the top level),
 *      tasksLeft: solved tasks until the next level (0 at the top level),
 *      growth: 0..2 for the dragon picture (0 = hatchling, 1 = fully grown, 2 = very old) }
 */
export function growthOf(entry) {
    const have = sound(entry?.xp);
    let level = 1;
    while (level < TOP_LEVEL && have >= LEVEL_STARTS[level]) level += 1;
    if (level === TOP_LEVEL) return { level, progress: 1, tasksLeft: 0, growth: 1 + Math.min(1, Math.max(0, (have - OLD_FROM) / (OLDEST - OLD_FROM))) };
    const from = LEVEL_STARTS[level - 1], to = LEVEL_STARTS[level];
    const progress = (have - from) / (to - from);
    return { level, progress, tasksLeft: Math.ceil((to - have) / EARNS.task), growth: (level - 1 + progress) / (TOP_LEVEL - 1) };
}
