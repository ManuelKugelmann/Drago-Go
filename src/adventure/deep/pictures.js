// The small pictures a level in depth is made of: ground to repeat, what stands on a tile, what lies on it, a ring and a shadow.
import { GROUND_ART } from '../../data/adventureArt.js';
import { drawnGround } from '../ground.js';

const GROUND_PX = 512; // the sides are powers of two, so the picture can be repeated and gets smaller copies (scene3d/stage.js)

export function canvasOf(width, height, paint) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    paint(canvas.getContext('2d'), canvas);
    return canvas;
}

/** The ground of a part ('wall', 'wet', 'low', 'high'): painted where the picture has loaded, drawn in code otherwise. */
export function groundPicture(island, part, art) {
    const image = art.get(GROUND_ART[island.theme]?.[part]);
    return image ?? canvasOf(GROUND_PX / 2, GROUND_PX / 2, (ctx, canvas) => drawnGround(ctx, island, part, canvas.width));
}

export const plainPicture = () => canvasOf(1, 1, (ctx) => { ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, 1, 1); });

/** What is painted for a tile seen from the front: { wide, tall } in tiles, its lower edge where the tile ends. */
export const UPRIGHT = { wide: 1.5, tall: 1.5 };
/** What lies flat on a tile, with a little room around it. */
export const FLAT = 1.25;

/** draw(ctx, T): paints a thing on the tile at 0, 0 with tiles of T px. */
export function uprightPicture(px, draw) {
    return canvasOf(px, px, (ctx) => {
        const T = px / UPRIGHT.wide;
        ctx.translate((UPRIGHT.wide - 1) / 2 * T, (UPRIGHT.tall - 1) * T);
        draw(ctx, T);
    });
}

export function flatPicture(px, draw) {
    return canvasOf(px, px, (ctx) => {
        const T = px / FLAT;
        ctx.translate((FLAT - 1) / 2 * T, (FLAT - 1) / 2 * T);
        draw(ctx, T);
    });
}

const SHADE_PX = 32; // for a tile: shade and foam are soft
const APART = 10000; // px: the shape itself is painted beside the picture, only its shadow falls into it

// A picture of the whole `area` { x0, y0, x1, y1 }; paint(ctx, { ground, banks }, T) gets a layer (layerOf in banks.js) as two paths: all of it, and its outline.
function layerPicture(pieces, { x0, y0, x1, y1 }, paint) {
    const T = SHADE_PX, ground = new Path2D(), banks = new Path2D();
    const draw = (path, points) => points.forEach(([x, z], n) => (n ? path.lineTo(x * T, z * T) : path.moveTo(x * T, z * T)));
    for (const { points, ways } of pieces) {
        draw(ground, points);
        for (const [from, to] of ways) draw(banks, [from, to]);
    }
    return canvasOf((x1 - x0) * T, (y1 - y0) * T, (ctx) => {
        ctx.translate(-x0 * T, -y0 * T);
        paint(ctx, { ground, banks }, T);
    });
}

/** The shade a layer throws on what lies below it: soft, a little to the right and to the front. */
export const shadePicture = (pieces, area, color, wide) => layerPicture(pieces, area, (ctx, { ground }, T) => {
    ctx.shadowColor = color;
    ctx.shadowBlur = wide * T;
    ctx.shadowOffsetX = APART + wide * 0.3 * T;
    ctx.shadowOffsetY = wide * 0.35 * T;
    ctx.translate(-APART, 0);
    ctx.fill(ground);
});

/** Light water along a layer's outline. */
export const foamPicture = (pieces, area) => layerPicture(pieces, area, (ctx, { banks }, T) => {
    ctx.lineCap = 'round';
    for (const [wide, share] of [[0.5, 0.2], [0.24, 0.4]]) {
        ctx.strokeStyle = `rgb(255 255 255 / ${share})`;
        ctx.lineWidth = wide * T;
        ctx.stroke(banks);
    }
});

export const ringPicture = () => canvasOf(128, 128, (ctx) => {
    ctx.strokeStyle = 'rgb(255 255 255 / 0.9)';
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.arc(64, 64, 54, 0, Math.PI * 2);
    ctx.stroke();
});

/** tone: 'r g b', the colour of shadows in that land (look.js): one for grass looks green on sand. */
export const shadowPicture = (tone) => canvasOf(64, 64, (ctx) => {
    const soft = ctx.createRadialGradient(32, 32, 4, 32, 32, 32);
    soft.addColorStop(0, `rgb(${tone} / 0.5)`);
    soft.addColorStop(0.6, `rgb(${tone} / 0.3)`);
    soft.addColorStop(1, `rgb(${tone} / 0)`);
    ctx.fillStyle = soft;
    ctx.fillRect(0, 0, 64, 64);
});
