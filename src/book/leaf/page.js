// The sheet of parchment every page of the book is written on, in its binding, and how the lamp lights it.
import { blend } from '../../map/three/sunlit.js';
import { drawParchment } from './draw.js';
import { DRAWN_ONCE } from './gilding.js';

const SKIN = 1, LAMP = { day: [1, 0], dusk: [0.88, 0.12], night: [0.66, 0.16] }; // SKIN: pixels for each px, it is soft; LAMP: how bright it is, how yellow
let laid = null; // the sheet of this window, painted once for all pages

/** A canvas of so many px. most: pixels for each px at the most. -> its context, in px, or null where it has that size already */
export function sized(canvas, width, height, most) {
    const ratio = Math.min(window.devicePixelRatio || 1, most), size = [Math.round(width * ratio), Math.round(height * ratio)];
    if (canvas.width === size[0] && canvas.height === size[1]) return null;
    [canvas.width, canvas.height] = size;
    const ctx = canvas.getContext('2d', DRAWN_ONCE);
    ctx.scale(ratio, ratio);
    return ctx;
}

/** Lays the parchment on a canvas of a page. */
export function layParchment(canvas, width, height) {
    const ctx = sized(canvas, width, height, SKIN);
    if (!ctx) return;
    if (laid?.width !== canvas.width || laid.height !== canvas.height) {
        laid = document.createElement('canvas');
        drawParchment(sized(laid, width, height, SKIN), width, height);
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(laid, 0, 0);
}

/** Lights everything in a node that takes `--leaf-light`. dark: of darkNow() */
export function lampLight(node, dark) {
    const [bright, yellow] = blend(dark, (name) => LAMP[name]);
    node.style.setProperty('--leaf-light', dark ? `brightness(${bright.toFixed(3)}) sepia(${yellow.toFixed(3)})` : 'none');
}
