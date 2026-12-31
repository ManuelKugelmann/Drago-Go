// Things in the book – what lies on a page, leads to another land, hangs in the vines – come from the press as well, each in the size it is shown.
import { artPath } from '../../art.js';
import { letGo, sizeOf, unpacked } from '../../unpacked.js';
import { element } from '../element.js';
import { pressReady, printOn, shadeOn } from './press.js';

export const SHARP = 2; // pixels for each px at the most
/** Pixels for each px in the book. */
export const sharp = () => Math.min(window.devicePixelRatio || 1, SHARP);

/** How fine the pen is for a dragon so many px tall: a small one keeps its face. */
export const penFor = (tall) => Math.max(0.66, Math.min(1, tall / 200));

/** A print of a picture as large as fits into so many px. fine: how broad its strokes are beside the usual ones; engraved: as for printOn(); shade: only its shape. -> canvas, its size in px as its style */
export function pressed(picture, width, height, { fine = 1, engraved = 1, shade = false } = {}) {
    const [wide, high] = sizeOf(picture), by = Math.min(width / wide, height / high), ratio = sharp(), print = element('canvas', '');
    [print.width, print.height] = [wide, high].map((one) => Math.max(1, Math.round(one * by * ratio)));
    Object.assign(print.style, { width: `${wide * by}px`, height: `${high * by}px` });
    if (shade) shadeOn(print, picture, ratio * fine); else printOn(print, picture, { px: ratio * fine, engraved });
    return print;
}

/** The same out of a file, put into a node that has a size of its own, as large as fits there. part: its field, where the file is a table (unpacked.js); missing: what is written there without the file. -> resolves when it is there or cannot be */
export function hangPrint(node, name, { part = null, missing = '', ...how } = {}) {
    return Promise.all([unpacked(artPath(name), Infinity, part), pressReady()]).then(([picture]) => { if (node.clientWidth) node.replaceChildren(pressed(picture, node.clientWidth, node.clientHeight, how)); letGo(picture); }, () => { node.textContent = missing; });
}
