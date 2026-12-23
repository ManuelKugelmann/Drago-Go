// The leaf clumps of the trees with a body (three/crowns.js), for the sheet of plants: the painted bush without its colour, because
// the shader colours every tree in its own. What is redder than blue stays as it is (apples, blossoms).
import { canvasOf } from '../../drawn.js';

/** So much of the picture of the bush is leaves; below it the stems show. */
const LEAVES = 0.86;
const APPLE = { x: 0.58, y: 0.6, r: 0.1 };
/** The blossoms on a clump: x, y, radius as shares of it, and how far each is turned. */
const BLOSSOMS = [[0.34, 0.27, 0.062, 0], [0.47, 0.22, 0.05, 1], [0.66, 0.33, 0.066, 2], [0.22, 0.47, 0.056, 3], [0.46, 0.46, 0.068, 4], [0.77, 0.52, 0.056, 5], [0.35, 0.64, 0.06, 6], [0.6, 0.66, 0.05, 7]];

/** Where the stems were cut off, the clump ends in a row of leaf tips instead of a straight line. */
function roundBelow(ctx, size, top, high) {
    ctx.globalCompositeOperation = 'destination-in';
    ctx.beginPath();
    ctx.rect(0, 0, size, top + high * 0.62);
    for (let i = 0; i <= 9; i++) {
        const turn = (i / 9) * Math.PI, x = size / 2 + Math.cos(turn) * size * 0.42, y = top + high * 0.6 + Math.sin(turn) * high * 0.3;
        ctx.moveTo(size / 2, top + high * 0.5);
        ctx.arc(x, y, size * 0.085, 0, Math.PI * 2);
    }
    ctx.ellipse(size / 2, top + high * 0.6, size * 0.44, high * 0.32, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
}

/** Takes the colour out of what is painted: the shader gives every tree its own. */
export function grey(ctx, size, gain) {
    const picture = ctx.getImageData(0, 0, size, size), { data } = picture;
    const red = Math.round(0.35 * gain * 256), green = Math.round(0.6 * gain * 256), blue = Math.round(0.05 * gain * 256); // whole numbers are quicker
    for (let i = 0; i < data.length; i += 4) if (data[i + 3]) data[i] = data[i + 1] = data[i + 2] = (data[i] * red + data[i + 1] * green + data[i + 2] * blue + 128) >> 8;
    ctx.putImageData(picture, 0, 0);
}

function disc(ctx, color, x, y, r) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
}

/** One apple on a clump of leaves. */
export function apple(ctx, size) {
    const r = APPLE.r * size;
    for (const [color, off, part] of [['rgb(60 8 8)', 0, 1.15], ['rgb(214 40 34)', 0, 1], ['rgb(255 150 120)', -0.35, 0.3]]) disc(ctx, color, APPLE.x * size + off * r, APPLE.y * size + off * r, r * part);
}

/** Single blossoms between the leaves: five petals, each light with a rose rim, around a yellow middle. */
export function blossoms(ctx, size) {
    for (const [x, y, share, turn] of BLOSSOMS) {
        const r = share * size, petals = Array.from({ length: 5 }, (_, i) => [x * size + Math.cos(turn + i * 1.2566) * r * 0.62, y * size + Math.sin(turn + i * 1.2566) * r * 0.56]);
        for (const [color, part] of [['rgb(96 52 40)', 0.56], ['rgb(238 184 178)', 0.47], ['rgb(255 240 222)', 0.36]]) for (const [px, py] of petals) disc(ctx, color, px, py, r * part);
        disc(ctx, 'rgb(226 168 56)', x * size, y * size, r * 0.24);
    }
}

/** bush: a picture or canvas -> a square canvas with one clump: grey from the dark rim to the lightest leaf. add(ctx, size): what hangs on it, in its own colours. */
export function clumpOf(bush, size, add = null) {
    const [canvas, ctx] = canvasOf(size, size, { read: true }), high = size * 0.86, top = (size - high) / 2;
    ctx.drawImage(bush, 0, 0, bush.width, bush.height * LEAVES, 0, top, size, high);
    roundBelow(ctx, size, top, high);
    grey(ctx, size, 1);
    add?.(ctx, size);
    return canvas;
}
