// Funkel, the small ember spark of the story (src/data/story.js): it sits on every shrine until it flies home. Painted by scripts/paint-funkel.py; without that picture it is drawn here.
import { THING_ART } from '../data/adventureArt.js';
import { picture } from './art.js';

const REACH = 0.44; // of its picture's side, from the middle to its tip and its foot
const INK = '#4a2c18', EDGE = '#59241a';
const DOWN = 0.12; // its face sits so far below its middle, a share of its size
// its outline in shares of its size, from the tip round to the right: curves with two handles
const TIP = [0.1, -0.98];
const FLAME = [
    [0.05, -0.55, 0.12, -0.28, 0.42, -0.1], [0.52, -0.12, 0.6, -0.18, 0.66, -0.26], [0.66, -0.1, 0.63, 0.1, 0.65, 0.34], [0.63, 0.72, 0.34, 0.97, 0, 0.97],
    [-0.34, 0.97, -0.63, 0.72, -0.64, 0.34], [-0.63, 0.12, -0.6, 0, -0.55, -0.2], [-0.6, -0.3, -0.64, -0.4, -0.66, -0.5], [-0.6, -0.44, -0.54, -0.42, -0.48, -0.42], [-0.32, -0.68, -0.12, -0.84, ...TIP],
];

let painted = null;
/** Resolves when its picture is there, or cannot be had. */
export const funkelReady = () => picture(THING_ART.funkel.closed).then((image) => { painted = image; });

function dot(ctx, x, y, rx, ry, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
}

/** large: 1 the whole flame, less: the ones inside it, which stand on the same foot. */
function flame(ctx, x, y, r, large) {
    const at = (values) => values.map((v, n) => (n % 2 ? y + r * (0.97 + (v - 0.97) * large - (1 - large) * 0.2) : x + r * v * large));
    ctx.beginPath();
    ctx.moveTo(...at(TIP));
    for (const curve of FLAME) ctx.bezierCurveTo(...at(curve));
    ctx.closePath();
}

/** A flame without a face, drawn: one in the other, each lighter, with a thin line in its own deep tone round the outermost. Its middle at x, y; r: from there to its tip. */
export function drawFlame(ctx, x, y, r) {
    for (const [color, large] of [['#d9682a', 1], ['#f0a044', 0.84], ['#fbd890', 0.64]]) {
        flame(ctx, x, y, r, large);
        if (large === 1) {
            ctx.lineJoin = 'round';
            ctx.lineWidth = r * 0.07;
            ctx.strokeStyle = EDGE;
            ctx.stroke();
        }
        ctx.fillStyle = color;
        ctx.fill();
    }
}

/** Its middle at x, y; r: from there to its tip. */
export function drawFunkel(ctx, x, y, r) {
    const light = ctx.createRadialGradient(x, y, r * 0.4, x, y, r * 2);
    light.addColorStop(0, 'rgb(255 214 140 / 0.7)');
    light.addColorStop(0.4, 'rgb(244 160 80 / 0.26)');
    light.addColorStop(1, 'rgb(244 160 80 / 0)');
    dot(ctx, x, y, r * 2, r * 2, light);
    if (painted) { ctx.drawImage(painted, x - r / (2 * REACH), y - r / (2 * REACH), r / REACH, r / REACH); return; }

    drawFlame(ctx, x, y, r);
    const middle = y + r * DOWN;
    for (const side of [-1, 1]) {
        const eye = x + side * r * 0.22;
        dot(ctx, eye, middle + r * 0.03, r * 0.115, r * 0.155, INK);
        dot(ctx, eye, middle + r * 0.08, r * 0.075, r * 0.085, '#8a5a2a');
        dot(ctx, eye - r * 0.035, middle - r * 0.035, r * 0.042, r * 0.05, '#ffffff');
    }
    ctx.strokeStyle = INK;
    ctx.lineWidth = r * 0.05;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(x, middle + r * 0.2, r * 0.11, Math.PI * 0.15, Math.PI * 0.85);
    ctx.stroke();
}
