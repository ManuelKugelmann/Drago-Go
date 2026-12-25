// How a befriended dragon grows. Pure: the caller passes `now` (ms timestamp). Every bit of care gives
// experience; experience never goes down, so a level once reached stays. A dragon grows only so much
// in one day, so growing up takes weeks of regular care and cannot be rushed in one afternoon.
// Stored under the key `growth` as { [friendId]: { xp, day, today } }:
//     update('growth', {}, (all) => earn(all, friend.id, 'task', Date.now()))

/** Experience for one act of care: learning counts clearly more than feeding. A finished adventure island
 *  counts as a whole (its many tasks give no growth of their own, or one island would be a full day). treat: what it likes best (treats.js). */
export const EARNS = { task: 10, game: 15, feed: 3, treat: 8, island: 30 };
/** The most a dragon grows in one day: a good day of care (three tasks, a game, a feeding) and a bit. */
export const DAILY = 60;

// Experience at which each level starts: level 2 after five tasks, level 10 after three to four weeks.
const LEVEL_STARTS = [0, 50, 140, 250, 380, 520, 680, 850, 1030, 1220];
export const TOP_LEVEL = LEVEL_STARTS.length;

const DAY = 24 * 60 * 60 * 1000;
const sound = (number) => (Number.isFinite(number) && number > 0 ? number : 0);
const dayOf = (now) => Math.floor(now / DAY);

// A friend's entry as it counts on the day of `now`: yesterday's share is used up no longer.
function entryOn(all, friendId, now) {
    const stored = all?.[friendId];
    const day = dayOf(now);
    return { xp: sound(stored?.xp), day, today: stored?.day === day ? sound(stored.today) : 0 };
}

/** How much the friend can still grow today, 0..DAILY. At 0 care still helps its health, it just grows no more today. */
export function leftToday(all, friendId, now) {
    return Math.max(0, DAILY - entryOn(all, friendId, now).today);
}

/** The growth book with `what` (one of EARNS) added for one friend. Anything else changes nothing. */
export function earn(all, friendId, what, now) {
    const entry = entryOn(all, friendId, now);
    const gain = Math.min(EARNS[what] ?? 0, DAILY - entry.today);
    if (!(gain > 0)) return all;
    return { ...all, [friendId]: { xp: entry.xp + gain, day: entry.day, today: entry.today + gain } };
}

/**
 * The growth book with experience a dragon brings home from exploring (explore.js). It comes on top of the
 * day's growth: it does not count against DAILY and leaves today's share as it is. A trip happens at most
 * once a day, which is its own limit.
 */
export function grow(all, friendId, xp) {
    const gain = sound(xp);
    if (!(gain > 0)) return all;
    const stored = all?.[friendId];
    return { ...all, [friendId]: { xp: sound(stored?.xp) + gain, day: stored?.day ?? 0, today: sound(stored?.today) } };
}

/**
 * For a friend's entry of the growth book (or nothing, for a new friend):
 * -> { level: 1..10, progress: 0..1 towards the next level (1 at the top level),
 *      tasksLeft: solved tasks until the next level (0 at the top level),
 *      growth: 0..1 for the dragon picture (0 = hatchling, 1 = fully grown) }
 */
export function growthOf(entry) {
    const have = sound(entry?.xp);
    let level = 1;
    while (level < TOP_LEVEL && have >= LEVEL_STARTS[level]) level += 1;
    if (level === TOP_LEVEL) return { level, progress: 1, tasksLeft: 0, growth: 1 };
    const from = LEVEL_STARTS[level - 1], to = LEVEL_STARTS[level];
    const progress = (have - from) / (to - from);
    return { level, progress, tasksLeft: Math.ceil((to - have) / EARNS.task), growth: (level - 1 + progress) / (TOP_LEVEL - 1) };
}
