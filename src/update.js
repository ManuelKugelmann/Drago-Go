// New versions of the game. A new service worker takes over at once, so no open page can hold an update back; the page itself
// must be loaded anew to show it. That happens by itself only where it throws no child out of a game; else a small
// button offers it (style.css hides it while a screen lies over the page).
import { topScreen } from './back.js';

/** A child that was away this long does not mind starting from the start screen. */
export const AWAY_MS = 60 * 1000;
const LOOK_AGAIN_MS = 10 * 60 * 1000;

/** Pure: may the page load itself anew now? playing: the map is open; covered: a screen lies on top; away: ms the page was just out of sight. */
export const mayReload = ({ playing, covered, away = 0 }) => !covered && (!playing || away >= AWAY_MS);

/** playing(): whether the child has left the start screen. -> { waiting(): a new version is there, but the page still shows the old one } */
export function watchUpdates({ playing }) {
    let waiting = false;
    const state = { waiting: () => waiting };
    if (!('serviceWorker' in navigator)) return state;
    let controlled = Boolean(navigator.serviceWorker.controller), hiddenAt = 0;
    const renew = (away = 0) => {
        if (mayReload({ playing: playing(), covered: Boolean(topScreen()), away })) location.reload();
        else if (!waiting) offer();
    };
    function offer() {
        waiting = true;
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'update-now';
        button.textContent = 'Neue Version: neu laden';
        button.addEventListener('click', () => location.reload());
        document.body.append(button);
    }
    navigator.serviceWorker.addEventListener('controllerchange', () => {
        // the very first worker of a new player is no update
        if (controlled) renew();
        controlled = true;
    });
    navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`, { scope: import.meta.env.BASE_URL }).then((registration) => {
        // An installed app stays open for days: look whenever it comes to the front, and every few minutes while it is in use.
        const look = () => registration.update().catch(() => {});
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) { hiddenAt = Date.now(); return; }
            if (waiting) renew(Date.now() - hiddenAt);
            look();
        });
        setInterval(look, LOOK_AGAIN_MS);
    }).catch(() => {});
    return state;
}
