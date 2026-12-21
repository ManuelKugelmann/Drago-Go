// A number pad for games where the child types a number. Calls onKey('0'…'9' | 'back' | 'ok').
import { kitMark } from '../kit/kit.js';
export function createPad(onKey) {
    const pad = document.createElement('div');
    pad.className = 'game-pad';
    pad.innerHTML = `
        ${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((digit) => `<button type="button" data-key="${digit}">${digit}</button>`).join('')}
        <button type="button" data-key="back" aria-label="Löschen">⌫</button>
        <button type="button" data-key="0">0</button>
        <button type="button" data-key="ok" aria-label="Fertig">${kitMark('tick', '✓')}</button>`;
    pad.addEventListener('click', (event) => {
        const key = event.target.closest('[data-key]')?.dataset.key;
        if (key) onKey(key);
    });
    return pad;
}
