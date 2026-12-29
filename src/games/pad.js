// A number pad for games where the child types a number. Calls onKey('0'…'9' | 'back' | 'ok'), and '−' where numbers below 0 are typed.
import { kitMark } from '../kit/kit.js';

/**
 * The sign on the key that takes a digit away, drawn here: as a character it is in none of the usual fonts, so the browser went looking for one
 * (19 ms on a fast computer, the first time a pad came up), and some phones have none at all.
 */
export const BACK_SIGN = '<svg viewBox="0 0 26 20" width="1.3em" height="1em" style="vertical-align:-0.12em" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 2h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H9l-7-8z"/><path d="m12.5 6.5 7 7m0-7-7 7"/></svg>';

/** minus: with a key that turns the sign round, before the one that takes a digit away (the pad is `.signed` then: its last row has a key more). */
export function createPad(onKey, { minus = false } = {}) {
    const pad = document.createElement('div');
    pad.className = 'game-pad';
    pad.classList.toggle('signed', minus);
    pad.innerHTML = `
        ${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((digit) => `<button type="button" data-key="${digit}">${digit}</button>`).join('')}
        ${minus ? '<button type="button" data-key="−" aria-label="Minus">−</button>' : ''}
        <button type="button" data-key="back" aria-label="Löschen">${BACK_SIGN}</button>
        <button type="button" data-key="0">0</button>
        <button type="button" data-key="ok" aria-label="Fertig">${kitMark('tick', '✓')}</button>`;
    pad.addEventListener('click', (event) => {
        const key = event.target.closest('[data-key]')?.dataset.key;
        if (key) onKey(key);
    });
    return pad;
}
