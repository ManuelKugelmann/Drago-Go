// Earth heaped round the foot of what stands in a bed, out of the bed's own painted earth, with the shade that lies round it: nothing hovers, and no stalk ends as if it were cut.
import { sizeOf } from '../unpacked.js';

const WIDE = 160, HIGH = 80, GROUND = 0.6; // px; where the foot stands, share of its height from above
const HEAP = { wide: 0.56, high: 0.27, runsOut: 0.3 }, SHADE = '26, 15, 9'; // shares of the picture: how wide and high the heap is, and over how much it runs out into the bed below its foot
const PIECE = 0.24; // of the painted earth's height is shown on it: clods as large as those round it

/** How high such a heap is at a share of its width, 0..1: a low dome, uneven as earth is. Pure. */
export const heapedAt = (share, seed) => Math.sin(Math.PI * share) ** 0.7 * (0.8 + 0.12 * Math.sin(share * 17 + seed * 2.3) + 0.08 * Math.sin(share * 41 + seed));

/** soil: the painted earth; seed: which piece of it. -> a canvas */
export function heapOfEarth(soil, seed) {
    const layer = () => { const canvas = Object.assign(document.createElement('canvas'), { width: WIDE, height: HIGH }); return [canvas, canvas.getContext('2d')]; };
    const [canvas, ctx] = layer(), [heap, on] = layer(), foot = HIGH * GROUND, wide = WIDE * HEAP.wide, left = (WIDE - wide) / 2, [w, h] = sizeOf(soil), piece = h * PIECE;
    ctx.setTransform(WIDE / 2, 0, 0, HIGH * (1 - GROUND), WIDE / 2, foot);
    const shade = ctx.createRadialGradient(0, 0, 0.2, 0, 0, 1);
    for (const [at, much] of [[0, 0.55], [0.4, 0.34], [1, 0]]) shade.addColorStop(at, `rgba(${SHADE}, ${much})`);
    ctx.fillStyle = shade;
    ctx.fillRect(-1, -1, 2, 2);
    on.beginPath();
    on.moveTo(left, foot);
    for (let i = 0; i <= 24; i++) on.lineTo(left + (wide * i) / 24, foot - HIGH * HEAP.high * heapedAt(i / 24, seed));
    on.ellipse(WIDE / 2, foot, wide / 2, HIGH * HEAP.runsOut, 0, 0, Math.PI);
    on.clip();
    on.drawImage(soil, ((seed * 0.37) % 1) * (w - piece * 2), h * 0.3, piece * 2, piece, left, foot - HIGH * HEAP.high, wide, HIGH * (HEAP.high + HEAP.runsOut));
    on.globalCompositeOperation = 'destination-in';
    on.setTransform(wide / 2, 0, 0, HIGH * HEAP.runsOut, WIDE / 2, foot - HIGH * HEAP.high * 0.35); // its upper edge is seen, to the sides and below it becomes the bed
    const out = on.createRadialGradient(0, 0, 0.35, 0, 0, 1);
    out.addColorStop(0, '#000');
    out.addColorStop(1, 'rgba(0, 0, 0, 0)');
    on.fillStyle = out;
    on.fillRect(-2, -3, 4, 6);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(heap, 0, 0);
    return canvas;
}

/** How it lies in the scene: the share of its height below the foot, and its height by its width. */
export const HEAPED = { below: 1 - GROUND, shape: HIGH / WIDE };
