// The name of a place over its picture, and the way out of it: an arrow in the upper left corner, the same everywhere.
import { LIGHTS } from './data/light.js';
import { blend } from './map/three/sunlit.js';

/** The sign with the name of a place or a dragon, in the middle of `.top-signs`, and what one has there beside it: one board, not several. -> { node, name: its heading, stars: of them (hidden while empty) } */
export function titleSign(text) {
    const node = document.createElement('div'), name = document.createElement('h2'), stars = document.createElement('p');
    node.className = 'hanging-sign sign-board';
    name.className = 'sign-name';
    name.textContent = text;
    stars.className = 'sign-stars';
    node.append(name, stars);
    return { node, name, stars };
}

/** Writes a line of two parts on a row of the sign in a header, with a dot between them; one that is too long for the sign goes on in a second row between the two, and there is no dot then. */
export function signLine(row, one, other) {
    const parts = [one, other].map((part) => part.replaceAll(' ', '\u00a0')), words = document.createRange();
    const lay = () => {
        row.textContent = parts.join('\u00a0· ');
        words.selectNodeContents(row);
        if (new Set([...words.getClientRects()].map(({ top }) => Math.round(top))).size > 1) row.textContent = parts.join('\n');
    };
    lay();
    new ResizeObserver(lay).observe(row.parentElement.parentElement); // the header: as wide as the window
}

/** The signs of a screen hang in the light of the hour. time: of darkNow() or timeNow() in sunset.js */
export const lightSigns = (screen, time) => screen.style.setProperty('--light', blend(time, (name) => LIGHTS[name].signs));

// drawn with a brush: thin at the point, broad at the end
const ARROW = '<svg viewBox="0 0 52 52" aria-hidden="true"><path d="M4 26C10 22 17 15 21 9c1.4-1.6 3.2-.6 2.8 1.3l-1.7 8.6c8-1.7 17-1.7 25-.2 1.5.3 2 1.4 1.8 3l-.7 8.4c-.2 1.7-1.2 2.4-2.9 2.1-7.6-1.3-15.3-1.3-22.9.2l2.4 8.5c.6 2-1.3 3-2.8 1.5C16.7 37.2 10.5 31 4 28.3c-1.3-.5-1.3-1.7 0-2.3z" fill="#fff4dc" stroke="#26150c" stroke-width="2.6" stroke-linejoin="round"/></svg>';

/** Turns the button into the way out: an arrow, its word is for those who listen. */
export function asSignpost(button) {
    button.setAttribute('aria-label', button.textContent);
    button.classList.add('way-sign', 'painted');
    button.innerHTML = ARROW;
}
