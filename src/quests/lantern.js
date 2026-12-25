// A paper lantern on a string: once dark and once with a light in it, one over the other (quests.css fades the lit one in). Painted
// (scripts/draw-lanterns.py), and drawn here until the two pictures have arrived.
import { artPath } from '../art.js';

/** paper: its colour in the light; dark: without. Three, so the goals are told apart from afar. */
const PAPERS = [{ paper: '#ff8a5c', deep: '#e2553d', dark: '#7d4a52', shade: '#5b3547' }, { paper: '#ffc94f', deep: '#ef9a2c', dark: '#83683f', shade: '#5f4a3a' }, { paper: '#7fd0a6', deep: '#3f9f88', dark: '#476a68', shade: '#34505a' }];

const BODY = 'M31 24 C9 33 4 47 4 60 C4 74 10 88 31 97 L69 97 C90 88 96 74 96 60 C96 47 91 33 69 24 Z';
const RIBS = ['M15 36 Q50 45 85 36', 'M6 51 Q50 61 94 51', 'M5 67 Q50 77 95 67', 'M12 82 Q50 91 88 82'].map((way) => `<path d="${way}"/>`).join('');
const INK = '#3a2418';

/** Hangs a lantern into a node. which: 0, 1, 2 … its colour. */
export function hangLantern(node, which) {
    node.insertAdjacentHTML('beforeend', lanternSvg(which));
    const svg = node.lastElementChild, arrived = (image) => new Promise((done, failed) => { image.addEventListener('load', done); image.addEventListener('error', failed); });
    Promise.all([...svg.querySelectorAll('image')].map(arrived)).then(() => svg.classList.add('lantern-painted'), () => {});
}

function lanternSvg(which) {
    const { paper, deep, dark, shade } = PAPERS[which % PAPERS.length], id = `lantern-${which % PAPERS.length}`;
    const body = (kind, first, middle, last, rib) => `<g class="lantern-${kind}">
        <radialGradient id="${id}-${kind}" cx=".5" cy=".56" r=".62"><stop offset="0" stop-color="${first}"/><stop offset=".5" stop-color="${middle}"/><stop offset="1" stop-color="${last}"/></radialGradient>
        <path d="${BODY}" fill="url(#${id}-${kind})"/>
        <path d="M31 24 C9 33 4 47 4 60 C4 74 10 88 31 97 C20 84 17 72 17 60 C17 47 21 34 31 24 Z" fill="${last}" opacity=".45"/>
        <path d="M66 29 C77 34 83 42 86 52" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity="${kind === 'lit' ? 0.55 : 0.12}"/>
        <g fill="none" stroke="${rib}" stroke-width="1.6" stroke-linecap="round" opacity=".6">${RIBS}</g></g>`;
    const picture = (kind, name) => `<image class="lantern-${kind}" href="${artPath(`things/paper-${which % PAPERS.length}${name}`)}" width="100" height="124"/>`;
    return `<svg viewBox="0 0 100 124" aria-hidden="true"><g class="lantern-drawn">
        <path d="M50 0V15" stroke="${INK}" stroke-width="3"/>
        ${body('dark', dark, dark, shade, shade)}${body('lit', '#fffbe0', paper, deep, deep)}
        <path d="${BODY}" fill="none" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
        <path d="M34 14 H66 L70 25 H30 Z M31 96 H69 L66 105 H34 Z" fill="#9a6236" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
        <path d="M37 17.500 H61" stroke="#d29a5e" stroke-width="2.500" stroke-linecap="round"/>
        <path d="M44 106 V119 M50 106 V123 M56 106 V119" stroke="${deep}" stroke-width="3.500" stroke-linecap="round"/></g>
        <g class="lantern-pictures">${picture('dark', '')}${picture('lit', '-lit')}</g></svg>`;
}
