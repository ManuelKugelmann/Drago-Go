// The ends of a tail, drawn: x along the tail from shortly before its painted end, y across it, px of a cell. The skin of the tail runs up into every one of them.
import { INK, css, mix, stroke } from '../heads/brush.js';

const PALE = [255, 250, 238];

function smooth(ctx, points) { // [x, y] or [x, y, a bend on the way there: x, y]
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    for (const [x, y, ...bend] of points.slice(1)) if (bend.length === 4) ctx.bezierCurveTo(...bend, x, y); else if (bend.length) ctx.quadraticCurveTo(...bend, x, y); else ctx.lineTo(x, y);
}
const mirrored = (points) => points.map((point) => point.map((v, k) => (k % 2 ? -v : v)));

/** Fills a shape from skin at the tail to its own colours, darker on the lower side; its outline fades into that of the tail. */
function solid(ctx, points, { skin, shade, dark, tip, light }, { from, long, wide, ink }) {
    const tone = ctx.createLinearGradient(-14, 0, long, 0), at = (x) => Math.max(0, Math.min(1, (x + 14) / (long + 14)));
    for (const [x, colour, alpha = 1] of [[-14, skin, 0], [6, skin], [Math.max(from, 9), mix(skin, dark, 0.3)], [from + 9, mix(dark, tip, 0.45)], [(from + long) / 2 + 6, tip], [long, light]]) tone.addColorStop(at(x), css(colour, alpha));
    smooth(ctx, points);
    ctx.fillStyle = tone;
    ctx.fill();
    ctx.save();
    ctx.clip();
    const under = ctx.createLinearGradient(0, -wide / 2, 0, wide / 2);
    for (const [t, colour, alpha] of [[0, PALE, 0.3], [0.2, PALE, 0.2], [0.42, PALE, 0], [0.56, dark, 0], [0.68, dark, 0.35], [1, mix(dark, INK, 0.35), 0.62]]) under.addColorStop(t, css(colour, alpha));
    ctx.fillStyle = under;
    ctx.fillRect(0, -wide, long + 8, 2 * wide);
    const glow = ctx.createRadialGradient(long * 0.55, -wide * 0.2, 2, long * 0.55, -wide * 0.2, wide * 0.42); // a dull shine, as on the painted horns
    glow.addColorStop(0, css(mix(light, PALE, 0.4), 0.42));
    glow.addColorStop(1, css(light, 0));
    ctx.fillStyle = glow;
    ctx.fillRect(0, -wide, long + 8, 2 * wide);
    const edge = ctx.createLinearGradient(-14, 0, 14, 0);
    edge.addColorStop(0, css(shade, 0));
    edge.addColorStop(1, css(shade, 0.4));
    ctx.fillStyle = edge;
    ctx.fillRect(-14, wide * 0.06, 28, wide);
    ctx.restore();
    return () => {
        const rim = ctx.createLinearGradient(3, 0, 15, 0);
        rim.addColorStop(0, css(INK, 0));
        rim.addColorStop(1, css(INK));
        smooth(ctx, points);
        stroke(ctx, rim, ink);
    };
}

const line = (ctx, points, colour, wide) => { smooth(ctx, points); stroke(ctx, colour, wide); };

