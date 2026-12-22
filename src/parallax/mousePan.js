// Panning a wide scene without a touch screen: drag it with the mouse, turn the wheel, or press the arrow keys.
// With a finger the browser does it all by itself.
import { topScreen } from '../back.js';

const DRAG_START = 6; // px the mouse moves before a click becomes a drag
const LINE = 40; // px of a wheel that counts in lines
const KEY_SHARE = 0.6; // of the view, per key press

/** How far a turn of the wheel pans, px. 0: it is a sideways turn, which the browser does itself. */
export function wheelWay({ deltaX, deltaY, deltaMode }, view) {
    if (Math.abs(deltaX) >= Math.abs(deltaY)) return 0;
    return deltaY * [1, LINE, view][deltaMode];
}

/** Which way a key pans, px. Anything but the arrows to the sides: 0. */
export const keyWay = (key, view) => ({ ArrowLeft: -1, ArrowRight: 1 }[key] ?? 0) * view * KEY_SHARE;

/** scroller: the element that pans. mayPan(): false while somebody else moves the scene. -> stop() */
export function panByMouse(scroller, mayPan) {
    let goal = null, grip = null, dragged = false;
    const calm = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const range = () => scroller.scrollWidth - scroller.clientWidth;
    // several turns in a row add up, also while the scene is still on its way
    const pan = (way) => {
        goal = Math.max(0, Math.min(range(), (goal ?? scroller.scrollLeft) + way));
        scroller.scrollTo({ left: goal, behavior: calm?.matches ? 'instant' : 'smooth' });
    };
    const arrived = () => { goal = null; };

    const turned = (event) => {
        const way = event.ctrlKey ? 0 : wheelWay(event, scroller.clientWidth);
        if (!way || !mayPan() || range() <= 0) return;
        event.preventDefault();
        pan(way);
    };
    const pressed = (event) => {
        const way = keyWay(event.key, scroller.clientWidth);
        if (!way || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || !mayPan() || !topScreen()?.contains(scroller)) return;
        event.preventDefault();
        pan(way);
    };

    const grab = (event) => {
        dragged = false;
        if (event.pointerType !== 'mouse' || event.button !== 0 || !mayPan() || range() <= 0) return;
        if (event.target.closest('button')?.hasPointerCapture(event.pointerId)) return; // it is being carried itself (base/carry.js)
        grip = { x: event.clientX, from: scroller.scrollLeft };
    };
    const move = (event) => {
        if (!grip) return;
        if (!mayPan() || !(event.buttons & 1)) { release(); return; }
        const way = event.clientX - grip.x;
        if (!dragged && Math.abs(way) < DRAG_START) return;
        dragged = true;
        scroller.style.cursor = 'grabbing';
        scroller.scrollTo({ left: grip.from - way, behavior: 'instant' });
    };
    const release = () => { grip = null; hover(); setTimeout(() => { dragged = false; }); }; // its click, if there is one, comes first
    const hover = () => { scroller.style.cursor = range() > 0 ? 'grab' : ''; };
    // the click that ends a drag is not a tap on what lies under the mouse
    const clicked = (event) => { if (dragged) { event.stopPropagation(); event.preventDefault(); } };

    const heard = [
        [scroller, 'wheel', turned, { passive: false }], [scroller, 'scrollend', arrived], [scroller, 'pointerenter', hover],
        [scroller, 'pointerdown', grab], [scroller, 'click', clicked, true], [scroller, 'dragstart', (event) => event.preventDefault()],
        [window, 'pointermove', move], [window, 'pointerup', release], [window, 'pointercancel', release], [window, 'keydown', pressed],
    ];
    for (const [node, name, act, how] of heard) node.addEventListener(name, act, how);
    return () => { for (const [node, name, act, how] of heard) node.removeEventListener(name, act, how); };
}
