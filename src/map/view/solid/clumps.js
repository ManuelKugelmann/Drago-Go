// The leaf clumps of the trees with a body (three/crowns.js), for the sheet of plants: the painted bush without its colour, because
// the shader colours every tree in its own. What is red stays red (apples).
import { canvasOf } from '../../drawn.js';

/** So much of the picture of the bush is leaves; below it the stems show. */
const LEAVES = 0.86;
const APPLE = { x: 0.58, y: 0.6, r: 0.1 };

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

/** bush: a picture or canvas -> a square canvas with one clump: grey from the dark rim to the lightest leaf. */
export function clumpOf(bush, size, { fruit = false } = {}) {
    const [canvas, ctx] = canvasOf(size, size, { read: true }), high = size * 0.86, top = (size - high) / 2;
    ctx.drawImage(bush, 0, 0, bush.width, bush.height * LEAVES, 0, top, size, high);
    roundBelow(ctx, size, top, high);
    grey(ctx, size, 1);
    if (fruit) {
        for (const [color, off, part] of [['rgb(60 8 8)', 0, 1.15], ['rgb(214 40 34)', 0, 1], ['rgb(255 150 120)', -0.35, 0.3]]) {
            const r = APPLE.r * size;
            ctx.fillStyle = color;
            ctx.beginPath();
            ctx.arc(APPLE.x * size + off * r, APPLE.y * size + off * r, r * part, 0, Math.PI * 2);
            ctx.fill();
        }
    }
    return canvas;
}