export const TIPS = {
    /** The arrow head of old pictures, soft and broad. */
    spade(ctx, half, colours, how) {
        const { long, wide, ink } = how, w = wide / 2, side = [[-14, -half], [16, -half * 0.62, 6, -half * 0.95], [9, -w, 19, -half * 0.8, 17, -w * 0.7], [long, 0, 38, -w * 1.02, 60, -w * 0.42]];
        const outline = solid(ctx, [...side, ...back(side)], colours, { ...how, from: 14 }), dark = css(colours.dark, 0.6);
        line(ctx, [[18, 0], [long - 12, 0, long / 2, -2]], dark, ink * 0.9);
        for (const s of [-1, 1]) for (const [x, far] of [[26, 0.62], [42, 0.42]]) line(ctx, [[x + 8, s * 1.5], [x - 4, s * w * far, x + 5, s * w * far * 0.6]], dark, ink * 0.55);
        outline();
    },
    /** A fin that opens like a fan: soft rays with skin between them. */
    fan(ctx, half, colours, how) {
        const { long, wide, ink } = how, w = wide / 2, rays = [-1, -0.56, 0, 0.56, 1].map((s) => [Math.sqrt(1 - (0.8 * s) ** 2) * (long - 8) + 4, s * w]), between = (a, b) => [(a[0] + b[0]) / 2 - 11, (a[1] + b[1]) / 2];
        const points = [[-14, -half], [12, -half * 0.75, 2, -half * 0.95], [...rays[0], 20, -w * 0.72], ...rays.slice(1).map((ray, i) => [...ray, ...between(rays[i], ray)]), [12, half * 0.75, 20, w * 0.72], [-14, half, 2, half * 0.95]];
        const outline = solid(ctx, points, colours, { ...how, from: 16 });
        for (const [x, y] of rays.slice(1, -1)) {
            line(ctx, [[10, y * 0.12], [x - 2, y, x * 0.55, y * 0.42]], css(mix(colours.skin, colours.dark, 0.7), 0.9), ink * 1.25);
            line(ctx, [[14, y * 0.12 - 1.4], [x - 8, y - 1.6, x * 0.55, y * 0.42 - 1.5]], css(PALE, 0.28), ink * 0.6);
        }
        outline();
    },
    /** A round, heavy end with blunt knobs. */
    club(ctx, half, colours, how) {
        const { long, wide, ink } = how, w = wide / 2 - 7, middle = long - w - 13, knob = (x, y, r) => {
            ctx.beginPath();
            ctx.arc(x, y, r, 0, Math.PI * 2);
            const tone = ctx.createRadialGradient(x - r * 0.3, y - r * 0.4, r * 0.1, x, y, r);
            tone.addColorStop(0, css(colours.light));
            tone.addColorStop(1, css(mix(colours.tip, colours.dark, 0.45)));
            ctx.fillStyle = tone;
            ctx.fill();
            stroke(ctx, css(INK), ink);
        };
        for (const turn of [-100, -50, 0, 50, 100]) knob(middle + Math.cos((turn * Math.PI) / 180) * (w + 3), Math.sin((turn * Math.PI) / 180) * w, 8.5);
        const side = [[-14, -half], [14, -half * 0.8, 4, -half], [middle, -w, 20, -w, middle - 12, -w], [middle + w + 2, 0, middle + w * 0.6, -w, middle + w + 2, -w * 0.58]], outline = solid(ctx, [...side, ...back(side)], colours, { ...how, from: 14 });
        for (const [x, y, r] of [[-6, -9, 6], [9, -5, 6.5], [1, 9, 6], [14, 10, 4.5], [-13, 4, 5]]) { ctx.beginPath(); ctx.ellipse(middle + x, y, r, r * 0.8, 0, 0, Math.PI * 2); ctx.fillStyle = css(colours.light, 0.35); ctx.fill(); stroke(ctx, css(colours.dark, 0.55), ink * 0.55); }
        outline();
    },
    /** Long soft hair, like at the tail of a lion. */
    tuft(ctx, half, colours, how) {
        const { long, wide, ink } = how, w = wide / 2, u = long / 92, at = (points) => points.map((point) => point.map((v, k) => (k % 2 ? v * w : v * u)));
        const foot = half / w, locks = at([[42, -0.95, 18, -0.95, 30, -1.04], [66, -1, 52, -0.92, 60, -0.93], [57, -0.6, 64, -0.8], [86, -0.62, 70, -0.56, 80, -0.55], [73, -0.24, 83, -0.38], [92, -0.12, 82, -0.18], [72, 0.2, 88, 0.12], [84, 0.5, 78, 0.38], [59, 0.55, 74, 0.62], [64, 0.92, 60, 0.76], [38, 0.82, 50, 0.98]]);
        const outline = solid(ctx, [[-14, -half], [10 * u, -foot * 0.85 * w, 0, -half], ...locks, [10 * u, foot * 0.85 * w, 26 * u, w * 0.74, 18 * u, w * 0.6], [-14, half, 0, half]], colours, { ...how, from: 6 });
        for (const [x, y, bx, by, cx, cy] of [[56, -0.88, 24, -0.5, 40, -0.86], [54, -0.58, 24, -0.36, 40, -0.6], [76, -0.5, 30, -0.22, 54, -0.46], [70, -0.2, 32, -0.1, 52, -0.26], [82, -0.06, 34, 0.06, 58, 0], [68, 0.22, 32, 0.16, 50, 0.26], [74, 0.42, 30, 0.3, 52, 0.46], [54, 0.58, 24, 0.36, 38, 0.6]]) line(ctx, [[12, by * half * 0.8], [x * u, y * w, bx * u, by * w, cx * u, cy * w]], css(colours.dark, 0.55), ink * 0.6);
        for (const [x, y, bx, by] of [[60, -0.72, 34, -0.62], [78, -0.34, 50, -0.34]]) line(ctx, [[26 * u, y * 0.4 * w], [x * u, y * w, bx * u, by * w]], css(PALE, 0.4), ink * 0.8);
        outline();
    },
};

// The other side of a shape, from its end back to the tail.
function back(side) {
    const other = mirrored(side);
    return other.slice(0, -1).toReversed().map(([x, y], i) => { const bend = other.at(-1 - i).slice(2); return [x, y, ...bend.slice(2), ...bend.slice(0, 2)]; });
}
