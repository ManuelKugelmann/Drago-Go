// The wagon with the dragon in it. (x, y) is the middle of its wheels on the ground, in CSS px.
import { boardOver, picture } from './art.js';
import { AXLE } from './crossing.js';
import { lineTone } from '../line-tone.js';
import { TIMBER } from './themes.js';

const TAU = Math.PI * 2;
const FEET = 0.86; // where the feet stand in the dragon's square picture (SQUARE in src/dragons/painted/canvas.js)
const FRAMES = 8, SECONDS = 1.3;
export const dragonSize = (cell) => Math.max(62, Math.min(92, cell * 2.9));

function wheel(ctx, x, y, radius, turn) {
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, TAU);
    ctx.fillStyle = TIMBER.dark;
    ctx.fill();
    ctx.lineWidth = 1.8;
    ctx.strokeStyle = TIMBER.line;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x, y, radius * 0.7, 0, TAU);
    ctx.fillStyle = TIMBER.light;
    ctx.fill();
    ctx.beginPath();
    for (let i = 0; i < 3; i++) {
        const dx = Math.cos(turn + (i * Math.PI) / 3) * radius * 0.7, dy = Math.sin(turn + (i * Math.PI) / 3) * radius * 0.7;
        ctx.moveTo(x - dx, y - dy);
        ctx.lineTo(x + dx, y + dy);
    }
    ctx.lineWidth = 2;
    ctx.stroke();
}

function pumpkin(ctx, x, y, size) {
    ctx.fillStyle = '#ef8f35';
    ctx.strokeStyle = lineTone('#b8611c', 0.3);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(x, y, size, size * 0.8, 0, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = '#b8611c';
    ctx.beginPath();
    ctx.ellipse(x, y, size * 0.45, size * 0.8, 0, 0, TAU);
    ctx.stroke();
    ctx.fillStyle = '#6b9440';
    ctx.fillRect(x - 1.5, y - size * 0.8 - 5, 3.5, 6);
}

function berries(ctx, x, y, size) {
    ctx.strokeStyle = lineTone('#b32a40');
    ctx.lineWidth = 1.2;
    for (let i = 0; i < 6; i++) {
        ctx.fillStyle = i % 2 ? '#d8434e' : '#b32a40';
        ctx.beginPath();
        ctx.arc(x + ((i % 3) - 1) * size * 0.62, y - (i > 2 ? size * 0.5 : 0), size * 0.42, 0, TAU);
        ctx.fill();
        ctx.stroke();
    }
}

/** strip: from dragonStripSteps. cart: how heavy the load is. seconds: for the wheels and the dragon. */
export function drawWagon(ctx, { x, y, tilt, turn, cell, cart, strip, seconds, hop = 0 }) {
    const radius = cell * 0.42, floor = -radius * 1.5, tall = cell * 0.8, half = Math.max(27, cell * 1.1);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-tilt);
    if (cart > 1) {
        pumpkin(ctx, -half * 0.66, floor - tall * 0.95, cell * 0.44);
        pumpkin(ctx, half * 0.74, floor - tall * 0.85, cell * 0.36);
    } else berries(ctx, -half * 0.64, floor - tall * 0.92, cell * 0.42);
    const size = dragonSize(cell), steps = strip.canvas, wide = steps.width / FRAMES;
    const frame = Math.floor((seconds / SECONDS) * FRAMES) % FRAMES;
    ctx.drawImage(steps, frame * wide, 0, wide, steps.height, -size * 0.46, floor - tall * 0.42 - size * FEET - hop, size, size);
    // the wooden box in front of its feet
    ctx.beginPath();
    ctx.moveTo(-half, floor - tall);
    ctx.lineTo(half, floor - tall);
    ctx.lineTo(half * 0.9, floor);
    ctx.lineTo(-half * 0.9, floor);
    ctx.closePath();
    const painted = picture('kit/board');
    ctx.lineJoin = 'round';
    ctx.lineWidth = 1.8;
    ctx.strokeStyle = TIMBER.line;
    if (painted) { // the painted board of the planks, cut to the box's slant
        ctx.save();
        ctx.clip();
        boardOver(ctx, painted, 60, Math.min(9, tall / 2 - 1), [-half, floor - tall, half * 2, tall]);
        ctx.restore();
        ctx.stroke();
    } else {
        ctx.fillStyle = TIMBER.main;
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = TIMBER.light;
        ctx.fillRect(-half * 0.95, floor - tall + 2.5, half * 1.9, tall * 0.24);
    }
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    if (!painted) {
        ctx.moveTo(-half * 0.94, floor - tall * 0.5);
        ctx.lineTo(half * 0.94, floor - tall * 0.5);
    }
    ctx.moveTo(-half * 0.33, floor - tall);
    ctx.lineTo(-half * 0.31, floor);
    ctx.moveTo(half * 0.33, floor - tall);
    ctx.lineTo(half * 0.31, floor);
    ctx.stroke();
    wheel(ctx, -AXLE * cell, -radius, radius, turn);
    wheel(ctx, AXLE * cell, -radius, radius, turn);
    ctx.restore();
}
