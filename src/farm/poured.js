// The can, the drops and the seeds as pictures in the scene, so that a dragon before the bed stands before them, too. Where they are: pour.js.
import { sizeOf } from '../unpacked.js';
import { spotIn } from './bed.js';
import { pouring, POURED } from './pour.js';

const SIZE = { can: [1.19, 1.19], drop: [0.07, 0.14], seed: [0.075, 0.1] }; // units
const TILT = (68 * Math.PI) / 180, CAN_PX = 240;
let made = null;

const drawn = (wide, high, draw) => { const canvas = Object.assign(document.createElement('canvas'), { width: wide, height: high }); draw(canvas.getContext('2d')); return canvas; };
/** can: its picture, standing. -> each thing as it falls */
const pictures = (can) => made ??= {
    can: drawn(CAN_PX, CAN_PX, (ctx) => { const [w, h] = sizeOf(can); ctx.translate(CAN_PX / 2, CAN_PX / 2); ctx.rotate(TILT); ctx.drawImage(can, -w / 2, -h / 2); }),
    drop: drawn(16, 32, (ctx) => {
        const water = ctx.createLinearGradient(0, 0, 0, 32);
        water.addColorStop(0, '#e6f5fb');
        water.addColorStop(1, '#7fb9d6');
        ctx.fillStyle = water;
        ctx.beginPath();
        ctx.moveTo(8, 1); ctx.quadraticCurveTo(15, 16, 15, 23); ctx.arc(8, 23, 7, 0, Math.PI); ctx.quadraticCurveTo(1, 16, 8, 1);
        ctx.fill();
    }),
    seed: drawn(16, 20, (ctx) => { ctx.fillStyle = '#6b4a26'; ctx.beginPath(); ctx.ellipse(8, 10, 6.5, 8.5, 0.3, 0, Math.PI * 2); ctx.fill(); }),
};

/** stage: of the scene; floor(bed, x, z): how high the earth is at a place of the bed; can(): the picture of the can; light: that lies on them.
 *  -> start(id, work): 'water' | 'sow'; painted(bedOf, now): puts everything where it is now; falls(): whether anything is in the air */
export function createPoured({ stage, floor, can, light }) {
    const running = new Map(); // bed -> { work, since, keys: of its sheets }
    return {
        falls: () => running.size > 0,
        start(id, work, now = performance.now()) { running.set(id, { work, since: now, keys: running.get(id)?.keys ?? [] }); },
        painted(bedOf, now) {
            for (const [id, one] of running) {
                const seconds = (now - one.since) / 1000, bed = bedOf(id), way = bed.x < 0 ? -1 : 1, all = seconds > POURED ? [] : pouring(one.work, Math.max(0, seconds), bed, way);
                const keys = all.map(({ what, x, y, z, size }, i) => {
                    const key = `poured-${id}-${i}`, [wide, high] = SIZE[what], at = spotIn(bed, x / bed.wide, z / bed.deep), px = bed.x + at.x, pz = bed.z + at.z;
                    stage.sheet(key, { at: [px, floor(bed, at.x, at.z) + y, pz], width: way * wide * Math.max(size, 0.02), height: high * Math.max(size, 0.02), picture: pictures(can())[what], onTop: true, shared: true, light });
                    return key;
                });
                for (const key of one.keys) if (!keys.includes(key)) stage.remove(key);
                one.keys = keys;
                if (seconds > POURED) running.delete(id);
            }
        },
    };
}
