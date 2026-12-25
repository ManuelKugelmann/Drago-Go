// Pictures ready to be painted. An <img> forgets its pixels after a while and unpacks them anew, in the middle of a
// movement, when it is painted again: 20 to 50 ms for a dragon, far more on a slow phone. An
// ImageBitmap is unpacked once, beside the game, and keeps its pixels for as long as somebody holds it.
import { packedSize } from './packed-size.js';

/** Only a picture that loses more than this share of its width is made smaller. */
const WORTH_IT = 0.12;

/**
 * -> a promise of the picture at this address: an ImageBitmap, or an <img> where the browser cannot make one. It fails when there is no picture.
 * most: more pixels across than this are never seen: a larger picture is made smaller while it is unpacked, for it takes four bytes for each of them.
 */
export async function unpacked(address, most = Infinity) {
    if (typeof createImageBitmap === 'function') {
        const answer = await fetch(address);
        if (!answer.ok) throw new Error(`no picture: ${answer.status}`);
        const packed = await answer.blob();
        const wide = most < Infinity ? packedSize(new Uint8Array(await packed.slice(0, 32).arrayBuffer()))?.[0] : 0;
        const smaller = most > 0 && wide * (1 - WORTH_IT) > most ? { resizeWidth: Math.ceil(most), resizeQuality: 'high' } : {};
        try { return await createImageBitmap(packed, { premultiplyAlpha: 'premultiply', ...smaller }); } catch { /* the <img> tries */ }
    }
    const image = new Image();
    image.src = address;
    await image.decode();
    return image;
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
