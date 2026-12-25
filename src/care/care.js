// Care rules for a befriended dragon. Pure: the caller passes `now` (ms timestamp).
// A dragon has two needs that run down over time: food (refilled by feeding) and learning (refilled by a
// solved task). When one of them is empty the dragon is sick. Gentle on purpose: sick is the worst that can
// happen, it never gets worse however long the child is away, and one feeding plus one task cures it.
// Beside them it likes to play and to see something of the world; that it can do without, it never gets sick from it.

const DAY = 24 * 60 * 60 * 1000;

export const FOOD_LASTS = 3 * DAY;
export const LEARNING_LASTS = 3 * DAY;
export const PLAY_LASTS = 2 * DAY;
export const EXPLORE_LASTS = 4 * DAY;
export const LOW = 0.5; // below this the dragon asks for it

// A new friend starts full: both needs count from the moment it joined.
export function newRecord(friend) {
    return { fedAt: friend.since, taskAt: friend.since };
}

// 1 right after `since`, 0 once `lasts` has passed. A clock set back or a broken timestamp counts as "just now".
function level(since, lasts, now) {
    const passed = now - since;
    if (!(passed > 0)) return 1;
    return Math.max(0, 1 - passed / lasts);
}

// -> { food, learning, play, explore: 0..1, mood: 'happy' | 'hungry' | 'curious' | 'sick' }
export function careState(record, now) {
    const food = level(record.fedAt, FOOD_LASTS, now);
    const learning = level(record.taskAt, LEARNING_LASTS, now);
    let mood = 'happy';
    if (food === 0 || learning === 0) mood = 'sick';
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
    return { ...record, taskAt: now };
}

/** A game it has won with the child: it has learned and played. */
export const played = (record, now) => ({ ...taskSolved(record, now), playedAt: now });

/** A place it has seen: an adventure with the child, or a trip of its own. */
export const explored = (record, now) => ({ ...record, exploredAt: now });
