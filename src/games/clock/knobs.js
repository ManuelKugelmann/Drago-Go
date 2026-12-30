// Under the clock of the "Uhrenturm": two small gears, each with one hand on it, and an arrow at both sides that turns it. They go round with the hands of the clock, and those with them.
import { artPath } from '../../art.js';
import { HOUR, MINUTE } from './face.js';
import { shortTurn } from './rules.js';

const KNOBS = [ // long: the hand on its gear, as a share of the one on the clock
    { hand: 'hour', drawn: HOUR, long: 1.05, by: 60, names: ['Eine Stunde zurück', 'Eine Stunde vor'] },
    { hand: 'minute', drawn: MINUTE, long: 0.82, by: 1, names: ['Minuten zurück', 'Minuten vor'] },
];

/** An arrow with a brush round the gear, clockwise: thin where it begins. Points: [px from the middle of the gear, degrees from twelve]. */
const at = (far, angle) => `${(far * Math.sin((angle * Math.PI) / 180)).toFixed(1)} ${(-far * Math.cos((angle * Math.PI) / 180)).toFixed(1)}`;
const FORWARD = `M${at(41, 38)}Q${at(43, 34)} ${at(45, 38)}A50 50 0 0 1 ${at(50, 88)}L${at(60, 86)}Q${at(63, 88)} ${at(61, 92)}Q${at(55, 112)} ${at(46, 127)}Q${at(43, 130)} ${at(41, 126)}Q${at(37, 112)} ${at(33, 96)}Q${at(33, 91)} ${at(37, 91)}L${at(41, 90)}A41 41 0 0 0 ${at(41, 38)}Z`;
const arrow = (way) => `<svg viewBox="26 -36 38 66" aria-hidden="true"${way < 0 ? ' class="back"' : ''}><path d="${FORWARD}"/></svg>`;

/** -> { nodes: for the board, show(angles, slowly): of handAngles() in rules.js }. The buttons carry `data-move`: 60 or -60 minutes, or one step of the clock forward or back. */
export function createKnobs() {
    const nodes = KNOBS.map(({ drawn, long, by, names }) => {
        const node = document.createElement('div');
        node.className = 'clock-knob';
        node.innerHTML = `
            <button type="button" data-move="${-by}" aria-label="${names[0]}">${arrow(-1)}</button>
            <button type="button" data-move="${by}" aria-label="${names[1]}">${arrow(1)}</button>
            <svg class="clock-cog" viewBox="-110 -110 220 220" aria-hidden="true"><g>
                <circle r="82" fill="#f3e9cc" stroke="#a08738" stroke-width="24"/><image href="${artPath('things/tower-cog')}" x="-110" y="-110" width="220" height="220"/>
                <g transform="translate(0 4) scale(1.7 ${long})">${drawn}</g><circle r="9" fill="#a08738" stroke="#3a2a18" stroke-width="3"/></g></svg>`;
        return node;
    });
    const turning = nodes.map((node) => node.querySelector('.clock-cog > g')), stand = KNOBS.map(() => 0);
    return {
        nodes,
        show(angles, slowly = false) {
            KNOBS.forEach(({ hand }, i) => {
                stand[i] = shortTurn(stand[i], angles[hand]);
                turning[i].style.transform = `rotate(${stand[i]}deg)`;
                nodes[i].classList.toggle('slowly', slowly);
            });
        },
    };
}
