// The money that lies ready to pay for the struts: the coins and notes of src/games/coins.js, one on every place of the pile.
// They lie over the picture, where the canvas has the places; a finger on them is read by input.js like one on a plank.
import '../coins.css';
import { coinThing } from '../coins.js';
import { tileOf } from './view.js';

export function createPurse(root, canvas) {
    const node = document.createElement('div');
    node.className = 'builder-purse';
    root.append(node);
    let things = [], lying = null;
    /** pieces: cents of every place, or null while nothing is paid for. given: the places whose piece is handed over. */
    return function show(view, pieces, given) {
        if (pieces !== lying) {
            things = (pieces ?? []).map(coinThing);
            node.replaceChildren(...things.map((thing) => thing.element));
            lying = pieces;
        }
        things.forEach(({ element, wide, high }, index) => {
            const { x, y, w, h } = tileOf(view, index), size = Math.min(w, h) - 2; // of the largest coin
            // a note is as wide as its place whatever it is worth: its number must stay readable on a small phone
            const across = element.classList.contains('note') ? size : size * wide, up = (across * high) / wide;
            Object.assign(element.style, {
                left: `${canvas.offsetLeft + x + (w - across) / 2}px`, top: `${canvas.offsetTop + y + (h - up) / 2}px`, width: `${across}px`, height: `${up}px`,
            });
            element.hidden = given[index];
        });
    };
}
