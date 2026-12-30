// The sky of a painted place gives way to something else, wherever the painting shows it: to the vault of the hollow world (vault.js), or to clouds
// when it is overcast. It is laid over the painting before the stage takes it, so that it lies as far away as the sky did and is seen in the same light.
import { artPath, artUrl } from '../art.js';
import { VAULT } from '../data/vault.js';
import { letGo, sizeOf, unpacked } from '../unpacked.js';

const canvasOf = (width, height) => Object.assign(document.createElement('canvas'), { width, height });
const nameOf = (sky, wide) => `encounter/sky-${sky}${wide ? '-wide' : ''}`; // how much of each spot is sky (scripts/build-vault.py)

/** How much of each spot of the place's painting is sky; null: it shows none, or the picture is missing. wide: of the one for wide windows. */
export const skyOf = async (id, wide) => (VAULT[id] ? unpacked(artPath(nameOf(VAULT[id].sky, wide))).catch(() => null) : null);
/** The same for a sheet over the flat picture. */
export const skyUrl = (id, wide) => artUrl(nameOf(VAULT[id].sky, wide));

/** painting, share (of skyOf): both let go here. paint(ctx, across, down): paints what is there instead. -> the painting with it */
export async function overSky(painting, share, paint) {
    const [across, high] = sizeOf(painting), [masked, low] = sizeOf(share), down = Math.round((low * across) / masked);
    const sky = canvasOf(across, down), whole = canvasOf(across, high), ctx = sky.getContext('2d'), all = whole.getContext('2d');
    paint(ctx, across, down);
    ctx.globalCompositeOperation = 'destination-in';
    ctx.globalAlpha = 1;
    ctx.drawImage(share, 0, 0, across, down);
    all.drawImage(painting, 0, 0);
    all.drawImage(sky, 0, 0);
    const done = typeof createImageBitmap === 'function' ? await createImageBitmap(whole, { premultiplyAlpha: 'premultiply' }).catch(() => whole) : whole;
    for (const picture of [painting, share]) letGo(picture);
    for (const canvas of done === whole ? [sky] : [sky, whole]) canvas.width = 0; // its room is given back at once
    return done;
}
