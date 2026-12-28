// Pictures that grow together as one: a grove, a thicket, a piece of the bank (data in src/data/raceGroups.js). Put together once, then a frame copies one picture for all of them.
import { sheet } from './art.js';

const OPEN = 0.035, FOOT = 0.13, LIES = 0.05; // shares of its width: so high its foot fades out, so high the ground's colour reaches up, so high its shade is

/** group: { px, tall, foot, tint, shade, parts }. picture: loads one by its name. haze: '#rrggbb'. -> a canvas, px wide */
export async function growTogether({ px, tall, foot, tint, shade, parts }, picture, haze) {
    const images = await Promise.all(parts.map(([name]) => picture(name))), high = Math.round(px * tall), whole = sheet(px, high), ctx = whole.getContext('2d'), one = sheet(px, high), into = one.getContext('2d');
    const over = (on, how, colour, share = 1) => { on.globalCompositeOperation = how; on.globalAlpha = share; on.fillStyle = colour; on.fillRect(0, 0, px, high); on.globalAlpha = 1; on.globalCompositeOperation = 'source-over'; };
    const upwards = (reach, ...stops) => { const made = ctx.createLinearGradient(0, high, 0, high - reach * px); for (const [at, colour] of stops) made.addColorStop(at, colour); return made; };
    ctx.imageSmoothingQuality = into.imageSmoothingQuality = 'high';
    parts.forEach(([, middle, wide, up = 0, veil = 0, turned], i) => {
        const image = images[i], w = wide * px;
        if (!image) return;
        const h = (w * image.naturalHeight) / image.naturalWidth;
        into.clearRect(0, 0, px, high);
        into.save();
        into.translate(middle * px, high - up * px);
        if (turned) into.scale(-1, 1);
        into.drawImage(image, -w / 2, -h, w, h);
        into.restore();
        if (veil) over(into, 'source-atop', haze, veil);
        ctx.drawImage(one, 0, 0);
    });
    one.width = 0;
    // it grows out of this ground: its foot has the ground's colour and is open below, its shade lies to the right of it
    over(ctx, 'source-atop', foot, tint);
    over(ctx, 'source-atop', upwards(FOOT, [0, `${foot}e0`], [0.45, `${foot}70`], [1, `${foot}00`]));
    over(ctx, 'destination-out', upwards(OPEN, [0, '#000f'], [1, '#0000']));
    ctx.globalCompositeOperation = 'destination-over';
    ctx.translate(px * 0.53, high - LIES * px);
    ctx.scale(px * 0.47, LIES * px);
    const spot = ctx.createRadialGradient(0, 0, 0.2, 0, 0, 1);
    for (const [at, share] of [[0, 1], [0.7, 0.7], [1, 0]]) spot.addColorStop(at, `rgb(38 66 52 / ${shade * share})`);
    ctx.fillStyle = spot;
    ctx.fillRect(-1, -1, 2, 2);
    return whole;
}
