// What was tapped shows that it was heard: a warm light comes and goes on it until the screen it opens is there. The light is worked out by the
// graphics card out of the thing's own picture (a filter): no second picture, and it goes on while the page is busy loading.
import { calm } from '../calm.js';

const FRESH_MS = 1500, MOST_MS = 8000; // so long ago a tap still counts; longer nothing glows
const WARM = '255 208 120', LIGHT = `brightness(1.3) drop-shadow(0 0 3px rgb(${WARM} / 0.9)) drop-shadow(0 0 12px rgb(${WARM} / 0.9))`, NONE = `brightness(1) drop-shadow(0 0 0 rgb(${WARM} / 0)) drop-shadow(0 0 0 rgb(${WARM} / 0))`;
let tapped = null, since = 0, glowing = null;

/** From now on it remembers what was tapped last. */
export function listen(page = document) {
    page.addEventListener('click', ({ target }) => { tapped = target.closest?.('button, [role="button"], a') ?? null; since = performance.now(); }, true);
}

/** The thing tapped a moment ago glows until answered() is called. Asked for again while it glows, nothing changes. */
export function heard() {
    if (glowing || !tapped?.isConnected || performance.now() - since > FRESH_MS) return;
    const own = getComputedStyle(tapped).filter.replace('none', ''), lit = { filter: `${own} ${LIGHT}` };
    const dark = calm() ? lit : { filter: `${own} ${NONE}` }; // where little movement is asked for the light simply stays
    glowing = tapped.animate([dark, lit], { duration: 380, iterations: Math.ceil(MOST_MS / 380), direction: 'alternate', easing: 'ease-in-out' });
    glowing.id = 'heard'; // it goes on under the screen that comes (style.css holds css animations only)
}

/** The screen is there, or it does not come: the light goes out. */
export function answered() {
    glowing?.cancel();
    glowing = null;
}
