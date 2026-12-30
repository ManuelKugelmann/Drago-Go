// The vault of the hollow world over a painted place (data/vault.js), where the painting shows the sky (sky.js); and as a sheet over the flat picture.
import { artPath, artUrl } from '../art.js';
import { VAULT } from '../data/vault.js';
import { letGo, sizeOf, unpacked } from '../unpacked.js';
import { overSky, skyOf, skyUrl } from './sky.js';

/** painting: what lies behind in the place `id`, let go here; wide: it is the one for wide windows. -> it, with the vault; as it was where a picture is missing */
export async function underVault(painting, id, wide) {
    const { tint, ...seen } = VAULT[id] ?? {}, [sky, rock] = VAULT[id] ? await Promise.all([skyOf(id, wide), unpacked(artPath('encounter/vault')).catch(() => null)]) : [];
    if (!rock || !sky) { letGo(rock); letGo(sky); return painting; }
    const [broad, tall] = sizeOf(rock), [from, to] = wide ? seen.wide : seen.upright;
    const done = await overSky(painting, sky, (ctx, across, down) => {
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(rock, from * broad, 0, (to - from) * broad, tall, 0, 0, across, down);
        if (tint) { ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = tint; ctx.fillRect(0, 0, across, down); }
    });
    letGo(rock);
    return done;
}

/** For the flat picture of the place: the vault, and before it what stands near in the painting; wide: over the one for wide windows, where nothing does. -> elements */
export function vaultSheets(id, wide = false) {
    const { tint, ...seen } = VAULT[id], [from, to] = wide ? seen.wide : seen.upright, down = (wide && seen.low) || seen.down, sheet = (name) => Object.assign(document.createElement('div'), { className: name });
    const vault = sheet('encounter-vault'), near = sheet('encounter-near'), share = to - from;
    vault.style.height = `${down * 100}%`;
    vault.style.backgroundImage = artUrl('encounter/vault');
    vault.style.backgroundSize = `${100 / share}% 100%`;
    vault.style.backgroundPosition = `${share < 1 ? (from / (1 - share)) * 100 : 0}% 0`;
    if (tint) vault.style.backgroundColor = tint;
    vault.style.setProperty('--sky', skyUrl(id, wide));
    if (wide) return [vault];
    near.style.backgroundImage = artUrl(`deep/${id}-near`);
    return [vault, near];
}
