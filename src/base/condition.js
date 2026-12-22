// How the dragon is doing, as pictures: berries for how full it is, slates for what it has learned lately, under its
// age and nature in words.
import './condition.css';
import { MARKS, conditionOf } from '../care/condition.js';
import { marksText } from '../data/condition.js';
import { natureOf } from '../dragons/canvas.js';
import { element } from './dom.js';
import { thingSvg, wishSvg } from './things.js';

const PICTURES = { berries: () => thingSvg('berry'), slates: () => wishSvg({ kind: 'task' }) };

/** -> { about: the line under its name, node: the marks, show(resident, now) -> its days with the child, in words } */
export function conditionRow() {
    const about = element('p', 'condition-about'), node = element('div', 'condition');
    const rows = Object.entries(PICTURES).map(([what, picture]) => {
        const row = element('span', 'condition-marks');
        row.setAttribute('role', 'img');
        row.append(...Array.from({ length: MARKS }, () => {
            const mark = element('span', 'condition-mark');
            mark.innerHTML = picture();
            return mark;
        }));
        node.append(row);
        return { what, row };
    });
    return {
        about,
        node,
        show(resident, now) {
            const state = conditionOf(resident, natureOf(resident.friend), now);
            about.textContent = `${state.age} · ${state.nature}`;
            for (const { what, row } of rows) {
                row.setAttribute('aria-label', marksText[what](state[what], MARKS));
                [...row.children].forEach((mark, i) => mark.classList.toggle('condition-empty', i >= state[what]));
            }
            return state.days;
        },
    };
}
