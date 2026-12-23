// A game that grows on a large window (shell.js, options.grows) is laid out in its own px and shown larger as a whole.
// What the page measures on the glass (getBoundingClientRect, the window's width) is then that many times what the
// game's css counts, and shares of the window (dvh) do not grow along: css divides them by --game-zoom.

const LAID_OUT = 724; // px of height a game is laid out for without its rules for low screens (the highest of them: 720)
const WIDE = 640;     // px of width a grown game keeps at least, so its column never meets the sides
const MOST = 1.6, WORTH = 1.1; // never larger than this; under this it is not worth a blur of the pictures

/** Pure. The window in px -> how many times larger a game is shown there; 1 on phones and low windows. */
export function growFor(width, height) {
    const by = Math.min(MOST, height / LAID_OUT, width / WIDE);
    return by >= WORTH ? Math.round(by * 100) / 100 : 1;
}

/** -> how many times larger than laid out this element is shown; 1 where nothing grows */
export const zoomOf = (element) => element.currentCSSZoom ?? 1;

/**
 * Keeps this game as large as its window allows. Does nothing in a browser that cannot tell how much an element
 * has grown: there the game's measuring would be off. -> stop()
 */
export function growWithWindow(overlay) {
    if (!('currentCSSZoom' in overlay)) return () => {};
    const fit = () => {
        const by = growFor(window.innerWidth, window.innerHeight);
        overlay.style.zoom = by === 1 ? '' : by;
        overlay.style.setProperty('--game-zoom', by);
    };
    fit();
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
}
