// Which valleys of the hollow world the child has come to. The first time in one it is told its name and who lives there, and each time what the dragons there wish for; only the names of invented valleys are kept, never a place.
import { emit } from '../events.js';
import { load, update } from '../storage/storage.js';
import { homeOf } from './lands.js';
import { foundText } from './valleys.js';

const FOUND_MS = 6000, SOON_MS = 2500;

/** toast(text, ms). tellWish(id of the valley): says what is still wished for there, if anything is. -> at(place): to be told where the child is */
export function createFoundValleys(toast, tellWish) {
    let known = null, here = null, last = null;
    function at(place) {
        last = place;
        const valley = homeOf(place);
        if (!known || !valley || valley === here) return;
        here = valley;
        const wish = () => { if (here === valley) tellWish(valley.id); };
        if (known.has(valley.id)) { setTimeout(wish, SOON_MS); return; }
        known.add(valley.id);
        update('valleys', [], () => [...known]);
        toast(foundText(valley, known.size), FOUND_MS);
        setTimeout(wish, FOUND_MS);
        emit('valley:found', { id: valley.id });
    }
    load('valleys', []).then((list) => { known = new Set(Array.isArray(list) ? list : []); if (last) at(last); });
    return { at };
}
