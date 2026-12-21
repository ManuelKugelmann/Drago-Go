// The painted interface kit: small marks (star, berry, tick ...) and frames (panel, button) from public/art/kit/.
// Use:  startKit()                      once when the app starts
//       kitMark('star', '⭐')            -> HTML for a mark; shows the drawn or written mark until the kit is there
//       class="kit-panel" / "kit-button" on a box: the painted frame lies over what the box draws itself
import { artPath } from '../art.js';
import { kitCss } from './layout.js';

let started = false;

/** Fetches the kit's description and switches the painted pieces on. Without the kit nothing changes. */
export async function startKit() {
    if (started) return;
    started = true;
    try {
        const answer = await fetch(`${import.meta.env.BASE_URL}art/kit/kit.json`);
        if (!answer.ok) return;
        const css = kitCss(await answer.json(), artPath);
        if (!css) return;
        const style = document.createElement('style');
        style.textContent = css;
        document.head.append(style);
        document.documentElement.classList.add('kit-on');
    } catch (error) {
        console.warn(error);
    }
}

/** HTML for a mark. fallback: what stands there without the kit (a character, or an SVG string). */
export function kitMark(name, fallback = '') {
    return `<span class="kit-mark" data-kit="${name}" aria-hidden="true"><span>${fallback}</span></span>`;
}
