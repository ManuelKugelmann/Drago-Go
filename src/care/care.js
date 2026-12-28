// Care rules for a befriended dragon. Pure: the caller passes `now` (ms timestamp).
// A dragon has two needs that run down over time: food (refilled by feeding) and learning. It is content with its learning only after ten tasks; a wrong answer
// takes a little of that away again, never the last of it. It is sick when it has not eaten or not learned anything for three days. Gentle on purpose: sick is
// the worst that can happen, it never gets worse however long the child is away, and one feeding plus one task cures it.
// Beside them it likes to play and to see something of the world; that it can do without, it never gets sick from it.

const DAY = 24 * 60 * 60 * 1000;

export const FOOD_LASTS = 3 * DAY;
export const LEARNING_LASTS = 3 * DAY;
export const PLAY_LASTS = 2 * DAY;
export const EXPLORE_LASTS = 4 * DAY;
export const LOW = 0.5; // below this the dragon asks for it
export const FULL = 0.9; // above this it does not want more food
const TASK = 0.1, GAME = 0.2, MISS = 0.05; // what a solved task, a won game and a wrong answer do to how content it is with its learning
const BEFRIENDED = 0.5; // the five tasks it came along for

// Stored: { fedAt, taskAt: when it last learned something, content: { level, at }: how content it was with its learning, and when, playedAt, exploredAt }.

/** A new friend has eaten, and has learned as much as it took to come along. */
export function newRecord(friend) {
    return { fedAt: friend.since, taskAt: friend.since, content: { level: BEFRIENDED, at: friend.since } };
}

// 1 right after `since`, 0 once `lasts` has passed. A clock set back or a broken timestamp counts as "just now".
function level(since, lasts, now) {
    const passed = now - since;
    if (!(passed > 0)) return 1;
    return Math.max(0, 1 - passed / lasts);
}

/** How content it is with its learning. A record from before that was counted: full right after the last task. */
function contentAt({ content, taskAt }, now) {
    if (!Number.isFinite(content?.level)) return level(taskAt, LEARNING_LASTS, now);
    return Math.max(0, Math.min(1, content.level) - (1 - level(content.at, LEARNING_LASTS, now)));
}
const withContent = (record, by, now) => ({ ...record, content: { level: Math.min(1, Math.round((contentAt(record, now) + by) * 1000) / 1000), at: now } });

// -> { food, learning, play, explore: 0..1, mood: 'happy' | 'hungry' | 'curious' | 'sick' }
export function careState(record, now) {
    const food = level(record.fedAt, FOOD_LASTS, now);
    const learning = contentAt(record, now);
    let mood = 'happy';
    if (food === 0 || level(record.taskAt, LEARNING_LASTS, now) === 0) mood = 'sick';
    else if (food < LOW && food <= learning) mood = 'hungry';
    else if (learning < LOW) mood = 'curious';
    // a record from before these two were counted: as long ago as the last task
    const play = level(record.playedAt ?? record.taskAt, PLAY_LASTS, now), explore = level(record.exploredAt ?? record.taskAt, EXPLORE_LASTS, now);
    return { food, learning, play, explore, mood };
}

export function feed(record, now) {
    return { ...record, fedAt: now };
}

export function taskSolved(record, now) {
    return { ...withContent(record, TASK, now), taskAt: now };
}

/** A wrong answer: a little less content, but never so little that nothing is left of what they learned. */
export const taskMissed = (record, now) => (contentAt(record, now) - MISS >= TASK ? withContent(record, -MISS, now) : record);

/** A game it has won with the child: it has learned and played. */
export const played = (record, now) => ({ ...withContent(record, GAME, now), taskAt: now, playedAt: now });

/** A place it has seen: an adventure with the child, or a trip of its own. */
export const explored = (record, now) => ({ ...record, exploredAt: now });
