// The berry a dragon eats, or what it likes best (data/foods.js): the painted one of the home, bitten off bite by bite, in the light of the scene. Its light is laid over it in 2D, it is too small for a
// pass of its own. Without its picture it is drawn as a round one.
import { artPath } from '../../art.js';
import { sizeOf, unpacked } from '../../unpacked.js';
import { FOODS } from '../../data/foods.js';
import { bitesOf, brightestAt } from './berry-light.js';

const TALL = 1.24, SIDE = 96; // the picture is so many times as tall as the berry is wide (leaf and all); px of the scratch canvas
const images = new Map(), asked = new Map(), drawn = new Map();
let scratch = null;

/** Fetches the picture, once; a dragon that may eat asks for it. food: 'berry' or an id of data/foods.js */
export function berryReady(food = 'berry') {
    if (!asked.has(food)) asked.set(food, unpacked(artPath(food === 'berry' ? 'things/berry' : `things/food-${food}`)).then((found) => { images.set(food, found); }, () => { asked.delete(food); }));
    return asked.get(food);
}

/** What of it can be drawn: its painting, or a round one where that did not arrive. */
export function pictureOf(food = 'berry') {
    if (images.get(food)) return images.get(food);
    if (!drawn.has(food)) {
        const canvas = Object.assign(document.createElement('canvas'), { width: SIDE, height: SIDE }), ctx = canvas.getContext('2d');
        ctx.translate(SIDE / 2, SIDE / 2);
        round(ctx, SIDE * 0.46, FOODS[food]?.colour);
        drawn.set(food, canvas);
    }
    return drawn.get(food);
}

function round(ctx, r, colour = '#97303a') {
    const dot = (dx, dy, radius, colour) => { ctx.fillStyle = colour; ctx.beginPath(); ctx.arc(dx * r, dy * r, radius * r, 0, Math.PI * 2); ctx.fill(); };
    dot(0, 0, 1, '#4a1f22');
    dot(0, 0, 0.86, colour);
    dot(-0.3, -0.3, 0.24, 'rgba(255,240,230,0.5)');
}

/** The berry on the scratch canvas, bitten and lit. side: 1 when the dragon that bites stands to its left. */
function picture(size, side, light, food) {
    scratch ??= Object.assign(document.createElement('canvas'), { width: SIDE, height: SIDE });
    const ctx = scratch.getContext('2d'), r = SIDE * 0.38;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = 'source-over';
    ctx.clearRect(0, 0, SIDE, SIDE);
    ctx.translate(SIDE / 2, SIDE * 0.58);
    const image = images.get(food);
    if (image) {
        const [w, h] = sizeOf(image), high = Math.min(2 * r * TALL, (2.4 * r * h) / w), wide = (high * w) / h; // a wide one is not as tall
        ctx.drawImage(image, -wide / 2, r - high, wide, high);
    } else round(ctx, r, FOODS[food]?.colour);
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

/** A soft shade, rx and ry px large. */
export function shadeOn(ctx, x, y, rx, ry, strength) {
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
 * meal: { way, size, food } of motion.js. feet: [x, y] of the dragon, mouth: [x, y], px. side: 1 when it looks right. height: px of the dragon.
 * lit: { sun, lights } of the scene, or null.
 */
export function drawBerry(ctx, { way, size, food = 'berry' }, { feet: [x, floor], mouth: [mouthX, mouthY], side, height, lit }) {
    const r = height * 0.06, out = 1 - way, bx = mouthX + side * height * 0.3 * out, by = mouthY + (floor - r - mouthY) * out - height * 0.22 * Math.sin(Math.PI * way);
    if (out > 0) shadeOn(ctx, bx, floor, r * (1.3 + way), r * 0.35, 0.42 * out);
    else { // it touches the muzzle: its shadow falls on the dragon only
        ctx.save();
        ctx.globalCompositeOperation = 'source-atop';
        shadeOn(ctx, bx - side * 0.25 * r, by + 0.4 * r, 1.5 * r, 1.3 * r, 0.38);
        ctx.restore();
    }
    const drawn = picture(size, side, lit && brightestAt(lit, [(bx - x) / height, (floor - by) / height]), food), scale = r / drawn.r;
    ctx.drawImage(drawn.canvas, bx - (SIDE / 2) * scale, by - SIDE * 0.58 * scale, SIDE * scale, SIDE * scale);
}
