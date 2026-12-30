// A small diary of faults, kept on this device only, so an adult can see (and pass on) what went wrong. It also
// notices when the last visit ended without a goodbye: then the browser gave up the page, most likely because the
// phone ran out of memory. Shown under "Über das Spiel".
import { topScreen } from './back.js';
import { withEntry } from './diary-value.js';

const KEY = `drago-go:${import.meta.env.BASE_URL}:diary`;
const OPEN = `drago-go:${import.meta.env.BASE_URL}:open`;
const LOOK_MS = 4000;

const read = () => {
    try {
        return JSON.parse(localStorage.getItem(KEY)) ?? [];
    } catch {
        return [];
    }
};
const put = (key, value) => {
    try {
        localStorage.setItem(key, value);
    } catch {
        // no local storage: no diary
    }
};
const note = (message) => put(KEY, JSON.stringify(withEntry(read(), new Date().toISOString().slice(0, 16).replace('T', ' '), message)));

/** -> [{ at, what }], oldest first. */
const LATER = /^ResizeObserver loop/; // no fault: the browser tells a changed size one picture later

export const diaryEntries = read;

export function startDiary() {
    window.addEventListener('error', (event) => { if (!LATER.test(event.message)) note(event.error?.stack ?? event.message); });
    window.addEventListener('unhandledrejection', (event) => note(event.reason?.stack ?? event.reason));
    // does not bubble, but it can be caught on its way down
    document.addEventListener('webglcontextlost', () => note('Die Grafik der Karte ist ausgefallen.'), true);

    let last = null;
    try {
        last = localStorage.getItem(OPEN);
    } catch {
        // as above
    }
    if (last) note(`Das Spiel ist von selbst zugegangen. Offen war: ${last}`);
    // While the page is in front it says so; put away or closed properly it takes that back.
    const here = () => {
        const open = topScreen()?.className.split(' ')[0] ?? (document.querySelector('.map-screen') ? 'map' : 'start');
        put(OPEN, document.hidden ? '' : open);
    };
    here();
    setInterval(here, LOOK_MS);
    document.addEventListener('visibilitychange', here);
    window.addEventListener('pagehide', () => put(OPEN, ''));
}
