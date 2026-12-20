// Which of the child's dragons need something right now, for the places outside the home that should say so:
// the sign at the camp and the start screen. Pure; the care rules themselves live in src/care/care.js.
import { careState, newRecord } from '../care/care.js';

const ORDER = { sick: 0, hungry: 1, curious: 2 };

/** -> [{ friend, mood }] for every dragon that is not happy, the one that needs most first. */
export function needing(friends, records, now) {
    return (Array.isArray(friends) ? friends : [])
        .map((friend) => ({ friend, mood: careState(records?.[friend.id] ?? newRecord(friend), now).mood }))
        .filter((each) => each.mood !== 'happy')
        .sort((a, b) => ORDER[a.mood] - ORDER[b.mood]);
}

/** One friendly line about what a dragon needs. Never blames the child for having been away. */
export function needLine(name, mood) {
    if (mood === 'hungry') return `${name} hat Hunger. Bringst du Beeren?`;
    if (mood === 'curious') return `${name} möchte etwas lernen. Hilfst du?`;
    return `${name} braucht dich. Schau mal vorbei!`;
}
