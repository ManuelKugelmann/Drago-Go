// The river before the painted land, where it comes towards us: level strokes of a brush, the longer and wider the nearer they lie, over a few broad patches of light and of depth.
import { hash } from '../hash.js';

const STROKES = 64, PATCHES = 9;

/** Where the strokes lie between `from` and `to` (px), far ones first: pure. flat(y): how high what lies on the water there is, as a share of its width (eye.js). -> [{ x, y, long, high, tone }]; tone: 0 light, 1 deep, 2 the sky */
export function strokesOn(left, right, from, to, flat) {
    return Array.from({ length: STROKES }, (_, i) => {
        const near = (i + hash(i + 11)) / STROKES, y = from + (to - from) * near, long = (26 + 70 * hash(i + 401)) * (0.7 + 1.5 * near);
        return { x: left + (right - left) * ((i * 0.618 + 0.3 * hash(i + 90)) % 1), y, long, high: Math.max(1.4, long * flat(y) * (0.16 + 0.12 * hash(i + 55))), tone: [0, 1, 1, 2, 0][i % 5] };
    });
}

// One stroke: pointed where the brush is set down, fuller towards its end, its lower edge a little uneven.
function stroke(ctx, { x, y, long, high }, i) {
    const lean = (hash(i + 7) - 0.5) * high;
    ctx.beginPath();
    ctx.moveTo(x - long / 2, y);
    ctx.bezierCurveTo(x - long * 0.2, y - high * 0.6, x + long * 0.3, y - high * 0.7 + lean, x + long / 2, y - high * 0.1);
    ctx.bezierCurveTo(x + long * 0.34, y + high * 0.35, x + long * 0.12, y + high * 0.2, x - long * 0.04, y + high * 0.45 + lean);
    ctx.quadraticCurveTo(x - long * 0.3, y + high * 0.4, x - long / 2, y);
    ctx.fill();
}

/** tones: of light, of depth, of the sky (#rrggbb). left, right, from, to: the piece of water, px; near `from` the strokes begin softly. */
export function paintBrook(ctx, tones, left, right, from, to, flat) {
    ctx.save();
    for (let i = 0; i < PATCHES; i++) {
        const near = (i + 0.5) / PATCHES, y = from + (to - from) * near, wide = (right - left) * (0.22 + 0.2 * hash(i + 31)), x = left + (right - left) * hash(i + 300), high = Math.max(6, wide * flat(y) * 0.5);
        const soft = ctx.createRadialGradient(0, 0, 0, 0, 0, wide);
        for (const [at, clear] of [[0, '3d'], [0.5, '24'], [1, '00']]) soft.addColorStop(at, tones[i % 2] + clear);
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(1, high / wide);
        ctx.fillStyle = soft;
        ctx.fillRect(-wide, -wide, 2 * wide, 2 * wide);
        ctx.restore();
    }
    strokesOn(left, right, from, to, flat).forEach((one, i) => {
        ctx.fillStyle = tones[one.tone];
        ctx.globalAlpha = [0.34, 0.2, 0.22][one.tone] * Math.min(1, (one.y - from) / 30);
        stroke(ctx, one, i);
    });
    ctx.restore();
}
