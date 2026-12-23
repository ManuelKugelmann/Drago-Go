// A frill of skin between bony rays, standing up behind the skull.
import { INK, css, mix, stroke, way } from './brush.js';
import { horn } from './horn.js';

const RAYS = 7;

export function shield(ctx, head, { from, to, deep, long, lean, behind }, colours, ink) {
    const { skin, shade, dark, horn: mid, light } = colours, { wide } = head;
    const rays = Array.from({ length: RAYS }, (_, k) => {
        const t = k / (RAYS - 1), { at: [x, y], out } = head.spot(from + (to - from) * t, deep), turn = out + lean, far = wide * long * (0.5 + 0.5 * Math.sin(Math.PI * (0.1 + 0.72 * t))), [dx, dy] = way(turn);
        return { root: [x, y], turn, far, on: (share) => [x + dx * far * share, y + dy * far * share] };
    });
    const edge = () => rays.forEach((ray, k) => { if (k) { const [a, b] = [rays[k - 1].on(1), ray.on(1)], [c, d] = [rays[k - 1].on(0.8), ray.on(0.8)]; ctx.quadraticCurveTo((c[0] + d[0]) / 2 + ((c[0] + d[0]) / 2 - (a[0] + b[0]) / 2) * 0.2, (c[1] + d[1]) / 2 + ((c[1] + d[1]) / 2 - (a[1] + b[1]) / 2) * 0.2, ...b); } else ctx.lineTo(...ray.on(1)); });
    for (let k = 0; k < RAYS - 1; k++) { // field by field: skin near the head, the colour of the horns only as a breath at the rim
        const [a, b] = [rays[k], rays[k + 1]], root = [(a.root[0] + b.root[0]) / 2, (a.root[1] + b.root[1]) / 2], tip = [(a.on(1)[0] + b.on(1)[0]) / 2, (a.on(1)[1] + b.on(1)[1]) / 2], [c, d] = [a.on(0.8), b.on(0.8)];
        const tone = ctx.createLinearGradient(...root, ...tip);
        for (const [t, colour, alpha] of [[0, behind ? mix(shade, INK, 0.15) : skin, behind ? 1 : 0], [0.2, behind ? shade : skin, behind ? 1 : 0.9], [0.32, mix(skin, shade, 0.35), 1], [0.65, mix(skin, light, 0.3), 1], [0.88, mix(skin, mid, 0.55), 1], [1, mix(mid, dark, 0.4), 1]]) tone.addColorStop(t, css(colour, alpha));
        const path = () => { ctx.beginPath(); ctx.moveTo(...a.root); ctx.lineTo(...a.on(1)); ctx.quadraticCurveTo((c[0] + d[0]) / 2 * 1.2 - tip[0] * 0.2, (c[1] + d[1]) / 2 * 1.2 - tip[1] * 0.2, ...b.on(1)); ctx.lineTo(...b.root); };
        path();
        ctx.fillStyle = tone;
        ctx.fill();
        ctx.beginPath(); // it hollows beside each ray
        ctx.moveTo(...b.on(0.3));
        ctx.lineTo(...b.on(0.98));
        ctx.quadraticCurveTo(...[0, 1].map((i) => a.on(0.7)[i] * 0.45 + b.on(0.7)[i] * 0.55), ...b.on(0.3));
        ctx.fillStyle = css(shade, 0.38);
        ctx.fill();
        for (const t of [0.35, 0.65]) { // veins
            const spot = (share) => [0, 1].map((i) => a.on(share)[i] * (1 - t) + b.on(share)[i] * t);
            ctx.beginPath();
            ctx.moveTo(...spot(0.45));
            ctx.lineTo(...spot(0.78));
            stroke(ctx, css(shade, 0.45), ink * 0.45);
        }
    }
    ctx.beginPath();
    if (behind) ctx.moveTo(...rays[0].root); else ctx.moveTo(...rays[0].on(0.35));
    edge();
    ctx.lineTo(...(behind ? rays.at(-1).root : rays.at(-1).on(0.35)));
    stroke(ctx, css(INK), ink);
    for (const { on, turn, far } of rays) {
        ctx.beginPath();
        ctx.moveTo(...on(behind ? 0 : 0.28));
        ctx.lineTo(...on(0.94));
        stroke(ctx, css(mix(shade, dark, 0.5), 0.8), ink * 1.2);
        ctx.beginPath();
        ctx.moveTo(...on(0.4));
        ctx.lineTo(...on(0.9));
        stroke(ctx, css(mix(skin, light, 0.5), 0.7), ink * 0.45);
        horn(ctx, { at: on(0.93), turn, long: far * 0.17, wide: far * 0.15, hidden: true }, head, colours, ink * 0.75);
    }
}
