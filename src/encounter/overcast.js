// An overcast sky over a painted place: its own painted clouds, but grey and before grey, as when no sun comes through.
import { VAULT } from '../data/vault.js';
import { overSky, skyOf, skyUrl } from './sky.js';

const VEILED = 0.45, FLAT = 0.78; // how thick the even grey lies over the painted sky when all of it is covered; over the flat picture, which keeps its blue
const rgb = (color) => `rgb(${color.map((part) => Math.round(part * 255)).join(' ')})`;

/** painting: what lies behind in the place `id`, let go here; wide: it is the one for wide windows; sky: { share, color } of weathered() in light.js. -> it, overcast; as it was where it shows no sky */
export async function overcast(painting, id, wide, { share, color }) {
    const seen = await skyOf(id, wide);
    if (!seen) return painting;
    return overSky(painting, seen, (ctx, across, down) => {
        const cover = (how, tone, much) => { ctx.globalCompositeOperation = how; ctx.globalAlpha = much * share; ctx.fillStyle = tone; ctx.fillRect(0, 0, across, down); };
        ctx.drawImage(painting, 0, 0);
        cover('saturation', '#888', 1);
        cover('source-over', rgb(color), VEILED);
    });
}

/** The same for the flat picture of the place: a sheet over it; null where it shows no sky. */
export function overcastSheet(id, wide, { share, color }) {
    const { down, low = down } = VAULT[id] ?? {};
    if (!down) return null;
    const sheet = Object.assign(document.createElement('div'), { className: 'encounter-overcast' });
    sheet.style.cssText = `height:${(wide ? low : down) * 100}%;background:${rgb(color)};opacity:${FLAT * share}`;
    sheet.style.setProperty('--sky', skyUrl(id, wide));
    return sheet;
}
