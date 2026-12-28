// The vault of the hollow world over a painted place (data/vault.js): laid over the sky of the painting before the stage takes it, so that it lies as
// far away as the sky did and is seen in the same light; and as a sheet over the flat picture.
import { artPath, artUrl } from '../art.js';
import { VAULT } from '../data/vault.js';
import { letGo, sizeOf, unpacked } from '../unpacked.js';

const canvasOf = (width, height) => Object.assign(document.createElement('canvas'), { width, height });

/** painting: what lies behind in the place `id`, let go here; wide: it is the one for wide windows. -> it, with the vault; as it was where a picture is missing */
export async function underVault(painting, id, wide) {
    const { sky, tint, ...seen } = VAULT[id] ?? {}, names = ['vault', `sky-${sky}${wide ? '-wide' : ''}`];
    const [rock, share] = sky ? await Promise.all(names.map((name) => unpacked(artPath(`encounter/${name}`)).catch(() => null))) : [];
    if (!rock || !share) { letGo(rock); letGo(share); return painting; }
    const [across, high] = sizeOf(painting), [masked, low] = sizeOf(share), down = Math.round((low * across) / masked), [broad, tall] = sizeOf(rock), [from, to] = wide ? seen.wide : seen.upright;
    const vault = canvasOf(across, down), whole = canvasOf(across, high), ctx = vault.getContext('2d'), all = whole.getContext('2d');
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(rock, from * broad, 0, (to - from) * broad, tall, 0, 0, across, down);
    if (tint) { ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = tint; ctx.fillRect(0, 0, across, down); }
    ctx.globalCompositeOperation = 'destination-in';
    ctx.drawImage(share, 0, 0, across, down);
    all.drawImage(painting, 0, 0);
    all.drawImage(vault, 0, 0);
    const done = typeof createImageBitmap === 'function' ? await createImageBitmap(whole, { premultiplyAlpha: 'premultiply' }).catch(() => whole) : whole;
    for (const picture of [painting, rock, share]) letGo(picture);
    for (const canvas of done === whole ? [vault] : [vault, whole]) canvas.width = 0; // its room is given back at once
    return done;
}

/** For the flat picture of the place: the vault, and before it what stands near in the painting; wide: over the one for wide windows, where nothing does. -> elements */
export function vaultSheets(id, wide = false) {
    const { sky, tint, ...seen } = VAULT[id], [from, to] = wide ? seen.wide : seen.upright, down = (wide && seen.low) || seen.down, sheet = (name) => Object.assign(document.createElement('div'), { className: name });
    const vault = sheet('encounter-vault'), near = sheet('encounter-near'), share = to - from;
    vault.style.height = `${down * 100}%`;
    vault.style.backgroundImage = artUrl('encounter/vault');
    vault.style.backgroundSize = `${100 / share}% 100%`;
    vault.style.backgroundPosition = `${share < 1 ? (from / (1 - share)) * 100 : 0}% 0`;
    if (tint) vault.style.backgroundColor = tint;
    vault.style.setProperty('--sky', artUrl(`encounter/sky-${sky}${wide ? '-wide' : ''}`));
    if (wide) return [vault];
    near.style.backgroundImage = artUrl(`deep/${id}-near`);
    return [vault, near];
}
