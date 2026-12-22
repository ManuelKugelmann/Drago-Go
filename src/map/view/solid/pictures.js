// The pictures the 3D map lays on its shapes: the brush strokes of the ground and the sheet of plants.
import { CanvasTexture, LinearFilter, LinearMipmapLinearFilter, RepeatWrapping } from 'three';
import { artPath } from '../../../art.js';
import { brushPattern, canvasOf, decorImage, treeImage } from '../../drawn.js';
import { CELLS, FILES, SHEET_SIDE } from '../../three/sheet-cells.js';

const BRUSH_PX = 256;
/** Strokes on middle grey for land, grass and water (see STROKES in ground.js): one per colour channel, the last one stays plain. */
const HANDS = [
    { angle: -0.5, spread: 2, strokes: 160, length: 14, strength: 0.4 },
    { angle: -1.4, spread: 1.6, strokes: 420, length: 9, strength: 0.55 },
    { angle: 0, spread: 0.2, strokes: 80, length: 44, strength: 0.8 }
];

/** One picture with a kind of brush stroke in each of its channels. */
export function brushTexture() {
    const [canvas, ctx] = canvasOf(BRUSH_PX, BRUSH_PX);
    const mixed = ctx.createImageData(BRUSH_PX, BRUSH_PX);
    HANDS.forEach((hand, channel) => {
        const { data } = brushPattern('#808080', 11 + channel, { size: BRUSH_PX, ...hand });
        for (let i = 0; i < data.length; i += 4) mixed.data[i + channel] = data[i];
    });
    for (let i = 3; i < mixed.data.length; i += 4) mixed.data[i] = 255;
    ctx.putImageData(mixed, 0, 0);
    const texture = new CanvasTexture(canvas);
    texture.wrapS = texture.wrapT = RepeatWrapping;
    texture.minFilter = LinearMipmapLinearFilter;
    texture.anisotropy = 4;
    return texture;
}

const CELL_PX = 256;
/** What is drawn by code until the painted picture is there, or for good without the files. */
const DRAWN = { oak: () => treeImage(0), linden: () => treeImage(1), fir: () => treeImage(2), blossom: () => treeImage(3), spruce: () => treeImage(2), poplar: () => treeImage(1), apple: () => treeImage(0), grass: () => decorImage(0), flowers: () => decorImage(1), bush: () => decorImage(3), berries: () => decorImage(3), eaten: () => decorImage(3), signpost: () => decorImage(0) };

/** The sheet of plants. onChange(): a painted picture has taken the place of a drawn one. */
export function plantSheet(onChange) {
    const [canvas, ctx] = canvasOf(CELL_PX * SHEET_SIDE, CELL_PX * SHEET_SIDE);
    const texture = new CanvasTexture(canvas);
    texture.premultiplyAlpha = true;
    texture.minFilter = LinearMipmapLinearFilter;
    texture.magFilter = LinearFilter;
    for (const [name, cell] of Object.entries(CELLS)) {
        const x = (cell % SHEET_SIDE) * CELL_PX, y = Math.floor(cell / SHEET_SIDE) * CELL_PX;
        // a little air around every picture, or its neighbour shows at the rim from afar
        const place = (picture, w, h) => {
            const scale = (CELL_PX - 12) / Math.max(w, h);
            ctx.clearRect(x, y, CELL_PX, CELL_PX);
            ctx.drawImage(picture, x + (CELL_PX - w * scale) / 2, y + CELL_PX - 4 - h * scale, w * scale, h * scale);
            texture.needsUpdate = true;
        };
        const image = DRAWN[name]();
        const [drawn, pen] = canvasOf(image.width, image.height);
        pen.putImageData(image, 0, 0);
        place(drawn, drawn.width, drawn.height);
        const painted = new Image();
        painted.onload = () => { place(painted, painted.width, painted.height); onChange(); };
        painted.src = artPath(`sprites/${FILES[name]}`);
    }
    return texture;
}
