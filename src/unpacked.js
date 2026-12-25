// Pictures ready to be painted. An <img> forgets its pixels after a while and unpacks them anew, in the middle of a
// movement, when it is painted again: 20 to 50 ms for a dragon, far more on a slow phone. An
// ImageBitmap is unpacked once, beside the game, and keeps its pixels for as long as somebody holds it.
import { packedSize } from './packed-size.js';

/** Only a picture that loses more than this share of its width is made smaller. */
const WORTH_IT = 0.12;

/**
 * -> a promise of the picture at this address: an ImageBitmap, or an <img> where the browser cannot make one. It fails when there is no picture.
 * most: more pixels across than this are never seen: a larger picture is made smaller while it is unpacked, for it takes four bytes for each of them.
 * part: [column, row, columns, rows] of the picture as a table: only this field of it is kept, and `most` counts for the field.
 */
export async function unpacked(address, most = Infinity, part = null) {
    if (typeof createImageBitmap === 'function') {
        const answer = await fetch(address);
        if (!answer.ok) throw new Error(`no picture: ${answer.status}`);
        const packed = await answer.blob();
        const [all, high] = (most < Infinity || part) && packedSize(new Uint8Array(await packed.slice(0, 32).arrayBuffer())) || [0, 0], wide = part ? all / part[2] : all;
        const field = part && all ? [part[0] * wide, (part[1] * high) / part[3], wide, high / part[3]] : [];
        const smaller = most > 0 && wide * (1 - WORTH_IT) > most ? { resizeWidth: Math.ceil(most), resizeQuality: 'high' } : {};
        if (!part || all) try { return await createImageBitmap(packed, ...field, { premultiplyAlpha: 'premultiply', ...smaller }); } catch { /* the <img> tries */ }
    }
    const image = new Image();
    image.src = address;
    await image.decode();
    return part ? fieldOf(image, part) : image;
}

function fieldOf(image, [column, row, columns, rows]) {
    const canvas = document.createElement('canvas'), [wide, high] = [image.naturalWidth / columns, image.naturalHeight / rows];
    Object.assign(canvas, { width: wide, height: high });
    canvas.getContext('2d').drawImage(image, -column * wide, -row * high);
    return canvas;
}

/** Gives the room back at once instead of some time later. */
export const letGo = (picture) => picture?.close?.();

/** The points of a small copy of these pictures, laid over each other: four bytes each, a row after the other. */
export function pointsOf(pictures, width, height) {
    const canvas = document.createElement('canvas'), ctx = canvas.getContext('2d', { willReadFrequently: true });
    canvas.width = width;
    canvas.height = height;
    ctx.imageSmoothingQuality = 'high';
    for (const picture of pictures) ctx.drawImage(picture, 0, 0, width, height);
    return ctx.getImageData(0, 0, width, height).data;
}

/** Width and height of either kind. */
export const sizeOf = (picture) => [picture.naturalWidth ?? picture.width, picture.naturalHeight ?? picture.height];
