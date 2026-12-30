// A finger in the land: with the open hand it moves the land, with anything else a tap or a drag goes over cells; two fingers always move the land,
// and when they come together or go apart the land steps back or comes near. A drag that reaches the rim of the window pulls the land along. On a desk the wheel moves it, and keys do the rest.
import { FAR, PULL } from '../data/land.js';
import { edgePull } from './edge.js';

const TAP = 8; // px a finger may go and still have tapped
const KEYS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };

/**
 * canvas: the land. moves(): whether one finger moves the land now. cellOf(x, y): the cell under a point of the canvas.
 * move(dx, dy): the land goes along, px. over(from, to): a drag lies over these two cells and all between; done(from, to): the finger was lifted there;
 * drop(): it was given up. draws(): whether such a drag is a line the finger draws instead (the shovel): line([x, y]): it goes there, px, first from where it was set down; lined(): it ends,
 * also where a second finger comes. step([dx, dy], more): an arrow key, more: with the shift key; enter(); choose(n): a number key, from 0.
 * tap([x, y]): one finger that moves the land was set down and lifted in one place. back(), near([x, y] or null): the land is to be seen from
 * far, or from near again, at that point of the canvas. room(): { left, top, right, bottom } px of the canvas that nothing covers.
 * strokes(event): this finger, the only one, is not for the land (it came down on the dragon): the land leaves it alone.
 * -> leave()
 */
export function watchLand(canvas, { moves, cellOf, move, over, done, drop, draws = () => false, line, lined, step, enter, choose, tap, back, near, room, strokes = () => false }) {
    const fingers = new Map(); // pointer id -> [x, y]
    let from = null, to = null; // of a drag over cells
    let start = null, drawn = false; // of a line: where the finger was set down; whether it has gone far enough to draw
    let began = null, gone = 0, apart = 0; // of a finger that moves the land: where it was set down, how far it went; of two fingers: how far apart they were, 0: they have spoken
    const span = () => { const [a, b] = [...fingers.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]); };
    let pulling = 0, pulled = 0; // the picture that pulls the land along next, and when the last one did

    /** While a drag over cells rests at the rim, the land goes along under it, and the drag grows. */
    function pull(ms) {
        pulling = 0;
        const at = fingers.values().next().value;
        if (!from || fingers.size !== 1) return;
        const [across, down] = edgePull(at, room(), PULL.edge), px = PULL.pace * Math.min(50, ms - pulled) / 1000;
        if (!across && !down) return;
        pulled = ms;
        move(-across * px, -down * px);
        goes(at);
        pulling = requestAnimationFrame(pull);
    }
    const here = (event) => { const box = canvas.getBoundingClientRect(); return [event.clientX - box.left, event.clientY - box.top]; };
    const same = (a, b) => a[0] === b[0] && a[1] === b[1];

    /** A finger that is not for the land's place goes there. */
    function goes(at) {
        if (!drawn && draws() && Math.hypot(at[0] - start[0], at[1] - start[1]) > TAP) { drawn = true; line(start); }
        if (drawn) return line(at);
        const next = cellOf(...at);
        if (!same(next, to) && !draws()) { to = next; over(from, to); }
    }
    function ended() { drawn = false; lined(); }

    function down(event) {
        if (event.pointerType === 'mouse' && event.button !== 0) return;
        if (!fingers.size && strokes(event)) return;
        canvas.setPointerCapture(event.pointerId);
        fingers.set(event.pointerId, here(event));
        if (fingers.size > 1) { if (drawn) ended(); else if (from) drop(); from = to = began = null; apart = fingers.size === 2 ? span() : 0; return; } // a second finger: the land is moved
        if (moves()) { began = here(event); gone = 0; return; }
        start = here(event);
        from = to = cellOf(...start);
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
        goes(now);
        if (!pulling && edgePull(now, room(), PULL.edge).some(Boolean)) { pulled = performance.now(); pulling = requestAnimationFrame(pull); }
    }
    function up(event) {
        if (!fingers.delete(event.pointerId)) return;
        if (!from) { if (began && gone < TAP && event.type === 'pointerup') tap(began); began = null; return; }
        const [first, last] = [from, to];
        from = to = null;
        if (drawn) return ended();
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
    return () => { cancelAnimationFrame(pulling); for (const [name, hear] of heard) canvas.removeEventListener(name, hear); canvas.removeEventListener('wheel', wheel); };
}
