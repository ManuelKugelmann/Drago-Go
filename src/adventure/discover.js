// What there is to discover in the scenery of a painted place (data/sights.js): a tap on it says something true about it, and the place remembers
// what was found. When all of a place is found the dragon is glad, once.
import { SIGHTS } from '../data/sights.js';

const ALL = 'Du hast hier alles entdeckt!';
const WAITS = 5000; // ms the last thing found keeps its words before that is said

/**
 * found: the ids found on earlier visits. say(text): its words, and the button of another thing goes with that thing's words; shown() -> the words in the bubble now;
 * answer(sight): the scenery stirs; glad(): all is found, shown at once;
 * keep() -> Promise: it is stored; pay(): after that, once.
 * -> { tap(sight), found() -> ids, owes() -> the words about all being found if they were not said yet, else '' (asked when nobody speaks), stop() }
 */
export function createDiscovery(island, found, { say, shown, answer, glad, keep, pay }) {
    const sights = SIGHTS[island.id] ?? [];
    let owed = false, timer = 0;
    const owes = () => { if (!owed) return ''; owed = false; clearTimeout(timer); return ALL; };
    return {
        tap(sight) {
            say(sight.say);
            answer(sight);
            if (found.includes(sight.id)) return;
            found = [...found, sight.id];
            const all = sights.every(({ id }) => found.includes(id)), stored = keep();
            if (!all) return;
            Promise.resolve(stored).then(pay); // first noted, then paid: finding it again cannot pay twice
            glad();
            owed = true;
            timer = setTimeout(() => { if (owed && shown() === sight.say) say(owes()); }, WAITS); // else it is said the next time nobody speaks
        },
        found: () => found,
        owes,
        stop() { clearTimeout(timer); },
    };
}
