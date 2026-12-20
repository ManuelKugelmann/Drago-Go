// The picture of the garden as one SVG: the wild backdrop, weeds where nothing is restored yet,
// and every finished step in the look the child chose.
import { SCENE, STEPS } from '../data/garden.js';
import { lookOf, openSteps } from './rules.js';
import * as nestShapes from './shapes/nest.js';
import * as pondShapes from './shapes/pond.js';
import * as meadowShapes from './shapes/meadow.js';
import * as treeShapes from './shapes/tree.js';
import * as berryShapes from './shapes/berries.js';
import { circle, each, ellipse, line, path, rect } from './shapes/svg.js';

export const SHAPES = { ...nestShapes, ...pondShapes, ...meadowShapes, ...treeShapes, ...berryShapes };

/** Shapes that lie on the ground: they are drawn before everything that stands. */
const FLAT = new Set(['pond', 'lilies', 'path', 'stones', 'blanket', 'beds']);

const place = (step, inner) => `<g transform="translate(${step.at[0]} ${step.at[1]}) scale(${step.size})">${inner}</g>`;

// A tangle of weeds where an area is still wild; `open` marks the places that can be restored now with a little star.
function weeds(step, open, cleared) {
    const tangle = cleared ? '' : ellipse(0, 4, 50, 12, 'rgb(20 50 30 / 0.25)')
        + each(9, (i, t) => line(`M${-40 + t * 80} 4q${(i % 2 ? 1 : -1) * 14} ${-22 - (i % 3) * 12} ${(i % 2 ? -1 : 1) * 8} ${-40 - (i % 4) * 9}`, i % 2 ? '#5f8f52' : '#7aa35f', 5))
        + each(5, (i, t) => circle(-30 + t * 60, -22 - (i % 2) * 14, 7, '#8fb46a'));
    const star = open ? circle(0, -74, 20, '#fff3b0', ' opacity="0.55"') + path('M0 -92l5 12l13 1l-10 8l3 13l-11 -7l-11 7l3 -13l-10 -8l13 -1z', '#ffd75a', ' stroke="#c98a1e" stroke-width="2" stroke-linejoin="round"') : '';
    return place({ ...step, size: 1 }, tangle + star);
}

function backdrop() {
    const { width, height, horizon } = SCENE;
    return `<defs><linearGradient id="garden-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fd8f5"/><stop offset="1" stop-color="#e9f7e4"/></linearGradient>`
        + `<linearGradient id="garden-grass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a9d77a"/><stop offset="1" stop-color="#6fb35a"/></linearGradient></defs>`
        + rect(0, 0, width, horizon + 20, 'url(#garden-sky)')
        + each(4, (i) => ellipse(180 + i * 470, 70 + (i % 2) * 36, 90, 22, '#ffffff', ' opacity="0.75"') + ellipse(240 + i * 470, 84 + (i % 2) * 36, 70, 18, '#ffffff', ' opacity="0.75"'))
        + each(7, (i) => ellipse(120 + i * 270, horizon + 6, 190, 70 + (i % 3) * 22, i % 2 ? '#8fc487' : '#7db87c'))
        + each(19, (i) => circle(40 + i * 96, horizon - 22 - (i % 3) * 16, 46 + (i % 4) * 8, i % 2 ? '#5f9f5a' : '#4f8f52') + rect(34 + i * 96, horizon - 4, 12, 30, '#7a5a3a'))
        + rect(0, horizon + 4, width, 26, '#c9bfae') + each(37, (i) => rect(i * 50 - (i % 2) * 12, horizon + 4 + (i % 2) * 13, 46, 11, i % 3 ? '#b9ae9c' : '#d6cdbd', 3))
        + rect(0, horizon + 28, width, height - horizon - 28, 'url(#garden-grass)')
        + each(60, (i) => line(`M${(i * 173) % width} ${horizon + 60 + ((i * 97) % (height - horizon - 80))}l-4 -12m4 12l5 -11`, '#5fa351', 2.5, ' opacity="0.6"'));
}

/** The whole scene for a garden ({ done }). painted: address of a painted backdrop; the drawn one stays underneath in case it does not load. */
export function sceneSvg(garden, painted) {
    const open = new Set(openSteps(garden).map((step) => step.id));
    const byDepth = (a, b) => a.at[1] - b.at[1];
    const finished = STEPS.filter((step) => garden.done[step.id]);
    const started = new Set(finished.map((step) => step.area)); // an area is cleared of weeds with its first step
    const wild = STEPS.filter((step) => !garden.done[step.id] && step.at[1] > SCENE.horizon + 60 && !(FLAT.has(step.shape) && step.shape !== 'pond' && step.shape !== 'beds'));
    const drawn = (step) => place(step, SHAPES[step.shape](...lookOf(garden, step.id).colors));
    const standing = [...finished.filter((step) => !FLAT.has(step.shape)).map((step) => ({ at: step.at, svg: drawn(step) })), ...wild.map((step) => ({ at: step.at, svg: weeds(step, open.has(step.id), started.has(step.area)) }))];
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SCENE.width} ${SCENE.height}" preserveAspectRatio="xMidYMid slice">`
        + backdrop() + (painted ? `<image href="${painted}" width="${SCENE.width}" height="${SCENE.height}" preserveAspectRatio="xMidYMid slice"/>` : '') + finished.filter((step) => FLAT.has(step.shape)).map(drawn).join('') + standing.sort(byDepth).map((item) => item.svg).join('') + '</svg>';
}
