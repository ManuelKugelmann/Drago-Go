// The dial of the "Uhrenturm": its two hands, and a pale second pair that keeps what the child had set.
import { artPath } from '../../art.js';
import { handAngles, inDialDigits, shortTurn } from './rules.js';

export const HOUR = `<path class="clock-hour" d="M-3 15 Q0 18 3 15 L3.6 -22 Q9.5 -28 7.5 -36 Q4.5 -44 0 -55 Q-4.5 -44 -7.5 -36 Q-9.5 -28 -3.6 -22 Z" fill="#3d302a" stroke="#231711" stroke-width="1.2" stroke-linejoin="round"/>`;
export const MINUTE = `<path class="clock-minute" d="M-2.2 14 Q-6.5 21 0 23 Q6.5 21 2.2 14 L3 -46 Q6.5 -51 2.6 -57 L1 -85 Q0 -88 -1 -85 L-2.6 -57 Q-6.5 -51 -3 -46 Z" fill="#a63f2b" stroke="#5a1f16" stroke-width="1.2" stroke-linejoin="round"/>`; // wrought: thin where they pass over the numbers
const HANDS = HOUR + MINUTE;
const FACE = `<svg class="clock-face" viewBox="-110 -110 220 220" role="img">
    <circle r="102" fill="#8f7830"/><circle r="91" fill="#f3e9cc"/>
    <image href="${artPath('things/tower-dial')}" x="-110" y="-110" width="220" height="220"/>
    ${Array.from({ length: 60 }, (_, i) => `<line y1="-88.5" y2="${i % 5 ? -84.5 : -80}" stroke="#3a2418" stroke-width="${i % 5 ? 1 : 3}" transform="rotate(${i * 6})"/>`).join('')}
    ${Array.from({ length: 12 }, (_, i) => { const a = ((i + 1) * 30 * Math.PI) / 180; return `<text x="${(Math.sin(a) * 68).toFixed(1)}" y="${(-Math.cos(a) * 68 + 7).toFixed(1)}" text-anchor="middle" font-size="20" font-weight="700" fill="#3a2418">${i + 1}</text>`; }).join('')}
    <g class="clock-ghost">${HANDS}</g>
    <g class="clock-hands">${HANDS}</g>
    <circle r="6" fill="#a08738" stroke="#3a2a18" stroke-width="1.2"/></svg>`;

export function createFace() {
    const holder = document.createElement('div');
    holder.innerHTML = FACE;
    const element = holder.firstElementChild;
    const handsOf = (group) => ({ hour: element.querySelector(`${group} .clock-hour`), minute: element.querySelector(`${group} .clock-minute`) });
    const hands = handsOf('.clock-hands'), ghost = handsOf('.clock-ghost');
    let angles = handAngles(0);

    function put(pair, { hour, minute }) {
        pair.hour.style.transform = `rotate(${hour}deg)`;
        pair.minute.style.transform = `rotate(${minute}deg)`;
    }
    function point(dial, to) {
        angles = to;
        put(hands, to);
        element.setAttribute('aria-label', `Die Uhr zeigt ${inDialDigits(dial)}`);
    }

    return {
        element,
        /** The hands stand at `dial` at once; the pale pair is gone. */
        show(dial) {
            element.classList.remove('turning', 'ghosted');
            point(dial, handAngles(dial));
        },
        /** The hands turn slowly from where they stand to `dial`; a pale pair stays behind. */
        turnTo(dial) {
            put(ghost, angles);
            element.classList.add('turning', 'ghosted');
            const to = handAngles(dial);
            point(dial, { hour: shortTurn(angles.hour, to.hour), minute: shortTurn(angles.minute, to.minute) });
        },
    };
}
