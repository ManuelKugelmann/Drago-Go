// What the gates of the flight are made of, drawn by code in metres: trunks with bark and ivy, arches of bent willow rods, cloth wound round them.
// The light comes from the upper left; nothing has an outline, things end in their own shade.
import { mixed } from './art.js';

const TAU = Math.PI * 2;
const BARK = { dark: '#5b4334', wood: '#8d6b4d', light: '#c3a27c' };
const chance = (n) => { const v = Math.sin(n * 12.9898 + 4.1) * 43758.5453; return v - Math.floor(v); }; // always the same picture

function line(ctx, points, wide, color) {
    ctx.strokeStyle = color;
    ctx.lineWidth = wide;
    ctx.beginPath();
    points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.stroke();
}
function shape(ctx, points, color, soft = 0) {
    ctx.fillStyle = color;
    ctx.beginPath();
    points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.closePath();
    ctx.fill();
    if (soft) { ctx.strokeStyle = color; ctx.lineWidth = soft; ctx.stroke(); } // round corners
}
const steps = (count) => Array.from({ length: count + 1 }, (_, i) => i / count);

/** A trunk that stands at x, so tall, with ivy round it. leaf: [in the shade, in the light]. */
export function trunk(ctx, x, tall, leaf) {
    const seed = Math.round(x * 7) + 40, bend = (t) => x + 0.05 * Math.sin(t * 5 + seed), half = (t) => 0.23 - 0.05 * t + 0.14 * Math.max(0, 1 - t * 9) ** 2;
    const foot = ctx.createRadialGradient(x + 0.15, -0.14, 0, x + 0.15, -0.14, 1); // it stands on the way: a soft shadow at its foot
    foot.addColorStop(0, 'rgb(40 30 50 / 0.4)');
    foot.addColorStop(1, 'rgb(40 30 50 / 0)');
    ctx.save();
    ctx.translate(0, -0.14);
    ctx.scale(1, 0.24);
    ctx.translate(0, 0.14);
    ctx.fillStyle = foot;
    ctx.fillRect(x - 1, -1.2, 2.3, 2.1);
    ctx.restore();
    const up = steps(16), y = (t) => -0.12 - t * (tall - 0.12);
    const round = ctx.createLinearGradient(x - 0.25, 0, x + 0.25, 0);
    round.addColorStop(0, BARK.wood);
    round.addColorStop(0.3, BARK.light);
    round.addColorStop(0.62, BARK.wood);
    round.addColorStop(1, BARK.dark);
    shape(ctx, [...up.map((t) => [bend(t) - half(t), y(t)]), ...up.toReversed().map((t) => [bend(t) + half(t), y(t)])], round);
    for (let i = 0; i < 34; i++) { // bark: short strokes along the trunk
        const t = chance(seed + i) * 0.94, side = chance(seed + i * 3.7) * 1.7 - 0.85, long = 0.03 + 0.07 * chance(seed + i * 5.1);
        ctx.globalAlpha = 0.5;
        line(ctx, [0, 0.5, 1].map((s) => [bend(t + s * long) + side * half(t + s * long), y(t + s * long)]), 0.03 + 0.03 * chance(i), i % 3 ? BARK.dark : BARK.light);
    }
    ctx.globalAlpha = 1;
    const vine = (t) => [bend(t) + 0.25 * Math.sin(t * 15 + seed), y(t)];
    line(ctx, steps(40).map((s) => vine(s * 0.9)), 0.05, mixed(leaf[0], BARK.dark, 0.5));
    for (let i = 0; i < 40; i++) {
        if (chance(seed + i * 6.3) < 0.22) continue;
        const t = 0.02 + 0.88 * (i / 40), [vx, vy] = vine(t), out = i % 2 ? 1 : -1, size = 0.1 + 0.08 * chance(seed + i * 2.3);
        ctx.fillStyle = mixed(leaf[0], leaf[1], chance(seed + i * 9.1) * (out < 0 ? 1 : 0.55));
        ctx.beginPath();
        ctx.ellipse(vx + out * size * 0.8, vy - 0.03, size, size * 0.55, out * 0.5 + chance(i) - 0.5, 0, TAU);
        ctx.fill();
    }
}

