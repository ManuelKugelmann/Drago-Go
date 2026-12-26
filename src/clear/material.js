// Pictures of single things: painted; where the painting is missing a material (care/materials.js) is drawn by code, and anything else leaves its words alone.
import { artPath } from '../art.js';
import { element } from '../base/dom.js';

const INK = 'stroke="#4b3423" stroke-linejoin="round" stroke-linecap="round"';
const DRAWN = {
    stone: `<path d="M4 20 6 12l7-5 9 2 6 8-2 7-9 3-9-2z" fill="#9a968d" ${INK}/><path d="m13 7 3 8 10 3M16 15l-7 9" fill="none" ${INK} opacity=".5"/>`,
    wood: `<path d="M9 9h16a4 6 0 0 1 0 14H9z" fill="#94683f" ${INK}/><ellipse cx="9" cy="16" rx="4.5" ry="7" fill="#d9b27c" ${INK}/><ellipse cx="9" cy="16" rx="1.8" ry="3" fill="none" ${INK} opacity=".6"/>`,
    crystal: `<path d="m16 3 7 9-3 16h-8L9 12z" fill="#a9c4e8" ${INK}/><path d="M16 3v25M9 12h14" fill="none" ${INK} opacity=".45"/>`,
    fibre: `<path d="M11 4c2 8 2 16-3 24M16 3v26M21 4c-2 8-2 16 3 24M13 4c1 8 0 16-1 25M19 4c-1 8 0 16 1 25" fill="none" stroke="#b99a4b" stroke-width="2.4" stroke-linecap="round"/><path d="M10 16h12" ${INK}/>`,
};

/** art: public/art/<art>.webp -> an <img> without words: what it means is said by the thing it belongs to. */
export function thingPicture(art, className = '') {
    const picture = Object.assign(element('img', className), { alt: '' }), kind = art.match(/^things\/material-(\w+)$/)?.[1];
    picture.addEventListener('error', () => { if (!kind) picture.remove(); else picture.src = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" stroke-width="1.6">${DRAWN[kind]}</svg>`)}`; }, { once: true });
    picture.src = artPath(art);
    return picture;
}
export const materialPicture = (kind, className) => thingPicture(`things/material-${kind}`, className);
