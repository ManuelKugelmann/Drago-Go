// Grass that stands round a bed and hangs over its edge: one long row put together out of tufts that are there already, so that no picture of it has to be fetched.
import { sizeOf } from '../unpacked.js';

const WIDE = 1024, HIGH = 128, STEP = 26; // px; so far apart stand the tufts
export const TURF = ['sprites/grass', 'encounter/grass', 'sprites/grass-tall'], LIT = [1.62, 1.34, 1.3], TUFT = [1.12, 1.1, 0.96]; // the last two: what makes the row, and one tuft beside the path, as light as the grass of the field
const chance = (n) => { const far = Math.sin(n * 127.1 + 4.3) * 43758.5453; return far - Math.floor(far); };

/** The tufts of the row, the high ones first: [{ x: of its middle, tall: px, kind, turned }]. Pure. */
export const tuftsOfRow = () => Array.from({ length: Math.floor(WIDE / STEP) }, (_, i) => ({ x: (i + 0.8 * chance(i)) * STEP, tall: HIGH * (0.36 + 0.62 * chance(i + 40) ** 2.2), kind: chance(i + 90) < 0.5 ? 0 : chance(i + 70) < 0.75 ? 1 : 2, turned: chance(i + 20) < 0.5 }))
    .sort((a, b) => b.tall - a.tall);

/** pictures: those of TURF. -> a canvas that goes on over its left and right edge */
export function turfRow(pictures) {
    const canvas = Object.assign(document.createElement('canvas'), { width: WIDE, height: HIGH }), ctx = canvas.getContext('2d');
    ctx.imageSmoothingQuality = 'high';
    for (const { x, tall, kind, turned } of tuftsOfRow()) {
        const picture = pictures[kind], [w, h] = sizeOf(picture), wide = (tall * w) / h;
        for (const shift of [-WIDE, 0, WIDE]) {
            ctx.setTransform(turned ? -1 : 1, 0, 0, 1, x + shift, HIGH - tall);
            ctx.drawImage(picture, -wide / 2, 0, wide, tall);
        }
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    return canvas;
}
