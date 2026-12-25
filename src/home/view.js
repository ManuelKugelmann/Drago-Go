// What the "Meine Drachen" screen shows for each friend. Pure: friends, care records and `now` in, cards out.
import { LOW, careState, newRecord } from '../care/care.js';
import { CATEGORIES } from '../data/dragons.js';
import { likes } from '../storage/learned.js';

const SAYS = {
    happy: 'Mir geht es gut!',
    hungry: 'Ich habe Hunger.',
    curious: 'Ich möchte etwas lernen.',
};
// A dragon with an empty need rests. It says what makes it lively again, and never that the child was away.
const RESTING = 'Ich bin schlapp und ruhe mich aus.';
const restingSays = (state) => {
    if (state.food < LOW && state.learning < LOW) return `${RESTING} Eine Beere und eine Aufgabe machen mich wieder munter!`;
    return state.food < LOW ? `${RESTING} Eine Beere macht mich wieder munter!` : `${RESTING} Eine Aufgabe mit dir macht mich wieder munter!`;
};
const NEEDIEST_FIRST = ['sick', 'hungry', 'curious', 'happy'];
const FULL = 0.9; // above this the dragon does not want more food

const percent = (level) => Math.round(level * 100);

// friends: stored `friends` list. records: stored `care` object ({ [friendId]: record }). now: ms timestamp.
// -> [{ friend, mood, says, kind, about, food, learning, play, explore: 0..100, canFeed }], the dragons that need something first.
export function homeCards(friends, records, now) {
    const known = Array.isArray(friends) ? friends.filter((friend) => friend && friend.id != null) : [];
    return known
        .map((friend) => {
            const state = careState(records?.[friend.id] ?? newRecord(friend), now);
            return {
                friend,
                mood: state.mood,
                says: state.mood === 'sick' ? restingSays(state) : SAYS[state.mood],
                kind: CATEGORIES[friend.category]?.name ?? '',
                about: likes(friend.subject),
                food: percent(state.food),
                learning: percent(state.learning),
                play: percent(state.play),
                explore: percent(state.explore),
                canFeed: state.food < FULL,
            };
        })
        .sort((a, b) => NEEDIEST_FIRST.indexOf(a.mood) - NEEDIEST_FIRST.indexOf(b.mood) || (b.friend.since ?? 0) - (a.friend.since ?? 0));
}
