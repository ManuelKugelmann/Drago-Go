// The name of a place over its picture, and the way out of it: an arrow in the upper left corner, the same everywhere.
import { LIGHTS } from './data/light.js';
import { brushArrow } from './kit/brush-arrow.js';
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

/** Turns the button into the way out: an arrow, its word is for those who listen. */
export function asSignpost(button) {
    button.setAttribute('aria-label', button.textContent);
    button.classList.add('way-sign', 'painted');
    button.innerHTML = brushArrow();
}
