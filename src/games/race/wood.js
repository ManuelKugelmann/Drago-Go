// Where the ground ends a wood's edge stands before the far painting, bushes in front of it (elsewhere dunes, rocks or clouds): one picture a little wider than the screen, painted once for its size.
import { picture, sheet } from './art.js';
import { seeded } from '../../dragons/random.js';

const FASTER = 1.5, TALL = 90; // in a bend it slides so much more than the painting; css px its picture is high
export const UNDER = 12;  // css px of it that lie under the horizon
const SPARE = 20;         // css px at each side
const AIR = 24;           // css px over its foot in which it fades into the haze of the ground
const SWELLS = [[7, 5, 0.45], [3.5, 3.5, 0.75], [1, 3, 1]]; // the ground before its foot, uneven, far to near: css px over the line, css px up and down, how thick

/** rows: far to near, { kinds: [[picture, css px wide]], every: css px from one to the next, up: css px over the line, veil: so much haze lies over them } */
export const loadWood = (rows) => Promise.all(rows.map((row) => Promise.all(row.kinds.map(([name]) => picture(name)))));

/** images: what loadWood gave. room: css px the painting behind may slide. -> { canvas, across } */
export function prepareWood(rows, images, haze, width, room, ratio) {
    const across = width + 2 * (room * FASTER + SPARE), canvas = sheet(across * ratio, TALL * ratio), ctx = canvas.getContext('2d'), random = seeded(77);
    ctx.scale(ratio, ratio);
    rows.forEach(({ kinds, every, up, veil }, k) => {
        const row = sheet(canvas.width, canvas.height), on = row.getContext('2d');
        on.scale(ratio, ratio);
        on.imageSmoothingQuality = 'high';
        for (let x = -SPARE; x < across + SPARE; x += every * (0.55 + 0.9 * random())) {
            const pick = Math.floor(random() * kinds.length), image = images[k][pick], wide = kinds[pick][1] * (0.75 + 0.5 * random()), sunk = 5 * random(), turned = random() < 0.5;
            if (!image) continue;
            const high = (wide * image.naturalHeight) / image.naturalWidth;
            on.save();
            on.translate(x, TALL - UNDER - up + sunk);
            if (turned) on.scale(-1, 1);
            on.drawImage(image, -wide / 2, -high, wide, high);
            on.restore();
        }
        on.globalCompositeOperation = 'source-atop';
        on.globalAlpha = veil;
        on.fillStyle = haze;
        on.fillRect(0, 0, across, TALL);
        ctx.drawImage(row, 0, 0, across, TALL);
        row.width = 0;
    });
    const air = ctx.createLinearGradient(0, TALL - 4, 0, TALL - AIR);
    air.addColorStop(0, haze);
    air.addColorStop(1, `${haze}00`);
    ctx.globalCompositeOperation = 'source-atop';
    ctx.fillStyle = air;
    ctx.fillRect(0, 0, across, TALL);
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = haze; // as far away the ground has no other colour
    for (const [over, sway, thick] of SWELLS) {
        const waves = Array.from({ length: 4 }, (_, i) => ({ long: (150 / (i + 1) ** 1.3) * (0.8 + 0.5 * random()), at: 7 * random(), high: sway / (i + 1.4) }));
        ctx.globalAlpha = thick;
        ctx.beginPath();
        ctx.moveTo(0, TALL);
        for (let x = 0; x <= across; x += 2) ctx.lineTo(x, TALL - UNDER - over - waves.reduce((sum, { long, at, high }) => sum + high * Math.sin((x / long) * 6.283 + at), 0));
        ctx.lineTo(across, TALL);
        ctx.fill();
    }
    ctx.globalAlpha = 1;
    return { canvas, across };
}

/** far: of prepareFar, for how far it has slid. line: css px, where the ground ends. */
export function drawWood(ctx, wood, far, line) {
    ctx.drawImage(wood.canvas, -(far.room + far.aside) * FASTER - SPARE, line - TALL + UNDER, wood.across, TALL);
}
