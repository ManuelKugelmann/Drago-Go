// A plate grown on the skull: rows of flat scales, horn on the crown and skin again at the lower edge.
import { INK, css, mix, onHead, stroke } from './brush.js';

const ROWS = 3;
const hold = (t) => Math.sin(Math.PI * Math.min(1, Math.max(0, t))) ** 0.5; // it runs out towards both ends

export function cap(ctx, head, { from, to, deep }, { skin, shade, dark, horn: mid, light }, ink) {
    const { wide } = head, place = (t, inside) => head.spot(from + (to - from) * Math.min(1, Math.max(0, t)), inside * hold(t)).at, rise = 0.022;
    onHead(ctx, head, () => {
        for (const [thick, alpha] of [[0.16, 0.14], [0.1, 0.16], [0.05, 0.2]]) {
            ctx.beginPath();
            for (let t = 0.05; t <= 0.96; t += 0.05) ctx.lineTo(...place(t, deep * 1.02));
            stroke(ctx, css(mix(shade, INK, 0.2), alpha), wide * thick);
        }
    });
    for (let row = ROWS; row >= 0; row--) {
        const count = 6 + (row % 2), low = row / ROWS;
        for (let k = 0; k < count; k++) {
            const uneven = 1 + 0.09 * Math.sin(k * 2.7 + row * 1.9), t0 = k / count, t1 = (k + 1) / count, t = (t0 + t1) / 2, end = deep * (low * 0.84 + 0.22) * uneven, start = row ? deep * (low - 0.4) : -rise, middle = start + (end - start) * 0.5;
            const colour = mix(mix(mix(mid, light, 0.25), mid, low), skin, Math.max(0, low - 0.3) * 1.35), [ax, ay] = place(t, start), [bx, by] = place(t, end), tone = ctx.createLinearGradient(ax, ay, bx, by);
            ctx.beginPath();
            ctx.moveTo(...place(t0, middle));
            ctx.quadraticCurveTo(...place(t0 + 0.012, start), ...place(t, start));
            ctx.quadraticCurveTo(...place(t1 - 0.012, start), ...place(t1, middle));
            ctx.quadraticCurveTo(...place(t1 - 0.004, end * 0.97), ...place(t, end));
            ctx.quadraticCurveTo(...place(t0 + 0.004, end * 0.97), ...place(t0, middle));
            ctx.closePath();
            for (const [s, c] of [[0, mix(colour, row ? dark : mid, 0.4 * (1 - low))], [0.55, colour], [1, mix(colour, light, 0.35)]]) tone.addColorStop(s, css(c));
            ctx.fillStyle = tone;
            ctx.fill();
            stroke(ctx, css(mix(mix(dark, INK, 0.5), shade, low), 0.95 - 0.45 * low), ink * (0.75 - 0.25 * low));
        }
    }
    ctx.beginPath();
    for (let t = 0.01; t <= 0.995; t += 0.02) ctx.lineTo(...place(t, -rise));
    stroke(ctx, css(INK), ink);
}
