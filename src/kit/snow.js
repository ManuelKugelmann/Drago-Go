// Paints snow on pictures that are there already, once for each: a second picture of everything would have to be fetched. How it lies: winter.js.
import { formOfPicture } from '../scene3d/form.js';
import { sizeOf } from '../unpacked.js';
import { footSnow, snowPoint, strawPoint, whitenPoint } from './winter.js';

const CAP = 0.045, FROST = 0.45, TIPS = 0.35; // so deep it lies on every upper edge, as a share of the height; how much of its colour what grows loses; so much of the cap thin blades carry

/** -> a canvas with the picture on it, and its points */
export function copyOf(picture) {
    const [width, height] = sizeOf(picture), canvas = Object.assign(document.createElement('canvas'), { width, height }), ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(picture, 0, 0, width, height);
    return { canvas, ctx, width, height, all: ctx.getImageData(0, 0, width, height) };
}

/** picture: loaded, with see-through ground; grows: it is a plant, and pale with frost; straw: it is grass or reeds, dry; foot: with snow at its foot. -> a canvas: the same with snow on what faces up. The rule of a scene in depth (scene3d/shine.js), and a cap on every upper edge. */
export function snowOn(picture, grows = false, straw = false, foot = true) {
    const { canvas, ctx, width, height, all } = copyOf(picture), points = all.data, frost = grows && !straw ? FROST : 0;
    ctx.clearRect(0, 0, width, height);
    ctx.drawImage(formOfPicture(picture), 0, 0, width, height);
    const faces = ctx.getImageData(0, 0, width, height).data, solid = new Uint8Array(width * height);
    for (let n = 0; n < solid.length; n++) solid[n] = points[n * 4 + 3];
    const deep = Math.max(2, Math.round(height * CAP)), [far, mid, near] = [1, 0.7, 0.4].map((part) => Math.ceil(deep * part) * width);
    const covered = (n) => (n < 0 ? 0 : solid[n]); // above the picture there is nothing
    for (let n = 0, i = 0; n < solid.length; n++, i += 4) {
        if (!solid[n]) continue;
        const edge = 1 - (covered(n - far) + covered(n - mid) + covered(n - near)) / 765;
        if (straw) { strawPoint(points, i); snowPoint(points, i, -1, Math.max(edge * TIPS, foot ? footSnow((n % width) / width, n / solid.length) : 0)); } else snowPoint(points, i, faces[i + 1] / 127.5 - 1, edge, frost);
    }
    ctx.putImageData(all, 0, 0);
    return canvas;
}

/** picture: of ground; colour: its own, on the whole; share: so much of what is painted on it stays. -> a canvas of the same, quieter */
export function quieter(picture, colour, share) {
    const { canvas, ctx, width, height } = copyOf(picture);
    Object.assign(ctx, { globalAlpha: 1 - share, fillStyle: colour });
    ctx.fillRect(0, 0, width, height);
    return canvas;
}

/** picture: of far hills; part: only so much of it from the top is seen. -> a canvas of the whole size: the same in snow */
export function snowOver(picture, part = 1) {
    const { canvas, ctx, width, height, all } = copyOf(picture), until = Math.ceil(height * part) * width * 4;
    for (let i = 0; i < until; i += 4) whitenPoint(all.data, i);
    ctx.putImageData(all, 0, 0);
    return canvas;
}
