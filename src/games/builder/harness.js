// The dragon in its harness: its moving picture, the collar on its chest, the rope to the wagon's ring, its shadow on the ground. All in CSS px.
import { picture } from './art.js';
import { DECK_FLAT } from './eye.js';

const FEET = 0.86; // where the feet stand in the dragon's square picture (SQUARE in src/dragons/painted/canvas.js)
export const dragonSize = (cell) => Math.max(50, Math.min(92, cell * 2.9));

// Where the collar sits in the square picture of a grown dragon, by what it does: its middle, and how wide it is. On the chest, never on the throat.
// A younger one is smaller in its picture and stands on the same spot: everything lies nearer to its feet by `tall`.
// A dragon that comes from its 3D form says itself where its chest is, in every picture (strip.chests): then that counts.
const CHEST = { stand: { x: 0.585, y: 0.6, wide: 0.19 }, walk: { x: 0.62, y: 0.6, wide: 0.19 }, fly: { x: 0.645, y: 0.64, wide: 0.18 } };
const COLLAR_RING = { x: 0.28, y: 0.72 }; // the ring in the collar's picture (public/art/things/wagon-collar.webp), shares of it
const ROPE = { dark: '#5d4126', light: '#c9a877' };

const SHADOW_LEAST = 2.5; // px a shadow is high at the least: the eye is nearly at the height of the ground it lies on (eye.js)

/** A soft shadow on the ground at (x, y), `wide` px to each side. lift: 0 it stands there, 1 it is high above: smaller and paler. */
export function drawShadow(ctx, x, y, wide, lift = 0) {
    const share = 1 - 0.55 * lift;
    ctx.fillStyle = `rgb(32 22 14 / ${(0.26 * (1 - 0.7 * lift)).toFixed(3)})`;
    ctx.beginPath();
    ctx.ellipse(x, y, wide * share, Math.max(SHADOW_LEAST, wide * DECK_FLAT * share), 0, 0, Math.PI * 2);
    ctx.fill();
}

// The corner of its picture; while it stands, on whole px: so the picture is as sharp as it was painted.
function corner(dragon) {
    const left = dragon.x - dragon.size / 2, top = dragon.y - dragon.size * FEET - dragon.hop;
    return dragon.gait === 'stand' ? { left: Math.round(left), top: Math.round(top) } : { left, top };
}

/**
 * dragon: { x, y: its feet, size, tall: how tall it is beside a grown one, hop: px it is up in a jump, gait: 'stand' | 'walk' | 'fly' }. strip: of dragonStripSteps for
 * that gait. turn: 0..1 through the strip's round. -> where its chest is in this picture, [x, y] as shares of the square, if the strip knows.
 */
export function drawDragon(ctx, dragon, strip, turn) {
    const { frames, canvas } = strip, wide = canvas.width / frames, frame = Math.floor(turn * frames) % frames, { left, top } = corner(dragon);
    ctx.drawImage(canvas, frame * wide, 0, wide, canvas.height, left, top, dragon.size, dragon.size);
    return strip.chests?.[frame] ?? null;
}

/**
 * The collar, and the rope from it to the wagon's ring at `ring` { x, y }. pull: 1 the rope is tight, 0 it hangs. floor: px, lower
 * than this it does not hang. known: where the chest is in the picture shown (of drawDragon), or null.
 */
export function drawHarness(ctx, dragon, ring, pull, floor, known = null) {
    const { left, top } = corner(dragon), chest = CHEST[dragon.gait] ?? CHEST.stand, { tall, size } = dragon, wide = chest.wide * size * tall, high = wide * 0.7;
    const [cx, cy] = known ?? [0.5 + (chest.x - 0.5) * tall, FEET + (chest.y - FEET) * tall];
    const x = left + cx * size - wide / 2, y = top + cy * size - high / 2;
    const end = { x: x + COLLAR_RING.x * wide, y: y + COLLAR_RING.y * high }, far = Math.hypot(end.x - ring.x, end.y - ring.y);
    const hangs = Math.min(floor, (ring.y + end.y) / 2 + far * (0.06 + 0.34 * (1 - pull)));
    const thick = Math.max(1.2, size * 0.017);
    ctx.lineCap = 'round';
    for (const [colour, width] of [[ROPE.dark, thick + 1], [ROPE.light, thick]]) {
        ctx.strokeStyle = colour;
        ctx.lineWidth = width;
        ctx.beginPath();
        ctx.moveTo(ring.x, ring.y);
        ctx.quadraticCurveTo((ring.x + end.x) / 2, 2 * hangs - (ring.y + end.y) / 2, end.x, end.y);
        ctx.stroke();
    }
    const painted = picture('things/wagon-collar');
    if (painted) return ctx.drawImage(painted, x, y, wide, high);
    ctx.strokeStyle = '#7a4a2c'; // without the picture: a leather band round the chest
    ctx.lineWidth = Math.max(2.5, wide * 0.16);
    ctx.beginPath();
    ctx.arc(x + wide / 2, y, wide * 0.42, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
}
