// The ground of a land that is painted: two pictures from above, its way with the banks, and its ground without a way. Both are as wide
// and as deep as the nearest level of the ground (ground.js) and fit side by side without a seam, so nothing is drawn over them.
import { channels, sheet } from './art.js';
import { seeded } from '../../dragons/random.js';

/** Farther away the painting grows quieter, and light and shade lie over it in drifts as wide as the land: nobody sees it repeat. For every level. */
const QUIET = [0, 0.12, 0.42, 0.7, 0.85], DRIFTS = [0, 0, 26, 40, 40];
const DRIFT = { wide: [0.06, 0.13], deep: [5, 9] }; // from .. and so much more at most; wide: of the half width of the picture, deep: metres

function drifts(ctx, { width, height, half, deep }, many, colours, random) {
    for (let n = 0; n < many; n++) {
        const x = (random() * 2 - 1) * half, z = random() * deep, wide = (DRIFT.wide[0] + DRIFT.wide[1] * random()) * half, long = DRIFT.deep[0] + DRIFT.deep[1] * random(), colour = channels(colours[n % 2]).join(' ');
        for (const at of [z, z - deep, z + deep]) { // the picture goes on over its end
            ctx.save();
            ctx.translate(((x + half) * width) / (2 * half), (at * height) / deep);
            ctx.scale((wide * width) / (2 * half), (long * height) / deep);
            const spot = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
            for (const [from, share] of [[0, 0.5], [0.55, 0.34], [1, 0]]) spot.addColorStop(from, `rgb(${colour} / ${share})`);
            ctx.fillStyle = spot;
            ctx.fillRect(-1, -1, 2, 2);
            ctx.restore();
        }
    }
}

/** level, i: one of LEVELS in ground.js and its number; near: the nearest one. pictures: { way, ground }. colours: { tone, light, shade } of the ground. veil: { haze, share } or null. -> as paintLevel */
export function layPainted(level, i, near, { way, ground }, { tone, light, shade }, veil) {
    const { width, height, half, deep } = level, canvas = sheet(width, height), ctx = canvas.getContext('2d', { alpha: false });
    const wide = (width * near.half) / half, rows = Math.round(deep / near.deep), beside = Math.ceil((width / wide - 1) / 2);
    const veiled = (colour, share) => { ctx.globalAlpha = share; ctx.fillStyle = colour; ctx.fillRect(0, 0, width, height); ctx.globalAlpha = 1; };
    const lay = (image, n) => { // on whole pixels: a gap as thin as a hair would run to the horizon as a dark line
        const left = Math.round((width - wide) / 2 + n * wide), right = Math.round((width - wide) / 2 + (n + 1) * wide);
        for (let k = 0; k < rows; k++) { const top = Math.round((k * height) / rows); ctx.drawImage(image, left, top, right - left, Math.round(((k + 1) * height) / rows) - top); }
    };
    ctx.imageSmoothingQuality = 'high';
    for (let n = -beside; n <= beside; n++) if (n) lay(ground, n);
    if (QUIET[i]) veiled(tone, QUIET[i]);
    drifts(ctx, level, DRIFTS[i], [shade, light], seeded(911 + i));
    lay(way, 0);
    if (veil) veiled(veil.haze, veil.share);
    return { canvas, half, deep, width, height, px: width / (2 * half), pz: height / deep };
}
