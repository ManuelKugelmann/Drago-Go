// Pictures of the wild dragons on the map, for the moment the child meets one: on a slow phone it takes seconds until its 3D form can be drawn there,
// and the still picture of its kind shows another dragon, with other wings, horns and another tail. Drawn while the map has its form, like the pictures
// of its kind. In memory only and without a word of where it stands: with the page they are gone.
import { keyOf } from './own-stills.js';

const MOST = 40, LIKE = 0.1, TYPE = 'image/webp', QUALITY = 0.82; // pictures, of some ten KB each; so much older or younger it still looks the same
const met = new Map(); // keyOf() -> { picture: Blob, growth }, the oldest first

/** canvas: of drawnAtRest() (own-stills.js). way: 'standing', 'sitting' or 'lying' */
export async function keepMet(dragon, growth, way, canvas) {
    const key = keyOf(dragon, way), picture = await new Promise((done) => { canvas.toBlob(done, TYPE, QUALITY); });
    if (!picture) return;
    met.delete(key);
    met.set(key, { picture, growth });
    if (met.size > MOST) met.delete(met.keys().next().value);
}

/** Whether there is one of it as old as that. */
export const isMet = (dragon, growth, way) => Math.abs((met.get(keyOf(dragon, way))?.growth ?? Infinity) - growth) <= LIKE;

/** -> a promise of its pictures as createStandIn() (stand-in.js) takes them, or null */
export async function metStill(dragon, growth, way) {
    if (!isMet(dragon, growth, way)) return null;
    const { picture, growth: drawn } = met.get(keyOf(dragon, way));
    try { return { [way]: await createImageBitmap(picture), growth: drawn }; } catch { return null; }
}
