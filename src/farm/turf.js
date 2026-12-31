// Grass that stands round a bed and hangs over its edge: one long row put together out of tufts that are there already, so that no picture of it has to be fetched.
import { sizeOf } from '../unpacked.js';

const WIDE = 1024, HIGH = 128, STEP = 26; // px; so far apart stand the tufts
export const TURF = ['sprites/grass', 'encounter/grass', 'sprites/grass-tall'], LIT = [1.2, 1.1, 0.98], TUFT = [1.12, 1.1, 0.96]; // the last two: what makes the row, and one tuft beside the path, as light as the grass of the field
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

/** How much of its height such grass has at a share of its width: a low row before a foot, lower still at its ends and uneven. Pure. */
export const heightBefore = (share, seed) => (0.3 + 0.7 * Math.sin(Math.PI * share)) * (0.72 + 0.28 * Math.sin(share * 19 + seed * 2));

/** A piece of the row for before the foot of what is built, as a picture that stands there. shape: width by height; seed: which piece. -> a canvas */
function turfBefore(row, shape, seed) {
    const high = HIGH / 2, wide = Math.round(high * shape), strip = 4, canvas = Object.assign(document.createElement('canvas'), { width: wide, height: high }), ctx = canvas.getContext('2d');
    ctx.imageSmoothingQuality = 'high';
    for (let x = 0; x < wide; x += strip) ctx.drawImage(row, (chance(seed) * WIDE + x * 2) % (WIDE - strip * 2), 0, strip * 2, HIGH, x, high * (1 - heightBefore(x / wide, seed)), strip, high);
    return canvas;
}

const GRASS = 0.27, RUNS_OUT = 0.11, before = new Map(); // units: how high, and over how much of that it runs out into the ground; the pictures by the name of what stands behind them
/** Such a piece in the scene, before the foot of what is built. land: of the hill; name: of the thing; at: [x, z] of its foot; wide: units; seed: which piece; row: of turfRow(); light: of the hour (data/light.js) */
export function layGrass(land, name, { at: [x, z], wide, seed }, row, light) {
    const picture = before.get(name) ?? before.set(name, turfBefore(row, wide / GRASS, seed)).get(name);
    land.stage.sheet(`${name}-grass`, { at: [x, land.height(x, z), z + 0.01], width: wide, height: GRASS, below: 0.24, picture, foot: RUNS_OUT, tufts: true, onTop: true, shared: true, light: light.place.map((one, i) => one * (LIT[i] ?? 1)) });
}
