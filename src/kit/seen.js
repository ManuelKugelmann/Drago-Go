// What a maths task asks about (`task.seen`, tasks/maths-seen.js) as a piece of a page: under the words in a dragon's bubble, in the exercise book, on the page ?questions.
import '../games/coins.css';
import './figure.css';
import './seen.css';
import { coinThing } from '../games/coins.js';
import { drawnSeen } from '../tasks/seen-drawing.js';

/** solved: it is explained, or an example with its answer. */
export function seenOf(seen, solved = false) {
    const node = document.createElement('span');
    node.className = 'seen-place';
    if (seen.kind !== 'money') { node.innerHTML = drawnSeen(seen, solved); return node; }
    node.classList.add('seen-money');
    node.style.setProperty('--many', seen.pieces.length);
    node.append(...seen.pieces.map((cents) => {
        const { element, wide, high } = coinThing(cents);
        element.style.setProperty('--wide', wide);
        element.style.setProperty('--tall', high);
        return element;
    }));
    return node;
}

/** After the first miss what is drawn in here helps, where it can: a sheet shows its first place done. */
export function sheetBegun(place, seen) {
    if (seen?.begun) place.querySelector('.seen-place')?.replaceWith(seenOf(seen.begun));
}
