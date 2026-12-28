// A finger on a dragon: it pokes it, strokes it, or waves something about before it (touch.js). This only listens and stops nothing.
import { createTouch, lift, move, press } from './touch.js';

const TAP = 12, THINGS = 'button, a, input, [role="button"]'; // px a finger that taps may slip

/**
 * element: what lies over the dragon on the screen. pointOf(event): where the finger is, spots(): where the parts of the dragon are, both as in touch.js. there(event): whether the dragon is under the finger, not a gap beside it.
 * quiet(): nothing is felt now. tell({ poke: part } | { stroke: part } | { lure: true })
 * A finger that came down on something else to be tapped or taken (a berry, a sign) is left to that.
 * -> { tapped(): whether the last finger stayed where it was: a click comes after a stroke, too, drop() }
 */
export function watchFinger({ element, pointOf, spots, there, quiet = () => false, tell }) {
    const touch = createTouch(), now = () => performance.now() / 1000;
    let from = null, far = false, taken = false; // where the finger came down, whether it went away from there, and whether something else has it
    const listens = [
        [window, 'pointerdown', (event) => { if (event.isPrimary) { from = [event.clientX, event.clientY]; far = false; const thing = event.target.closest?.(THINGS); taken = Boolean(thing) && thing !== element; } }, true], // before the element hears of it
        [element, 'pointerdown', (event) => { if (event.isPrimary && !quiet() && there(event)) press(touch, pointOf(event), now(), spots()); }],
        [window, 'pointermove', (event) => {
            if (!event.isPrimary) return;
            far ||= Boolean(from) && Math.hypot(event.clientX - from[0], event.clientY - from[1]) > TAP;
            if (taken) return;
            if (quiet()) { touch.down = null; return; }
            const told = move(touch, pointOf(event), now(), spots());
            if (told) tell(told);
        }],
        [window, 'pointerup', (event) => { if (!event.isPrimary) return; const told = lift(touch, now()); from = null; taken = false; if (told && !quiet()) tell(told); }],
        [element, 'click', (event) => { if (!event.detail && !quiet()) tell({ poke: 'head' }); }], // by a key, without a finger
        [window, 'pointercancel', () => { touch.down = from = null; taken = false; }],
    ];
    element.classList.add('felt'); // style.css: or the browser takes a finger that strokes for one that scrolls
    for (const [on, name, does, capture = false] of listens) on.addEventListener(name, does, { passive: true, capture });
    return {
        tapped: () => !far,
        drop() {
            element.classList.remove('felt');
            for (const [on, name, does, capture = false] of listens) on.removeEventListener(name, does, { capture });
        },
    };
}
