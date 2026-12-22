// The sheet of plants for the 3D map: every plant in a cell of one picture, so all of them are drawn in one go.
import { CanvasTexture, LinearFilter, LinearMipmapLinearFilter } from 'three';
import { artPath } from '../../../art.js';
import { canvasOf, decorImage, treeImage } from '../../drawn.js';
import { CELLS, FILES, SHEET_SIDE } from '../../three/sheet-cells.js';
import { clumpOf } from './clumps.js';

const CELL_PX = 256;
/** What is drawn by code where the painted picture is missing. */
const DRAWN = { oak: () => treeImage(0), linden: () => treeImage(1), fir: () => treeImage(2), blossom: () => treeImage(3), spruce: () => treeImage(2), poplar: () => treeImage(1), apple: () => treeImage(0), grass: () => decorImage(0), flowers: () => decorImage(1), bush: () => decorImage(3), berries: () => decorImage(3), eaten: () => decorImage(3), signpost: () => decorImage(0), leaves: () => decorImage(3), fruit: () => decorImage(3) };
/** What a cell shows is made from its picture. */
const MADE = { leaves: (bush) => clumpOf(bush, CELL_PX), fruit: (bush) => clumpOf(bush, CELL_PX, { fruit: true }) };

/** onChange(): another plant is there. */
export function plantSheet(onChange) {
    const [canvas, ctx] = canvasOf(CELL_PX * SHEET_SIDE, CELL_PX * SHEET_SIDE);
    const texture = new CanvasTexture(canvas);
    texture.premultiplyAlpha = true;
    texture.minFilter = LinearMipmapLinearFilter;
    texture.magFilter = LinearFilter;
    for (const [name, cell] of Object.entries(CELLS)) {
        const x = (cell % SHEET_SIDE) * CELL_PX, y = Math.floor(cell / SHEET_SIDE) * CELL_PX;
        // a little air around every picture, or its neighbour shows at the rim from afar
        const place = (source) => {
            const picture = MADE[name]?.(source) ?? source, w = picture.width, h = picture.height;
            const scale = (CELL_PX - 12) / Math.max(w, h);
            ctx.clearRect(x, y, CELL_PX, CELL_PX);
            ctx.drawImage(picture, x + (CELL_PX - w * scale) / 2, y + CELL_PX - 4 - h * scale, w * scale, h * scale);
            texture.needsUpdate = true;
        };
        const painted = new Image();
        painted.onload = () => { place(painted); onChange(); };
        painted.onerror = () => {
            const image = DRAWN[name](), [drawn, pen] = canvasOf(image.width, image.height);
            pen.putImageData(image, 0, 0);
            place(drawn);
            onChange();
        };
        painted.src = artPath(`sprites/${FILES[name]}`);
    }
    return texture;
}
