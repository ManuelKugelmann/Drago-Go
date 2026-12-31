// A screen comes into sight when its first real picture is there. Until then the one before it stays to be seen, instead of an empty
// colour with signs on it, or a drawing that turns into a painting a moment later. The looks of it: .arriving, .arrived in style.css.
import { artPath } from '../art.js';
import { fillsWindow } from '../covered.js';
import { answered, heard } from './heard.js';

const MOST_MS = 3000; // longer nobody waits: then it opens with what it has
const FADE_MS = 300; // .arrived in style.css, and a little more

/** Resolves when these pictures (names as for artPath) can be shown; one that does not come holds nothing up. */
export const pictures = (names) => Promise.allSettled(names.map((name) => Object.assign(new Image(), { src: artPath(name) }).decode()));

/** Resolves when what was asked to be drawn is on the screen. */
export const drawn = () => new Promise((go) => { requestAnimationFrame(() => requestAnimationFrame(go)); });

/** Hides the screen, which fills the window, until `ready` is through, or for so many ms at most, and lets it come softly then. Done when nothing under it shows through any more. */
export async function appear(screen, ready, most = MOST_MS) {
    let late = 0;
    heard();
    screen.classList.add('arriving');
    await Promise.race([Promise.resolve(ready).catch((error) => console.warn(error)), new Promise((go) => { late = setTimeout(go, most); })]);
    clearTimeout(late);
    screen.classList.replace('arriving', 'arrived');
    await new Promise((go) => { setTimeout(go, FADE_MS); });
    screen.classList.remove('arrived');
    fillsWindow(screen);
    answered();
}
