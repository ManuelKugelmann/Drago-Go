// A wagon of the train: what lies on its bed, its painted body, the wheels, the tag. (x, y) is the middle of its wheels on the ground, in CSS px.
import { boardOver, picture } from './art.js';
import { AXLE } from './crossing.js';
import { drawShadow } from './harness.js';
import { drawSupply, heaped } from './supplies.js';
import { TIMBER } from './themes.js';
import { drawTag, tagHalf, tagHigh } from './timber.js';
import { BED_MOST, PIECE, bedPlace } from './train.js';

const TAU = Math.PI * 2;
// The painting (public/art/things/wagon.webp, made by scripts/join-wagon.py), px in it: the middle between the wheels, the ground
// they stand on, how far the axles are apart, the ring of the drawbar, the wall of the bed from its upper edge to the floor.
const PAINTED = { middle: 212, ground: 302, axles: 240, ring: [497, 199], wall: [88, 176] };
const PER_CELL = PAINTED.axles / (2 * AXLE); // px of the painting in a cell
const up = (py) => (PAINTED.ground - py) / PER_CELL;
/** The ring of the drawbar, in cells from the middle of the wheels on the ground (y upwards). */
export const RING = { x: (PAINTED.ring[0] - PAINTED.middle) / PER_CELL, y: up(PAINTED.ring[1]) };
const WALL = { high: up(PAINTED.wall[0]), low: up(PAINTED.wall[1]), half: 1.05 }; // cells
const WHEEL = 0.42; // cells: its radius
const TAG = 12, TAG_LEAST = 8; // px of the writing on the wagon's tag: smaller on a small wagon, so the tag stays inside the wall

function wheel(ctx, x, y, radius, turn) {
    const painted = picture('things/wagon-wheel');
    if (painted) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(turn);
        ctx.drawImage(painted, -radius, -radius, radius * 2, radius * 2);
        ctx.restore();
        return;
    }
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

// Without the painting: a wooden box, and a bar to where the ring is.
function plain(ctx, cell) {
    const half = WALL.half * cell, top = -WALL.high * cell, floor = -WALL.low * cell, painted = picture('kit/board');
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.strokeStyle = TIMBER.line;
    ctx.lineWidth = Math.max(2.5, cell * 0.12);
    ctx.beginPath();
    ctx.moveTo(half * 0.9, floor);
    ctx.lineTo(RING.x * cell, -RING.y * cell);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-half, top);
    ctx.lineTo(half, top);
    ctx.lineTo(half * 0.94, floor);
    ctx.lineTo(-half * 0.94, floor);
    ctx.closePath();
    ctx.lineWidth = 1.8;
    if (painted) { // the painted board of the planks, cut to the box's slant
        ctx.save();
        ctx.clip();
        boardOver(ctx, painted, 60, Math.min(9, (floor - top) / 2 - 1), [-half, top, half * 2, floor - top]);
        ctx.restore();
    } else {
        ctx.fillStyle = TIMBER.main;
        ctx.fill();
    }
    ctx.stroke();
}

/** heap: the kinds of supply that lie on it. tag: what hangs on its wall, how much it holds. turn: how far its wheels have turned. shade: 0..1, its shadow on the ground. */
export function drawWagon(ctx, { x, y, tilt, turn, cell, heap, tag, shade = 1 }) {
    if (shade > 0) drawShadow(ctx, x, y, cell * 1.5, 1 - shade);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-tilt);
    for (let i = Math.min(BED_MOST, heap.length) - 1; i >= 0; i--) { // the upper rows first, the lower ones lie in front of them
        const place = bedPlace(i);
        drawSupply(ctx, heap[i], place.x * cell, -place.y * cell, PIECE * cell * heaped(heap[i]));
    }
    const painted = picture('things/wagon');
    if (painted) ctx.drawImage(painted, (-PAINTED.middle / PER_CELL) * cell, -up(0) * cell, (painted.naturalWidth / PER_CELL) * cell, (painted.naturalHeight / PER_CELL) * cell);
    else plain(ctx, cell);
    wheel(ctx, -AXLE * cell, -WHEEL * cell, WHEEL * cell, turn);
    wheel(ctx, AXLE * cell, -WHEEL * cell, WHEEL * cell, turn);
    if (tag) { // on the wall, where nothing moves when the heap grows
        const tall = (WALL.high - WALL.low) * cell;
        let size = Math.max(TAG_LEAST, Math.min(TAG, tall / tagHigh(1)));
        while (size > TAG_LEAST && tagHalf(ctx, tag, size) > WALL.half * cell * 0.9) size -= 0.5;
        drawTag(ctx, tag, 0, -(WALL.high + WALL.low) * cell * 0.5, size);
    }
    ctx.restore();
}
