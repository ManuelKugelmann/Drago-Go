// Care rules for a befriended dragon. Pure: the caller passes `now` (ms timestamp).
// A dragon has two needs that run down over time: food (refilled by feeding) and learning (refilled by a
// solved task). When one of them is empty the dragon is sick. Gentle on purpose: sick is the worst that can
// happen, it never gets worse however long the child is away, and one feeding plus one task cures it.

const DAY = 24 * 60 * 60 * 1000;

export const FOOD_LASTS = 3 * DAY;
export const LEARNING_LASTS = 3 * DAY;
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

// -> { food: 0..1, learning: 0..1, mood: 'happy' | 'hungry' | 'curious' | 'sick' }
export function careState(record, now) {
    const food = level(record.fedAt, FOOD_LASTS, now);
    const learning = level(record.taskAt, LEARNING_LASTS, now);
    let mood = 'happy';
    if (food === 0 || learning === 0) mood = 'sick';
    else if (food < LOW && food <= learning) mood = 'hungry';
    else if (learning < LOW) mood = 'curious';
    return { food, learning, mood };
}

export function feed(record, now) {
    return { ...record, fedAt: now };
}

export function taskSolved(record, now) {
    return { ...record, taskAt: now };
}