/** An arch from (x - half) to (x + half): it springs from the trunks at height `from` and is highest at `top`. colors: [cloth, light, dark]. */
export function withy(ctx, x, half, from, top, colors) {
    const [color, light, dark] = colors, seed = Math.round(x * 5) + 80;
    const at = (t) => { const a = Math.PI * (1 - t); return [x + half * Math.cos(a), -from - (top - from - 0.24) * Math.sin(a) ** 0.82]; };
    const across = (t) => { const [ax, ay] = at(Math.max(0, t - 0.01)), [bx, by] = at(Math.min(1, t + 0.01)), long = Math.hypot(bx - ax, by - ay) || 1; return [(by - ay) / long, -(bx - ax) / long]; }; // points outwards
    const beside = (t, off) => { const [px, py] = at(t), [nx, ny] = across(t); return [px + nx * off, py + ny * off]; };
    const bright = (t) => { const [nx, ny] = across(t); return Math.max(0, Math.min(1, 0.5 - 0.35 * nx - 0.35 * ny)); };
    for (const [phase, tone] of [[2.1, BARK.dark], [4.2, BARK.wood], [0, BARK.light]]) { // three rods twisted round each other
        const rod = steps(48).map((t) => beside(t, 0.13 * Math.sin(t * 24 + phase)));
        line(ctx, rod, 0.17, mixed(tone, BARK.dark, 0.35));
        line(ctx, rod.map(([px, py]) => [px - 0.02, py - 0.03]), 0.1, tone);
    }
    const winds = Math.round((half + top - from) * 5.2), wide = 1.02 / winds;
    for (let i = 0; i < winds; i++) { // the cloth lies slanting round the rods, every turn half over the one before; here and there the wood looks out
        if (chance(seed + i * 3.3) < 0.16) continue;
        const t = 0.03 + (i / winds) * 0.92, slant = wide * 0.5, thick = 0.21 + 0.05 * chance(seed + i), lit = bright(t + wide / 2);
        const edge = (s, off) => beside(Math.min(1, t + s + (off > 0 ? slant : 0)), off * thick);
        shape(ctx, [edge(0, 1), edge(wide / 2, 1.1), edge(wide, 1), edge(wide, 0), edge(wide, -1), edge(wide / 2, -1.06), edge(0, -1), edge(0, 0)], mixed(dark, color, 0.5 + 0.5 * lit), 0.09);
        shape(ctx, [edge(wide * 0.15, 0.95), edge(wide * 0.75, 1), edge(wide * 0.8, 0.1), edge(wide * 0.25, 0.05)], mixed(color, light, 0.08 + 0.34 * lit * chance(seed + i * 7.7)), 0.05);
        ctx.globalAlpha = 0.4;
        line(ctx, [edge(0, 1), edge(0, 0), edge(0, -1)], 0.045, dark); // the fold
        ctx.globalAlpha = 1;
    }
    for (const side of [0, 1]) { // the ends of the cloth hang down inside
        const [kx, ky] = at(side ? 0.95 : 0.05), inwards = side ? -1 : 1, long = 0.85 + 0.35 * chance(seed + side * 11);
        const hang = (s, off) => [kx + inwards * (0.12 + off + 0.12 * Math.sin(s * 5 + side * 2)), ky + s * long];
        const tail = steps(8);
        shape(ctx, [...tail.map((s) => hang(s, 0)), hang(0.9, 0.16), ...tail.toReversed().map((s) => hang(s, 0.2 + 0.08 * s))], mixed(dark, color, side ? 0.5 : 0.85));
        line(ctx, tail.map((s) => hang(s * 0.92, 0.1 + 0.03 * s)), 0.04, mixed(color, light, side ? 0.15 : 0.5));
    }
}

/** The cloth between the two trunks at the end of the way, `half` to either side, its middle at height `y`; the word is written by who hangs it up. */
export function banner(ctx, half, y, tall, [color, , dark]) {
    const edge = (u, v) => [u * half, -y + v * tall / 2 + 0.55 * (1 - u * u) + 0.06 * Math.sin(u * 17 + v)];
    const along = steps(40).map((s) => s * 2 - 1), strip = (from, to, paint) => shape(ctx, [...along.map((u) => edge(u, from)), ...along.toReversed().map((u) => edge(u, to))], paint);
    const linen = ctx.createLinearGradient(0, -y - tall / 2, 0, -y + tall);
    linen.addColorStop(0, '#f6ecd4');
    linen.addColorStop(1, '#dfcda8');
    strip(-1, 1, linen);
    strip(-0.86, -0.66, color);
    strip(0.66, 0.86, color);
    for (let i = 0; i < 15; i++) { // folds, more of them near the trunks
        const u = (i % 2 ? 1 : -1) * (0.98 - 0.8 * (i / 15) ** 1.5), lean = -0.05 * Math.sign(u);
        ctx.globalAlpha = 0.16;
        line(ctx, steps(6).map((s) => edge(u + lean * s, s * 1.9 - 0.95)), 0.05 + 0.1 * chance(i + 3), i % 3 ? dark : '#fffaf0');
    }
    ctx.globalAlpha = 1;
    for (const u of [-1, 1]) for (const v of [-0.9, 0.9]) { const [bx, by] = edge(u * 0.985, v); line(ctx, [[bx, by], [bx + u * 0.4, by - 0.06]], 0.07, '#c9b48c'); }
}
