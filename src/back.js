// The phone's back button and back gesture. Without this they leave the game from wherever the child is – and a
// swipe near the edge of the screen counts as "back", so the game seemed to crash. Here "back" closes what lies
// on top (a game, the home, a panel), as its own button would; on the map it takes a second one to leave.

/** The button that leaves a screen, in every screen that lies over the map. */
const WAY_OUT = 'button[class*="-close"], .base-way, [data-way-out]';

/** The screen on top: the one that was opened last. null on the map and the start screen. */
export function topScreen(root = document) {
    return [...root.querySelectorAll('[role="dialog"]')].pop() ?? null;
}

const LATELY_MS = 100;
let lately = null, askedAt = -Infinity;
/** topScreen() for whoever asks with every picture: the page is searched ten times a second at most. now: ms */
export function topScreenLately(now = performance.now(), root = document) {
    if (now - askedAt >= LATELY_MS || now < askedAt || lately?.isConnected === false) { lately = topScreen(root); askedAt = now; }
    return lately;
}

/** So many times "back" can be pressed without touching the game in between: visit, home, map and what lies over them. */
export const STEPS_KEPT = 5;

const keptAt = (state) => Number(state?.dragoGo) || 0;

/**
 * Starts listening. onMap(): called when "back" was pressed with nothing open, on the map or the start screen; the next one leaves the game,
 * or this one does if it returns true.
 * The browser takes places in the history seriously only after a touch, and new ones no more once "back" was pressed. So every touch lays down
 * several: a child that wipes back twice in a row gets from the visit to the map, not out of the game.
 */
export function guardBack({ onMap }) {
    let at = keptAt(history.state); // how many kept places lie below; still known after the page was loaded anew
    let cleared = null; // what to do when the kept places are gone
    // Only for a real touch, not for the click of goOut(): places laid down without one make the browser skip all of them.
    const keep = ({ isTrusted }) => { while (isTrusted && at < STEPS_KEPT) history.pushState({ dragoGo: ++at }, ''); };
    for (const touch of ['pointerup', 'click']) window.addEventListener(touch, keep, true); // a click: also by a key
    window.addEventListener('popstate', ({ state }) => {
        const before = at;
        at = keptAt(state);
        if (cleared) { const then = cleared; cleared = null; then(); return; }
        if (at >= before) return; // forward
        if (topScreen()) { goOut(); return; }
        const then = onMap() ? () => history.back() : () => {}; // nothing is kept any more: the next one leaves
        if (at > 0) { cleared = then; history.go(-at); } else then();
    });
    window.addEventListener('keydown', (event) => { if (event.key === 'Escape' && !event.repeat) goOut(); }); // the same on a keyboard
}

// A panel that needs an answer has no way out: "back" does nothing there.
export function goOut() {
    [...topScreen()?.querySelectorAll(WAY_OUT) ?? []].find((button) => !button.hidden)?.click();
}
