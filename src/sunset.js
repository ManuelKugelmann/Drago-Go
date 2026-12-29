// How dark it is just now, by the sun over Bavaria (map/three/sunlit.js), and how a screen that stays open goes along with it. For developing, &dark=0 .. 2 in the address is another light: day, dusk, night.
import { darkAt, nameOf } from './map/three/sunlit.js';

const LOOKS_MS = 1000; // there is a new step about once a minute, but who was covered shall not be seen in the light of before

/** -> 0 day .. 1 dusk .. 2 night, for blend() */
export function darkNow() {
    const wanted = new URLSearchParams(location.search).get('dark');
    return wanted === null ? darkAt(Date.now()) : Math.max(0, Math.min(2, Number(wanted) || 0));
}

/** -> 'day', 'dusk' or 'night', by how it looks. What goes by the clock, as bedtime, asks the clock. */
export const timeNow = () => nameOf(darkNow());

const shown = new Map(); // who shows the light -> { covered, last: how dark it was there last }
let timer = 0;
function look() {
    const dark = darkNow();
    for (const [show, its] of [...shown]) if (its.last !== dark && shown.has(show) && !its.covered()) { its.last = dark; show(dark); }
}

/** show(dark) at once, and again whenever the light has changed so much that one sees it, but not while covered(), as of a loop (loop.js): afterwards. -> stop() */
export function inSunlight(show, covered = () => false) {
    const dark = darkNow();
    shown.set(show, { covered, last: dark });
    show(dark);
    if (!timer) {
        timer = setInterval(look, LOOKS_MS);
        document.addEventListener('visibilitychange', look);
    }
    return () => {
        shown.delete(show);
        if (shown.size) return;
        clearInterval(timer);
        document.removeEventListener('visibilitychange', look);
        timer = 0;
    };
}
