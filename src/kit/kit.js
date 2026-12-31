// The painted interface kit: small marks (star, berry, tick ...) from public/art/kit/.
// Use:  startKit()                      once when the app starts
//       kitMark('star', '⭐')            -> HTML for a mark; shows the drawn or written mark until the kit is there
import { artPath } from '../art.js';
import { kitCss } from './layout.js';

let started = false;

/** Fetches the kit and switches the painted pieces on. Without it nothing changes. */
export async function startKit() {
    if (started) return;
    started = true;
    try {
        const answer = await fetch(`${import.meta.env.BASE_URL}art/kit/kit.json`);
        if (!answer.ok) return;
        const kit = await answer.json(), css = kitCss(kit, artPath);
        if (!css) return;
        await Object.assign(new Image(), { src: artPath(kit.sheet.file) }).decode(); // where the marks do not arrive the written ones stay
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
