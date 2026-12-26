// A finger in the land: with the open hand it moves the land, with anything else a tap or a drag goes over cells; two fingers always move the land,
// and when they come together or go apart the land steps back or comes near. On a desk the wheel moves it, and keys do the rest.
import { FAR } from '../data/land.js';

const TAP = 8; // px a finger may go and still have tapped
const KEYS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };

/**
 * canvas: the land. moves(): whether one finger moves the land now. cellOf(x, y): the cell under a point of the canvas.
 * move(dx, dy): the land goes along, px. over(from, to): a drag lies over these two cells and all between; done(from, to): the finger was lifted there;
 * drop(): it was given up. step([dx, dy], more): an arrow key, more: with the shift key; enter(); choose(n): a number key, from 0.
 * tap([x, y]): one finger that moves the land was set down and lifted in one place. back(), near([x, y] or null): the land is to be seen from
 * far, or from near again, at that point of the canvas.
 * -> leave()
 */
export function watchLand(canvas, { moves, cellOf, move, over, done, drop, step, enter, choose, tap, back, near }) {
    const fingers = new Map(); // pointer id -> [x, y]
    let from = null, to = null; // of a drag over cells
    let began = null, gone = 0, apart = 0; // of a finger that moves the land: where it was set down, how far it went; of two fingers: how far apart they were, 0: they have spoken
    const span = () => { const [a, b] = [...fingers.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]); };
    const here = (event) => { const box = canvas.getBoundingClientRect(); return [event.clientX - box.left, event.clientY - box.top]; };
    const same = (a, b) => a[0] === b[0] && a[1] === b[1];

    function down(event) {
        if (event.pointerType === 'mouse' && event.button !== 0) return;
        canvas.setPointerCapture(event.pointerId);
        fingers.set(event.pointerId, here(event));
        if (fingers.size > 1) { if (from) drop(); from = to = began = null; apart = fingers.size === 2 ? span() : 0; return; } // a second finger: the land is moved
        if (moves()) { began = here(event); gone = 0; return; }
        from = to = cellOf(...here(event));
        over(from, to);
    }
    function along(event) {
        const before = fingers.get(event.pointerId);
        if (!before) return;
        const now = here(event);
        fingers.set(event.pointerId, now);
        if (!from) {
            gone += Math.hypot(now[0] - before[0], now[1] - before[1]);
            if (fingers.size === 2 && apart) {
                const [a, b] = [...fingers.values()], by = span() / apart;
                if (by < FAR.pinch) { apart = 0; back(); } else if (by > 1 / FAR.pinch) { apart = 0; near([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]); }
            }
            return move((now[0] - before[0]) / fingers.size, (now[1] - before[1]) / fingers.size);
        }
        const next = cellOf(...now);
        if (!same(next, to)) { to = next; over(from, to); }
    }
    function up(event) {
        if (!fingers.delete(event.pointerId)) return;
        if (!from) { if (began && gone < TAP && event.type === 'pointerup') tap(began); began = null; return; }
        const [first, last] = [from, to];
        from = to = null;
        if (event.type === 'pointerup') done(first, last); else drop();
    }
    function wheel(event) {
        event.preventDefault();
        if (!event.ctrlKey) return move(-event.deltaX, -event.deltaY);
        if (event.deltaY > 0) back(); else near(here(event)); // two fingers on a pad, or the wheel with the control key
    }
    function key(event) {
        if (KEYS[event.key]) step(KEYS[event.key], event.shiftKey);
        else if (event.key === 'Enter' || event.key === ' ') enter();
        else if (/^[1-9]$/.test(event.key)) choose(Number(event.key) - 1);
        else if (event.key === '-') back();
        else if (event.key === '+' || event.key === '=') near(null);
        else return;
        event.preventDefault();
    }
    const heard = [['pointerdown', down], ['pointermove', along], ['pointerup', up], ['pointercancel', up], ['keydown', key]];
    for (const [name, hear] of heard) canvas.addEventListener(name, hear);
    canvas.addEventListener('wheel', wheel, { passive: false });
    return () => { for (const [name, hear] of heard) canvas.removeEventListener(name, hear); canvas.removeEventListener('wheel', wheel); };
}
