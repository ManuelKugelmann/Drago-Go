// What shows through the shell when light falls through it, as when a hen's egg is held before a lamp: red the vessels, green who grows in it. The older it is, the more there is of both.
import { seeded } from '../dragons/random.js';

const WIDE = 192, HIGH = 250;
/** Who grows there, by the step it has reached: where its middle lies, how large it is; radii of head, body and tail as shares of that. */
const GROWN = [{ at: [0.5, 0.56], size: 0.11 }, { at: [0.5, 0.55], size: 0.2 }, { at: [0.5, 0.55], size: 0.29 }];

export const createWithin = () => Object.assign(document.createElement('canvas'), { width: WIDE, height: HIGH });

function branch(pen, random, x, y, heading, long, thick) {
    if (thick < 0.7) return;
    pen.lineWidth = thick;
    pen.beginPath();
    pen.moveTo(x, y);
    for (let i = 0; i < 4; i++) { heading += (random() - 0.5) * 0.7; x += Math.cos(heading) * long * 0.25; y += Math.sin(heading) * long * 0.25; pen.lineTo(x, y); }
    pen.stroke();
    for (const side of [-1, 1]) branch(pen, random, x, y, heading + side * (0.35 + random() * 0.45), long * (0.62 + random() * 0.2), thick * 0.68);
}

/** seed: the egg's own; step: 0..2 */
export function paintWithin(canvas, seed, step) {
    const pen = canvas.getContext('2d'), random = seeded((seed ^ 0x11fe) >>> 0), { at, size } = GROWN[Math.min(step, GROWN.length - 1)], [x, y] = [at[0] * WIDE, at[1] * HIGH], r = size * WIDE;
    pen.globalCompositeOperation = 'source-over';
    pen.fillStyle = '#000';
    pen.fillRect(0, 0, WIDE, HIGH);
    pen.globalCompositeOperation = 'lighter';
    pen.lineCap = pen.lineJoin = 'round';
    pen.strokeStyle = 'rgb(210, 0, 0)';
    for (let i = 0, many = 4 + step * 2; i < many; i++) { const heading = ((i + random() * 0.6) / many) * Math.PI * 2; branch(pen, random, x + Math.cos(heading) * r * 0.5, y + Math.sin(heading) * r * 0.5, heading, HIGH * (0.13 + step * 0.03), 2.6 + step * 0.4); }
    // rolled up, its head on its chest and its tail round it
    pen.filter = 'blur(2px)';
    pen.fillStyle = pen.strokeStyle = 'rgb(0, 235, 0)';
    pen.beginPath();
    pen.ellipse(x + r * 0.16, y + r * 0.2, r * 0.62, r * 0.78, 0.35, 0, Math.PI * 2);
    pen.fill();
    pen.beginPath();
    pen.ellipse(x - r * 0.28, y - r * 0.62, r * 0.46, r * 0.4, -0.5, 0, Math.PI * 2);
    pen.ellipse(x - r * 0.68, y - r * 0.36, r * 0.3, r * 0.17, 0.75, 0, Math.PI * 2);
    pen.fill();
    pen.lineWidth = r * 0.24;
    pen.beginPath();
    pen.arc(x, y + r * 0.1, r * 0.95, 0.3, 2.5);
    pen.stroke();
    if (step > 0) { pen.lineWidth = r * 0.12; pen.beginPath(); pen.moveTo(x + r * 0.5, y - r * 0.3); pen.quadraticCurveTo(x + r * 1.0, y - r * 0.5, x + r * 0.86, y + r * 0.35); pen.stroke(); }
    pen.filter = 'none';
}
