// What the "Meine Drachen" screen shows for each friend. Pure: friends, care records and `now` in, cards out.
import { careState, newRecord } from '../care/care.js';
import { CATEGORIES, SUBJECTS } from '../data/dragons.js';

const SAYS = {
    happy: 'Mir geht es gut!',
    hungry: 'Ich habe Hunger.',
    curious: 'Ich möchte etwas lernen.',
    sick: 'Mir geht es nicht gut. Füttere mich und löse eine Aufgabe mit mir!',
};
const NEEDIEST_FIRST = ['sick', 'hungry', 'curious', 'happy'];
const FULL = 0.9; // above this the dragon does not want more food

const percent = (level) => Math.round(level * 100);

// friends: stored `friends` list. records: stored `care` object ({ [friendId]: record }). now: ms timestamp.
// -> [{ friend, mood, says, about, food, learning, canFeed }], the dragons that need something first.
export function homeCards(friends, records, now) {
    const known = Array.isArray(friends) ? friends.filter((friend) => friend && friend.id != null) : [];
    return known
        .map((friend) => {
            const state = careState(records?.[friend.id] ?? newRecord(friend), now);
            const category = CATEGORIES[friend.category]?.name;
            const subject = SUBJECTS[friend.subject]?.name ?? 'Aufgaben';
            return {
                friend,
                mood: state.mood,
                says: SAYS[state.mood],
                about: category ? `${category} · mag ${subject}` : `mag ${subject}`,
                food: percent(state.food),
                learning: percent(state.learning),
                canFeed: state.food < FULL,
            };
        })
        .sort((a, b) => NEEDIEST_FIRST.indexOf(a.mood) - NEEDIEST_FIRST.indexOf(b.mood) || (b.friend.since ?? 0) - (a.friend.since ?? 0));
}
