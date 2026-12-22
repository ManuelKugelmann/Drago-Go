// A berry can be carried from the basket with a finger and dropped somewhere.
import './feeding.css';
import { element } from './dom.js';
import { thingSvg } from './things.js';

const DRAG_START = 10; // px a finger moves before a tap on the basket becomes carrying a berry

/**
 * basket: the basket's button. screen: where the carried berry is shown. canCarry() -> whether a berry can be
 * taken now. dropped(x, y): the berry was let go at this point of the screen.
 */
export function carryBerries(basket, { screen, canCarry, dropped }) {
    let from = null, berry = null, carried = false;
    const follow = (event) => { berry.style.left = `${event.clientX}px`; berry.style.top = `${event.clientY}px`; };
    basket.addEventListener('pointerdown', (event) => {
        carried = false;
        if (!canCarry()) return;
        from = { x: event.clientX, y: event.clientY };
        try { basket.setPointerCapture(event.pointerId); } catch { /* a pointer that is already gone */ }
    });
    basket.addEventListener('pointermove', (event) => {
        if (!from) return;
        if (!berry && Math.hypot(event.clientX - from.x, event.clientY - from.y) > DRAG_START) {
            berry = element('span', 'base-carried');
            berry.innerHTML = thingSvg('berry');
            screen.append(berry);
        }
        if (berry) follow(event);
    });
    const drop = (event) => {
        if (berry) {
            berry.remove();
            carried = true;
            if (event.type === 'pointerup') dropped(event.clientX, event.clientY);
        }
        from = berry = null;
    };
    basket.addEventListener('pointerup', drop);
    basket.addEventListener('pointercancel', drop);
    // the click that ends a carry is not a tap on the basket
    basket.addEventListener('click', (event) => { if (carried) { carried = false; event.stopImmediatePropagation(); } }, true);
}
