// Funkel, the small star of the story (src/data/story.js): it sits on every shrine until it flies home. Painted by scripts/paint-funkel.py; without that picture it is drawn here.
import { THING_ART } from '../data/adventureArt.js';
import { picture } from './art.js';

const REACH = 0.44; // of its picture's side, from the middle to the tips
const INK = '#4a2c18', EDGE = '#9a6432';
const SOFT = 0.24; // how round its points are, as a share of its size

let painted = null;
/** Resolves when its picture is there, or cannot be had. */
export const funkelReady = () => picture(THING_ART.funkel.closed).then((image) => { painted = image; });

function dot(ctx, x, y, rx, ry, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
}

function star(ctx, x, y, r) {
    ctx.beginPath();
    for (let n = 0; n < 10; n++) {
        const turn = -Math.PI / 2 + n * Math.PI / 5, far = n % 2 ? r * 0.56 : r;
        ctx.lineTo(x + Math.cos(turn) * far, y + Math.sin(turn) * far);
    }
    ctx.closePath();
}

/** Its middle at x, y; r: from there to the tips. */
export function drawFunkel(ctx, x, y, r) {
    const light = ctx.createRadialGradient(x, y, r * 0.4, x, y, r * 2);
    light.addColorStop(0, 'rgb(255 236 176 / 0.7)');
    light.addColorStop(0.4, 'rgb(250 216 130 / 0.26)');
    light.addColorStop(1, 'rgb(250 216 130 / 0)');
    dot(ctx, x, y, r * 2, r * 2, light);
    if (painted) { ctx.drawImage(painted, x - r / (2 * REACH), y - r / (2 * REACH), r / REACH, r / REACH); return; }

    // the same star twice: a thin line in its own deep tone, then the body, lightest in the middle where its light comes from
    const inner = r * (1 - SOFT), body = ctx.createRadialGradient(x, y + r * 0.05, r * 0.1, x, y, r);
    body.addColorStop(0, '#fff8dc');
    body.addColorStop(0.45, '#fbe08c');
    body.addColorStop(0.8, '#eebf55');
    body.addColorStop(1, '#d6993c');
    ctx.lineJoin = 'round';
    for (const [color, wide] of [[EDGE, SOFT * 2 + 0.08], [body, SOFT * 2]]) {
        ctx.fillStyle = ctx.strokeStyle = color;
        ctx.lineWidth = r * wide;
        star(ctx, x, y, inner);
        ctx.fill();
        ctx.stroke();
    }

    // every point has a ridge: one side of it in the light, the other in a soft shade
    for (let n = 0; n < 10; n++) {
        const [from, to] = [n, n + 1].map((k) => ({ turn: -Math.PI / 2 + k * Math.PI / 5, far: k % 2 ? r * 0.5 : r * 0.97 }));
        const facing = Math.cos((from.turn + to.turn) / 2 + Math.PI * 0.72) + (n % 2 ? 0.45 : -0.45);
        ctx.fillStyle = facing > 0 ? `rgb(255 250 226 / ${0.32 * Math.min(1, facing)})` : `rgb(158 96 30 / ${0.2 * Math.min(1, -facing)})`;
        ctx.beginPath();
        ctx.moveTo(x, y);
        for (const { turn, far } of [from, to]) ctx.lineTo(x + Math.cos(turn) * far, y + Math.sin(turn) * far);
        ctx.closePath();
        ctx.fill();
    }
    const calm = ctx.createRadialGradient(x, y + r * 0.1, 0, x, y + r * 0.1, r * 0.55); // no ridges behind the face
    calm.addColorStop(0.35, 'rgb(254 238 178 / 0.95)');
    calm.addColorStop(1, 'rgb(254 238 178 / 0)');
    dot(ctx, x, y + r * 0.1, r * 0.55, r * 0.5, calm);

    for (const side of [-1, 1]) {
        const eye = x + side * r * 0.22;
        dot(ctx, eye, y + r * 0.03, r * 0.115, r * 0.155, INK);
        dot(ctx, eye, y + r * 0.08, r * 0.075, r * 0.085, '#8a5a2a');
        dot(ctx, eye - r * 0.035, y - r * 0.035, r * 0.042, r * 0.05, '#ffffff');
    }
    ctx.strokeStyle = INK;
    ctx.lineWidth = r * 0.05;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(x, y + r * 0.2, r * 0.11, Math.PI * 0.15, Math.PI * 0.85);
    ctx.stroke();
}

/** The same on a canvas of its own that nobody else paints on: at once, and anew when its picture has come. */
export function paintFunkel(canvas, x, y, r) {
    const ctx = canvas.getContext('2d'), paint = () => { ctx.clearRect(0, 0, canvas.width, canvas.height); drawFunkel(ctx, x, y, r); };
    paint();
    if (!painted) funkelReady().then(paint);
}
