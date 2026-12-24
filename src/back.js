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

/**
 * Starts listening. onMap(): called when "back" was pressed with nothing open, on the map or the start screen (the next one leaves the game).
 * The browser only takes a kept place in the history seriously after a touch, so it is laid down with the
 * next touch each time.
 */
export function guardBack({ onMap }) {
    let kept = false;
    const keep = () => {
        if (kept) return;
        kept = true;
        history.pushState({ dragoGo: 'inside' }, '');
    };
    keep(); // called from a tap on the start screen
    window.addEventListener('pointerup', keep, true);
    window.addEventListener('popstate', () => {
        kept = false;
        if (topScreen()) goOut();
        else onMap();
    });
    window.addEventListener('keydown', (event) => { if (event.key === 'Escape' && !event.repeat) goOut(); }); // the same on a keyboard
}

// A panel that needs an answer has no way out: "back" does nothing there.
function goOut() {
    [...topScreen()?.querySelectorAll(WAY_OUT) ?? []].find((button) => !button.hidden)?.click();
}
