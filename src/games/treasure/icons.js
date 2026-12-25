// "Schatzkarte": the little pictures on the map, painted ones with a code-drawn one each in case the painting does not load.
// Each is SVG markup around (0|0), about 30 px in size; the flag stands with its foot on (0|0).
import { artPath } from '../../art.js';

/** art: the painting in public/art/; box: where it lies, [x, y, width, height]; glow: gold behind it. */
const PAINTED = {
    tree: { art: 'sprites/tree-apple', box: [-17, -23, 34, 34] },
    rock: { art: 'sprites/rock', box: [-15, -18, 30, 30] },
    hut: { art: 'garden/things/house-red', box: [-16.5, -19, 33, 29.6] },
    well: { art: 'sprites/well', box: [-16, -21, 32, 32] },
    signpost: { art: 'sprites/signpost', box: [-16, -21, 32, 32] },
    flag: { art: 'garden/things/flag-berry', box: [-2, -31, 16.8, 32] },
    coin: { art: 'adventure/chest-open', box: [-16, -20, 32, 32], glow: true },
};

const DRAWN = {
    tree: '<path d="M0 11V0" stroke="#8a5a2b" stroke-width="5" stroke-linecap="round"/><circle cy="-7" r="12" fill="#6fb058" stroke="#3a2418" stroke-width="1.5"/><g fill="#d8413a"><circle cx="-5" cy="-9" r="2"/><circle cx="4" cy="-12" r="2"/><circle cx="4" cy="-3" r="2"/></g>',
    rock: '<path d="M-12 9L-9-4L-2-10L7-7L12 2L11 9Z" fill="#8d8f98" stroke="#55575f" stroke-width="1.5" stroke-linejoin="round"/><path d="M-4-3L2-6" stroke="#c9cbd2" stroke-width="2" stroke-linecap="round"/>',
    hut: '<rect x="-9" y="-2" width="18" height="12" fill="#c98f52" stroke="#6b4423" stroke-width="1.5"/><path d="M-13-1L0-13L13-1Z" fill="#b2452f" stroke="#6b2a1c" stroke-width="1.5" stroke-linejoin="round"/><rect x="-3" y="3" width="6" height="7" fill="#6b4423"/>',
    well: '<path d="M-9-2V-12H9V-2" fill="none" stroke="#6b4423" stroke-width="2"/><ellipse cy="4" rx="12" ry="7.5" fill="#9a9ca6" stroke="#55575f" stroke-width="1.5"/><ellipse cy="3" rx="7.5" ry="4.2" fill="#3d7fc4"/>',
    signpost: '<path d="M0 11V-14" stroke="#6b4423" stroke-width="4" stroke-linecap="round"/><path d="M-11-13H7L13-8L7-3H-11Z" fill="#c98f52" stroke="#6b4423" stroke-width="1.5" stroke-linejoin="round"/>',
    flag: '<circle r="3.5" fill="#5a4226"/><path d="M0 0V-24" stroke="#5a4226" stroke-width="2.5" stroke-linecap="round"/><path d="M1-24L15-19L1-13Z" fill="#e2493b" stroke="#8f2219" stroke-linejoin="round"/>',
    coin: '<circle r="10" fill="#f6c443" stroke="#9a6b12" stroke-width="2"/><circle r="5.5" fill="none" stroke="#fff3c4" stroke-width="1.5"/>',
    hole: '<ellipse cy="1" rx="13" ry="8.5" fill="#f7e6bb" stroke="#a5793f" stroke-width="1.2"/><ellipse rx="9.5" ry="5.6" fill="#8a5f34"/><ellipse cy="1.4" rx="7.5" ry="3.8" fill="#5b3a1c"/>',
    // a treasure the map shows, for the child to read its point: thin, so the numbers on the axes beside it stay readable
    cross: '<circle r="14" fill="none" stroke="rgb(255 210 63 / 0.75)" stroke-width="2.5"/><g fill="none" stroke-linecap="round"><path d="M-6-6L6 6M6-6L-6 6" stroke="#3a2418" stroke-width="8"/><path d="M-6-6L6 6M6-6L-6 6" stroke="#ffd23f" stroke-width="4"/></g>',
    // the cross of a treasure map, with a light rim: to be seen on sand, lines and pictures
    pick: '<circle r="16" fill="rgb(255 252 240 / 0.55)"/><g fill="none" stroke-linecap="round"><path d="M-8-8Q0-2 8.5 8M8-8.5Q1-1-8.5 8" stroke="#fffaf0" stroke-width="9"/><path d="M-8-8Q0-2 8.5 8M8-8.5Q1-1-8.5 8" stroke="#cf3527" stroke-width="5"/></g>',
};

/** The markup of a picture. */
export function icon(id) {
    const painted = PAINTED[id];
    if (!painted) return DRAWN[id];
    const [x, y, width, height] = painted.box, glow = painted.glow ? '<circle cy="-3" r="17" fill="rgb(255 205 60 / 0.55)"/>' : '';
    return `${glow}<image data-painted="${id}" href="${artPath(painted.art)}" x="${x}" y="${y}" width="${width}" height="${height}"/>`;
}

/** Listens inside `root`: a painting that does not load gives way to the drawn picture, one of the ground to its colour. */
export function drawWhatFails(root) {
    root.addEventListener('error', ({ target }) => {
        if (target.localName !== 'image') return;
        if (target.dataset.painted) target.outerHTML = DRAWN[target.dataset.painted];
        else target.remove();
    }, true); // "error" does not rise by itself
}

/** One of the pictures as a small image for a line of writing. */
export const iconImage = (id) => `<svg class="treasure-icon" viewBox="${id === 'flag' ? '-9 -32 34 34' : '-17 -22 34 34'}" aria-hidden="true">${icon(id)}</svg>`;
