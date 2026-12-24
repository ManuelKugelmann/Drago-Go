// The berry a dragon eats: the painted one of the home, bitten off bite by bite, in the light of the scene. Its light is laid over it in 2D, it is too small for a
// pass of its own. Without its picture it is drawn as a round one.
import { artPath } from '../../art.js';
import { unpacked } from '../../unpacked.js';
import { bitesOf, brightestAt } from './berry-light.js';

const TALL = 1.24, SIDE = 96; // the picture is so many times as tall as the berry is wide (leaf and all); px of the scratch canvas
let image = null, asked = null, scratch = null;

/** Fetches the picture, once; a dragon that may eat asks for it. */
export function berryReady() {
    asked ??= unpacked(artPath('things/berry')).then((found) => { image = found; }, () => { asked = null; });
    return asked;
}

function round(ctx, r) {
    const dot = (dx, dy, radius, colour) => { ctx.fillStyle = colour; ctx.beginPath(); ctx.arc(dx * r, dy * r, radius * r, 0, Math.PI * 2); ctx.fill(); };
    dot(0, 0, 1, '#4a1f22');
    dot(0, 0, 0.86, '#c2473f');
    dot(-0.3, -0.3, 0.24, '#eba79c');
}

/** The berry on the scratch canvas, bitten and lit. side: 1 when the dragon that bites stands to its left. */
function picture(size, side, light) {
    scratch ??= Object.assign(document.createElement('canvas'), { width: SIDE, height: SIDE });
    const ctx = scratch.getContext('2d'), r = SIDE * 0.38;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = 'source-over';
    ctx.clearRect(0, 0, SIDE, SIDE);
    ctx.translate(SIDE / 2, SIDE * 0.58);
    if (image) ctx.drawImage(image, -r, r - 2 * r * TALL, 2 * r, 2 * r * TALL);
    else round(ctx, r);
    if (light) {
        const [right, up] = light.way, lay = (mode, dx, dy, reach, colour) => {
            const tone = ctx.createRadialGradient(dx, dy, 0, dx, dy, reach);
            tone.addColorStop(0, `rgba(${colour})`);
            tone.addColorStop(1, `rgba(${colour.replace(/[^,]+$/, '0')})`);
            ctx.globalCompositeOperation = mode;
            ctx.fillStyle = tone;
            ctx.fillRect(-SIDE, -SIDE, 2 * SIDE, 2 * SIDE);
        };
        lay('source-atop', -0.9 * r * right, 0.9 * r * up, 1.5 * r, `40,14,30,${(0.45 * light.strength).toFixed(3)}`); // away from the light
        lay('source-atop', 0.7 * r * right, -0.7 * r * up, 1.1 * r, `${light.color.map((v) => Math.round(255 * Math.min(1, v))).join(',')},${(0.5 * light.strength).toFixed(3)}`);
    }
    for (const [dx, dy, reach] of bitesOf(size)) {
        ctx.globalCompositeOperation = 'source-atop'; // the flesh shows at the edge of a bite
        ctx.fillStyle = '#f0c9a4';
        ctx.beginPath(); ctx.arc(-side * dx * r, dy * r, (reach + 0.13) * r, 0, Math.PI * 2); ctx.fill();
        ctx.globalCompositeOperation = 'destination-out';
        ctx.beginPath(); ctx.arc(-side * dx * r, dy * r, reach * r, 0, Math.PI * 2); ctx.fill();
    }
    return { canvas: scratch, r };
}

function blob(ctx, x, y, rx, ry, strength) {
    const tone = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    tone.addColorStop(0, `rgba(6,8,28,${strength.toFixed(3)})`);
    tone.addColorStop(1, 'rgba(6,8,28,0)');
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(rx, ry);
    ctx.fillStyle = tone;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
}

/**
 * berry: { way, size } of motion.js. feet: [x, y] of the dragon, mouth: [x, y], px. side: 1 when it looks right. height: px of the dragon.
 * lit: { sun, lights } of the scene, or null.
 */
export function drawBerry(ctx, { way, size }, { feet: [x, floor], mouth: [mouthX, mouthY], side, height, lit }) {
    const r = height * 0.06, out = 1 - way, bx = mouthX + side * height * 0.3 * out, by = mouthY + (floor - r - mouthY) * out - height * 0.22 * Math.sin(Math.PI * way);
    if (out > 0) blob(ctx, bx, floor, r * (1.3 + way), r * 0.35, 0.42 * out);
    else { // it touches the muzzle: its shadow falls on the dragon only
        ctx.save();
        ctx.globalCompositeOperation = 'source-atop';
        blob(ctx, bx - side * 0.25 * r, by + 0.4 * r, 1.5 * r, 1.3 * r, 0.38);
        ctx.restore();
    }
    const drawn = picture(size, side, lit && brightestAt(lit, [(bx - x) / height, (floor - by) / height])), scale = r / drawn.r;
    ctx.drawImage(drawn.canvas, bx - (SIDE / 2) * scale, by - SIDE * 0.58 * scale, SIDE * scale, SIDE * scale);
}
