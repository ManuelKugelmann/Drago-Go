// Shelves for the pictures of the dragons: what nobody asked for lately goes, unless a dragon is still painted from it.
import { createShelf } from '../../shelf.js';

const IDLE = 12000; // ms
const shelves = [];
let fading = 0;

function fade() {
    let held = 0;
    for (const shelf of shelves) held += shelf.fade(IDLE);
    fading = held ? setTimeout(fade, IDLE) : 0;
}

/** -> a shelf (src/shelf.js) that keeps no more than `most` */
export function fadingShelf(most) {
    const shelf = createShelf(most, { now: () => performance.now() });
    shelves.push(shelf);
    return { ...shelf, get(key, make) { fading ||= setTimeout(fade, IDLE); return shelf.get(key, make); } };
}
