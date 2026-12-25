// The wagon with the dragon in it. (x, y) is the middle of its wheels on the ground, in CSS px.
import { boardOver, picture } from './art.js';
import { AXLE } from './crossing.js';
import { lineTone } from '../line-tone.js';
import { INK, TIMBER } from './themes.js';
import { FONT } from './timber.js';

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

// The pumpkins lie on the bed behind the dragon's back, in rows of three, in front of its tail: they are what the child worked out.
const ACROSS = 3, PUMPKIN = 0.21; // a pumpkin's half width, in halves of the wagon
export const HEAP_MOST = 9;

/** A pumpkin around (x, y), `size` px wide to each side. */
export function drawPumpkin(ctx, x, y, size) {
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

// A tied sack with what is in it written on it.
function drawSack(ctx, x, y, size, text) {
    ctx.fillStyle = '#c9a877';
    ctx.strokeStyle = lineTone('#7d5c36', 0.3);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x - size * 0.34, y - size * 1.05);
    ctx.quadraticCurveTo(x - size * 1.25, y - size * 0.2, x - size * 0.8, y + size * 0.8);
    ctx.lineTo(x + size * 0.8, y + size * 0.8);
    ctx.quadraticCurveTo(x + size * 1.25, y - size * 0.2, x + size * 0.34, y - size * 1.05);
    ctx.lineTo(x + size * 0.5, y - size * 1.5);
    ctx.lineTo(x - size * 0.5, y - size * 1.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - size * 0.36, y - size * 1.05);
    ctx.lineTo(x + size * 0.36, y - size * 1.05);
    ctx.stroke();
    if (text.length > 2) return; // a number word is wider than the sack: the dragon and the board say it
    ctx.font = `800 ${Math.max(9, size * 1.15)}px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = INK;
    ctx.fillText(text, x, y);
}

/** strip: from dragonStripSteps. load: how many pumpkins lie in it. sack: what a sack beside them says, if there is one. seconds: for the wheels and the dragon. */
export function drawWagon(ctx, { x, y, tilt, turn, cell, load, sack, strip, seconds, hop = 0 }) {
    const radius = cell * 0.42, floor = -radius * 1.5, tall = cell * 0.8, half = Math.max(27, cell * 1.1);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-tilt);
    const size = dragonSize(cell), steps = strip.canvas, wide = steps.width / FRAMES;
    const frame = Math.floor((seconds / SECONDS) * FRAMES) % FRAMES;
    ctx.drawImage(steps, frame * wide, 0, wide, steps.height, -size * 0.46, floor - tall * 0.42 - size * FEET - hop, size, size);
    const first = sack ? 1 : 0; // the sack takes the first place
    for (let i = Math.min(HEAP_MOST, load + first) - 1; i >= first; i--) { // the upper rows first, the lower ones lie in front of them
        const row = Math.floor(i / ACROSS), size = half * PUMPKIN;
        drawPumpkin(ctx, half * (-0.76 + (i % ACROSS) * 0.39 + (row % 2) * 0.19), floor - tall - size * (0.3 + row * 1.2), size);
    }
    if (sack) drawSack(ctx, -half * 0.74, floor - tall - half * PUMPKIN * 0.55, half * PUMPKIN * 1.35, sack);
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
