// The wagon with the dragon in it. (x, y) is the middle of its wheels on the ground, in CSS px.
import { boardOver, picture } from './art.js';
import { AXLE } from './crossing.js';
import { drawSupply } from './supplies.js';
import { TIMBER } from './themes.js';
import { drawTag, tagHalf, tagHigh } from './timber.js';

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

// The supplies lie on the bed behind the dragon's back, in rows of three, in front of its tail.
const ACROSS = 3, SUPPLY = 0.3; // a supply's half width, in halves of the wagon
export const HEAP_MOST = 9;
const HEAPED = { hay: 1.3 }; // a bale of hay lies a third larger in the heap: so small, it is told from the planks by that
const TAG = 12, TAG_LEAST = 8; // px of the writing on the wagon's tag: smaller on a small wagon, so the tag stays inside the box

/** strip: from dragonStripSteps. heap: the kinds of supply that lie in it. tag: what hangs on its box, how much it holds. seconds: for the wheels and the dragon. */
export function drawWagon(ctx, { x, y, tilt, turn, cell, heap, tag, strip, seconds, hop = 0 }) {
    const radius = cell * 0.42, floor = -radius * 1.5, tall = cell * 0.8, half = Math.max(27, cell * 1.1);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-tilt);
    const size = dragonSize(cell), steps = strip.canvas, wide = steps.width / FRAMES;
    const frame = Math.floor((seconds / SECONDS) * FRAMES) % FRAMES;
    ctx.drawImage(steps, frame * wide, 0, wide, steps.height, -size * 0.46, floor - tall * 0.42 - size * FEET - hop, size, size);
    for (let i = Math.min(HEAP_MOST, heap.length) - 1; i >= 0; i--) { // the upper rows first, the lower ones lie in front of them
        const row = Math.floor(i / ACROSS), size = half * SUPPLY;
        drawSupply(ctx, heap[i], half * (-0.74 + (i % ACROSS) * 0.4 + (row % 2) * 0.2), floor - tall - size * (0.35 + row * 1.15), size * (HEAPED[heap[i]] ?? 1));
    }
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
    if (tag) { // on the box, where nothing moves when the heap grows
        let size = Math.max(TAG_LEAST, Math.min(TAG, tall / tagHigh(1)));
        while (size > TAG_LEAST && tagHalf(ctx, tag, size) > half * 0.9) size -= 0.5;
        drawTag(ctx, tag, 0, floor - tall * 0.5, size);
    }
    ctx.restore();
}
