// "Rechenhöhle": what lies on the ground beside the trail, on the same flat sheet (draw-trail.js): moss along the foot of the rock and
// around the things that stand there, and the light that falls out of every opening. Every opening shines alike, so none is told apart by it.
import { GROUND } from './layout.js';

const MOSS = ['rgb(74 92 52 / 0.5)', 'rgb(96 112 60 / 0.42)', 'rgb(58 78 50 / 0.5)'];
const FAR = 330; // units: so far the light reaches into the hall

const laid = (canvas) => {
    const paint = canvas.getContext('2d'), scale = canvas.height / GROUND.deep;
    paint?.setTransform(scale, 0, 0, scale, GROUND.reach * scale, 0);
    return paint;
};

/** Under what is drawn already. patches: [[x, y] of the middle on the ground, half its width, half its depth]. */
export function drawMoss(canvas, patches, random) {
    const paint = laid(canvas);
    if (!paint) return;
    paint.globalCompositeOperation = 'destination-over';
    for (const [[x, y], half, deep] of patches) for (let dab = 0; dab < half * 2.4; dab++) { // thick in the middle, single tufts at the edge
        const far = random() ** 0.8, turn = random() * 2 * Math.PI, size = (2 + 6 * random()) * (1.25 - far * 0.7);
        paint.fillStyle = MOSS[Math.floor(random() * MOSS.length)];
        paint.beginPath();
        paint.ellipse(x + Math.cos(turn) * far * half, y + Math.sin(turn) * far * deep, size * 1.25, size * 0.85, random() - 0.5, 0, 2 * Math.PI);
        paint.fill();
    }
    paint.globalCompositeOperation = 'source-over';
}

/** Over ground and trail. openings: [[x, y] of the threshold on the ground, half its width, colour as 'r g b']. */
export function drawShine(canvas, openings) {
    const paint = laid(canvas);
    if (!paint) return;
    for (const [[x, y], half, color] of openings) {
        const light = paint.createRadialGradient(0, 0, 0, 0, 0, 1);
        for (const [far, much] of [[0, 0.72], [0.25, 0.44], [0.6, 0.14], [1, 0]]) light.addColorStop(far, `rgb(${color} / ${much})`);
        paint.save();
        paint.translate(x, y);
        paint.scale(half * 1.7, FAR);
        paint.fillStyle = light;
        paint.fillRect(-1, -1, 2, 2);
        paint.restore();
    }
}
