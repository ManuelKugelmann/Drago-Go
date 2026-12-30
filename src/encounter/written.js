// The board on which an answer is written (tasks/entry.js): every number has its place, and between them stands what belongs there ("Rest", "h", the line of a fraction).
import { BACK_SIGN } from '../games/pad.js';
import { kitMark } from '../kit/kit.js';
import { shownNumber } from '../tasks/entry.js';

/** The board between the two signs a task may take, and the pebbles with the digits; `data-key` as in tasks/entry.js. */
export const writing = () => `
    <div class="encounter-write">
        <button type="button" data-key="−" aria-label="Minus">−</button>
        <div class="encounter-entry" role="group" aria-label="Deine Antwort"></div>
        <button type="button" data-key="," aria-label="Komma">,</button>
    </div>
    <div class="encounter-pad">
        ${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `<button type="button" data-key="${n}">${n}</button>`).join('')}
        <button type="button" data-key="back" class="secondary" aria-label="Löschen">${BACK_SIGN}</button>
        <button type="button" data-key="0">0</button>
        <button type="button" data-key="ok" aria-label="Fertig">${kitMark('tick', '✓')}</button>
    </div>`;

/** Only the signs this answer can take are there. */
export const showSigns = (node, entry) => { for (const sign of ['−', ',']) node.querySelector(`[data-key='${sign}']`).hidden = !entry?.signs.includes(sign); };

/** A number that is written from the right has a line for every place; the one that is written next is lit. */
const placesOf = (text, places, right) => Array.from({ length: Math.max(places, text.length) }, (_, n) => {
    const place = document.createElement('span'), at = n - Math.max(places, text.length) + text.length;
    place.className = `encounter-place${!right && at === -1 ? ' next' : ''}`;
    place.textContent = text[at] ?? '\u00a0';
    return place;
});

/** board: a `.encounter-entry`; entry, written: see tasks/entry.js; right: it is the right answer that is shown; onPick(at): another number of it was tapped */
export function drawWritten(board, entry, { texts, at }, { right = false, onPick } = {}) {
    board.replaceChildren(...texts.flatMap((text, n) => {
        const field = document.createElement(texts.length > 1 ? 'button' : 'output');
        field.className = 'encounter-number';
        if (entry.places) field.replaceChildren(...placesOf(text, entry.places, right));
        else field.textContent = shownNumber(text, entry) || '\u00a0';
        if (texts.length > 1) {
            field.type = 'button';
            field.classList.toggle('on', n === at && !right);
            field.setAttribute('aria-label', `${n + 1}. Zahl: ${text || 'leer'}`);
            field.addEventListener('click', () => onPick(n));
        }
        return [entry.between[n], field];
    }), entry.between[texts.length]);
    board.classList.toggle('right', right);
}
