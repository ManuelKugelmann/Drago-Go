// New versions of the game. A new service worker takes over at once, so no open page can hold an update back; the page itself must be loaded anew to
// show it. It does that by itself, as soon as no screen lies on top and the child is not on a visit in the hollow world: nobody is thrown out of a game or
// a land. Who was on the map is on the map again.
import { topScreen } from './back.js';

const LOOK_AGAIN_MS = 3 * 60 * 1000, TRY_AGAIN_MS = 2000;
const KEPT = 'dragoGoResume', FRESH_MS = 60 * 1000;

/** Pure: may the page load itself anew now? covered: a screen lies on top, or the child is in a land that one enters by a portal (map.js marks it); still: ms since the last touch. */
export const mayReload = ({ covered, still }) => !covered && still >= TRY_AGAIN_MS;
/** Pure: was the page left a moment ago for a new version? kept: what lay in the store, now: ms */
export const comesBack = (kept, now) => Number(kept) > 0 && now - Number(kept) >= 0 && now - Number(kept) < FRESH_MS;

/** After a new version was loaded: whether the child was on the map. Asked once. */
export function wasPlaying() {
    try {
        const kept = sessionStorage.getItem(KEPT);
        sessionStorage.removeItem(KEPT);
        return comesBack(kept, Date.now());
    } catch { return false; }
}

/** playing(): whether the child has left the start screen. -> { waiting(): a new version is there, but the page still shows the old one } */
export function watchUpdates({ playing }) {
    let waiting = false;
    const state = { waiting: () => waiting };
    if (!('serviceWorker' in navigator)) return state;
    let controlled = Boolean(navigator.serviceWorker.controller), touched = performance.now();
    for (const type of ['pointerdown', 'pointermove', 'keydown']) window.addEventListener(type, () => { touched = performance.now(); }, { capture: true, passive: true });
    function renew() {
        waiting = true;
        if (!mayReload({ covered: Boolean(topScreen() ?? document.querySelector('[data-visiting]')), still: performance.now() - touched })) { setTimeout(renew, TRY_AGAIN_MS); return; }
        try { if (playing()) sessionStorage.setItem(KEPT, String(Date.now())); } catch { /* then it starts on the start screen */ }
        location.reload();
    }
    navigator.serviceWorker.addEventListener('controllerchange', () => {
        // the very first worker of a new player is no update
        if (controlled && !waiting) renew();
        controlled = true;
    });
    navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`, { scope: import.meta.env.BASE_URL }).then((registration) => {
        // An installed app stays open for days: look whenever it comes to the front, and every few minutes while it is in use.
        const look = () => registration.update().catch(() => {});
        document.addEventListener('visibilitychange', () => { if (!document.hidden) look(); });
        setInterval(look, LOOK_AGAIN_MS);
        // While a version is being stored: what the page loads for itself goes first (sw.js).
        new PerformanceObserver(() => registration.installing?.postMessage('loading')).observe({ type: 'resource' });
    }).catch(() => {});
    return state;
}
