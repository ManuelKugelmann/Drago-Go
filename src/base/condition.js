// How the dragon is doing, for the eye: what it needs as small bars, each beside one mark. Its days with the child it tells in words.
import { conditionOf } from '../care/condition.js';
import { NEEDS, SOON } from '../data/condition.js';
import { natureOf } from '../dragons/canvas.js';
import { OUTLINES } from '../kit/outlines.js';
import { element } from './dom.js';

/** kind: what sort of dragon, in words. -> { about: the line under its name, node: the bars, show(resident, now) -> its days with the child, in words } */
export function conditionRow(kind) {
    const about = element('p', 'condition-about'), age = element('span', 'condition-age'), node = element('div', 'condition');
    const rows = NEEDS.map(({ id, mark, word }) => {
        const row = element('span', 'condition-need'), bar = element('span', 'base-bar'), fill = element('span');
        row.setAttribute('role', 'img');
        row.innerHTML = OUTLINES[mark];
        bar.append(fill);
        row.append(bar);
        node.append(row);
        return { id, word, row, fill };
    });
    return {
        about,
        node,
        show(resident, now) {
            const state = conditionOf(resident, natureOf(resident.friend), now, new Date(now).getTimezoneOffset());
            age.textContent = `${state.age} · `;
            about.replaceChildren(`${kind} · `, age, state.nature);
            for (const { id, word, row, fill } of rows) {
                const have = Math.round(state.needs[id]);
                row.setAttribute('aria-label', `${word}: ${have} von 100`);
                row.classList.toggle('condition-soon', have < SOON);
                fill.style.width = `${have}%`;
            }
            return state.days;
        },
    };
}
