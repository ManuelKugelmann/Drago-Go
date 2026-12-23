// Pictures ready to be painted. An <img> forgets its pixels after a while and unpacks them anew, in the middle of a
// movement, when it is painted again: 20 to 50 ms for a dragon, far more on a slow phone. An
// ImageBitmap is unpacked once, beside the game, and keeps its pixels for as long as somebody holds it.
// ImageBitmap is unpacked once, beside the game, and keeps its pixels for as long as somebody holds it.
/** -> a promise of the picture at this address: an ImageBitmap, or an <img> where the browser cannot make one. It fails when there is no picture. */
export async function unpacked(address) {
    if (typeof createImageBitmap === 'function') {
        const answer = await fetch(address);
        if (!answer.ok) throw new Error(`no picture: ${answer.status}`);
        const packed = await answer.blob();
        try { return await createImageBitmap(packed, { premultiplyAlpha: 'premultiply' }); } catch { /* the <img> tries */ }
    }
    const image = new Image();
    image.src = address;
    await image.decode();
    return image;
}

/** Width and height of either kind. */
export const sizeOf = (picture) => [picture.naturalWidth ?? picture.width, picture.naturalHeight ?? picture.height];

/**
 * A shelf for things that take much room: it keeps the `most` that were asked for last. What falls off is freed once
 * nobody uses it any more. -> { get(key, make), drop(key) }
 */
export function createShelf(most) {
    const things = new Map(); // the one asked for last at the end
    return {
        get(key, make) {
            const thing = things.has(key) ? things.get(key) : make();
            things.delete(key);
            things.set(key, thing);
            if (things.size > most) things.delete(things.keys().next().value);
            return thing;
        },
        drop(key) { things.delete(key); },
    };
}
