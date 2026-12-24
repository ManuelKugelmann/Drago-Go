// A game is laid out in its own px and shown larger as a whole where the window has the room: a wide window of any height shows
// the layout of a phone held sideways, what is asked beside the board and the board as high as the window; a large upright one that of a phone held upright.
// Its frame (.game-window, shell.js) is what is enlarged, and is the css container `game` as well: the rules of the games ask
// `@container game (…)` and count in --vw and --vh (shell.css), so they follow the layout and not the glass. What the page measures on the glass
// (getBoundingClientRect, clientX) is zoomOf(element) times what css and clientWidth count.

const LOW = 480, NARROWEST = 560; // px: up to this height and from this width on a game lies sideways (the same numbers as in the games' css)
const SIDEWAYS = 460;             // px of height a wide window is laid out in
const UPRIGHT = 724, COLUMN = 640; // px of height, and of width at least, an upright one is laid out in: no rule for low screens is met (the highest of them: 720)
const MOST = 1.6, WORTH = 1.1;    // an upright one is never shown larger than this; under this it is not worth a blur of the pictures

const round = (by) => Math.round(by * 1000) / 1000;

/** Pure. The window in px -> how many times larger a game is shown there; 1 on phones. */
export function growFor(width, height) {
    if (height <= LOW) return 1;
    const wide = height / SIDEWAYS;
    if (width / wide >= NARROWEST) return round(wide);
    const by = Math.min(MOST, height / UPRIGHT, width / COLUMN);
    return by >= WORTH ? round(by) : 1;
}

/** Pure. Whether a game laid out in so many px lies sideways: what is asked beside what is touched. */
export const isSideways = (width, height) => width >= NARROWEST && height <= LOW;

/** -> how many times larger than laid out this element is shown; 1 where nothing grows */
export const zoomOf = (element) => element.currentCSSZoom ?? 1;

/** Where an element lies on the glass, in the px its game is laid out in. */
export function boxOf(element) {
    const { left, top, width, height } = element.getBoundingClientRect(), by = zoomOf(element);
    return { left: left / by, top: top / by, right: (left + width) / by, bottom: (top + height) / by, width: width / by, height: height / by };
}

/** Where a finger is on an element, from its upper left corner, in the px its game is laid out in. */
export function pointOn(element, { clientX, clientY }) {
    const { left, top } = element.getBoundingClientRect(), by = zoomOf(element);
    return { x: (clientX - left) / by, y: (clientY - top) / by };
}

/** Pixels of the screen per px of this element, `most` at the most. */
export const sharpnessOf = (element, most) => Math.min(most, (window.devicePixelRatio || 1) * zoomOf(element));

/** -> whether the game this element is in lies sideways */
export function liesSideways(element) {
    const frame = element.closest('.game-window');
    return Boolean(frame) && isSideways(frame.clientWidth, frame.clientHeight);
}

/**
 * Keeps this frame as large as its window allows. Does nothing in a browser that cannot tell how much an element
 * has grown: there the games' measuring would be off. -> stop()
 */
export function growWithWindow(frame) {
    if (!('currentCSSZoom' in frame)) return () => {};
    const fit = () => {
        const by = growFor(window.innerWidth, window.innerHeight);
        frame.style.zoom = by === 1 ? '' : by;
    };
    fit();
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
}
