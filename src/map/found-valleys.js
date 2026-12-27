// Which valleys of the hollow world the child has come to. The first time in one it is told its name and who lives there; only the names of invented valleys are kept, never a place.
import { emit } from '../events.js';
import { load, update } from '../storage/storage.js';
import { homeOf } from './lands.js';
import { foundText } from './valleys.js';

/** toast(text, ms). -> at(place): to be told where the child is */
export function createFoundValleys(toast) {
    let known = null, here = null, last = null;
    function at(place) {
        last = place;
        const valley = homeOf(place);
        if (!known || !valley || valley === here) return;
        here = valley;
        if (known.has(valley.id)) return;
        known.add(valley.id);
        update('valleys', [], () => [...known]);
        toast(foundText(valley, known.size), 6000);
        emit('valley:found', { id: valley.id });
    }
    load('valleys', []).then((list) => { known = new Set(Array.isArray(list) ? list : []); if (last) at(last); });
    return { at };
}
