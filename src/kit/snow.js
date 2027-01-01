// Paints snow on pictures that are there already, once for each: a second picture of everything would have to be fetched. How it lies: winter.js.
import { formOfPicture } from '../scene3d/form.js';
import { sizeOf } from '../unpacked.js';
import { footSnow, snowPoint, strawPoint } from './winter.js';

const CAP = 0.045, FROST = 0.45, RIME = 0.3, TIPS = 0.7; // so deep it lies on every upper edge, as a share of the height, of a low wide thing (a fence) up to twice that; how much of its colour what grows loses, and dry blades; so much of the cap thin blades carry

/** -> a canvas with the picture on it, and its points */
export function copyOf(picture) {
    const [width, height] = sizeOf(picture), canvas = Object.assign(document.createElement('canvas'), { width, height }), ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(picture, 0, 0, width, height);
    return { canvas, ctx, width, height, all: ctx.getImageData(0, 0, width, height) };
}

/** Reeds without snow. much: how dry they are, 0..1. -> a canvas */
export function driedOn(picture, much) {
    const { canvas, ctx, all } = copyOf(picture);
    for (let i = 0; i < all.data.length; i += 4) if (all.data[i + 3]) strawPoint(all.data, i, much);
    ctx.putImageData(all, 0, 0);
    return canvas;
}

/** picture: loaded, with see-through ground; grows: it is a plant, and pale with frost; straw: it is grass or reeds, dry; foot: with snow at its foot; before(points, i): what is changed about every point first. -> a canvas: the same with snow on what faces up. The rule of a scene in depth (scene3d/shine.js), and a cap on every upper edge. */
export function snowOn(picture, grows = false, straw = false, foot = true, before = null) {
    const { canvas, ctx, width, height, all } = copyOf(picture), points = all.data, frost = grows && !straw ? FROST : 0;
    ctx.clearRect(0, 0, width, height);
    ctx.drawImage(formOfPicture(picture), 0, 0, width, height);
    const faces = ctx.getImageData(0, 0, width, height).data, solid = new Uint8Array(width * height);
    for (let n = 0; n < solid.length; n++) solid[n] = points[n * 4 + 3];
    const deep = Math.max(2, Math.round(Math.max(height, Math.min(width, height * 2)) * CAP)), [far, mid, near] = [1, 0.7, 0.4].map((part) => Math.ceil(deep * part) * width);
    const covered = (n) => (n < 0 ? 0 : solid[n]); // above the picture there is nothing
    for (let n = 0, i = 0; n < solid.length; n++, i += 4) {
        if (!solid[n]) continue;
        before?.(points, i);
        const edge = 1 - (covered(n - far) + covered(n - mid) + covered(n - near)) / 765;
        if (straw) { strawPoint(points, i); snowPoint(points, i, -1, Math.max(edge * TIPS, foot ? footSnow((n % width) / width, n / solid.length) : 0), RIME); } else snowPoint(points, i, faces[i + 1] / 127.5 - 1, edge, frost);
    }
    ctx.putImageData(all, 0, 0);
    return canvas;
}
