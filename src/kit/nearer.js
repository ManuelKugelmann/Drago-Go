// A place of the page that fills the window and comes nearer with two fingers, or the wheel; one finger then moves it about. Its things keep their places in it.
import './nearer.css';
import { element } from '../base/dom.js';
import { gripped, shiftOf } from './pan.js';

const NEAREST = 1.8; // nearer than that a painting is only a blur

/** -> { node: what is gripped (grip.js), inside: what comes nearer, on(): whether it is near, move(from, to, times): as grip.js tells it -> whether it was meant for this, rest(): glides back } */
export function createNearer(...things) {
    const node = element('div', 'nearer'), inside = element('div', 'nearer-inside');
    let look = null;
    inside.append(...things);
    node.append(inside);
    function show(next, glides) {
        inside.classList.toggle('glides', glides);
        look = next?.zoom > 1.001 ? next : null;
        inside.style.transform = look ? shiftOf(look, node.clientWidth, node.clientHeight) : '';
    }
    return {
        node, inside,
        on: () => look !== null,
        move(from, to, times) {
            if (!look && times === 1) return false;
            const wide = node.clientWidth, high = node.clientHeight, rest = { x: wide / 2, y: high / 2, zoom: 1 };
            show(gripped({ unit: 1, middle: [rest.x, rest.y], size: [wide, high], sides: 0, most: NEAREST }, look ?? rest, from, to, times, wide, high), false);
            return true;
        },
        rest() { if (look) show(null, true); },
    };
}
