// A fin along the back, drawn: x along the back from the end of the tail, y up from the skin (negative), px of a cell. Its root is hidden behind the body.
import { INK, css, mix, stroke } from '../heads/brush.js';
import { ROOT, riseAt } from './place.js';

const PALE = [255, 250, 238], LEANS = 0.55; // how far a ray leans towards the tail, times its length

/** room: at even distances along it, how much of its height it can have there (place.js) */
function raysOf(long, { high, apart, room }) {
    const rays = [], free = (at) => { const f = at * (room.length - 1), i = Math.min(room.length - 2, Math.floor(f)); return room[i] + (room[i + 1] - room[i]) * (f - i); };
    for (let x = apart * 0.5; x < 0.97 * long; x += apart) {
        const tall = high * riseAt(x / long) * free(x / long);
        if (tall > 3) rays.push({ root: [x, ROOT], tip: [x - LEANS * tall, -tall], tall });
    }
    return rays;
}

const between = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

export const FINS = {
    sail(ctx, long, size, { skin, dark, tip, light }, ink) {
        const rays = raysOf(long, size), first = rays[0], end = Math.min(long - 1, rays.at(-1).root[0] + size.apart * 0.5), edge = () => { // hollow from ray to ray
            ctx.moveTo(first.root[0] - size.apart * 0.9, 2);
            ctx.quadraticCurveTo(first.tip[0] - 2, -1, ...first.tip);
            rays.slice(1).forEach((ray, k) => { const [x, y] = between(rays[k].tip, ray.tip, 0.55); ctx.quadraticCurveTo(x + 1, y + 0.55 * Math.min(rays[k].tall, ray.tall), ...ray.tip); });
            ctx.quadraticCurveTo((rays.at(-1).tip[0] + end) / 2 + 4, rays.at(-1).tip[1] * 0.75, end, ROOT);
        };
        ctx.beginPath();
        edge();
        ctx.lineTo(first.root[0] - size.apart, ROOT);
        ctx.closePath();
        const tone = ctx.createLinearGradient(0, 4, 0, -size.high);
        for (const [t, colour] of [[0, mix(skin, dark, 0.35)], [0.18, mix(dark, tip, 0.35)], [0.55, tip], [1, mix(tip, light, 0.8)]]) tone.addColorStop(t, css(colour));
        ctx.fillStyle = tone;
        ctx.fill();
        ctx.save();
        ctx.clip();
        rays.forEach((ray, k) => {
            const next = rays[k + 1];
            if (!next) return;
            ctx.beginPath(); // the skin hollows beside each ray
            ctx.moveTo(...ray.root);
            ctx.lineTo(...ray.tip);
            ctx.quadraticCurveTo(...between(between(ray.root, ray.tip, 0.7), between(next.root, next.tip, 0.7), 0.42), ...ray.root);
            ctx.fillStyle = css(dark, 0.34);
            ctx.fill();
            ctx.beginPath();
            ctx.moveTo(...between(between(ray.root, ray.tip, 0.5), between(next.root, next.tip, 0.5), 0.66));
            ctx.lineTo(...between(between(ray.root, ray.tip, 0.82), between(next.root, next.tip, 0.82), 0.62));
            stroke(ctx, css(PALE, 0.32), ink * 0.9);
        });
        ctx.restore();
        for (const ray of rays) {
            ctx.beginPath();
            ctx.moveTo(...ray.root);
            ctx.lineTo(...between(ray.root, ray.tip, 0.97));
            stroke(ctx, css(mix(dark, INK, 0.25), 0.75), ink * 0.8);
        }
        ctx.beginPath();
        edge();
        stroke(ctx, css(INK), ink);
    },
    plates(ctx, long, size, { dark, tip, light }, ink) {
        for (const { root: [x], tip: [tx, ty], tall } of raysOf(long, size).reverse()) { // the next one towards the tail lies before the last
            const half = size.apart * 0.62, shape = () => { ctx.beginPath(); ctx.moveTo(x + half, ROOT); ctx.quadraticCurveTo(x + half * 0.9, -tall * 0.5, tx, ty); ctx.quadraticCurveTo(x - half * 1.15, -tall * 0.35, x - half, ROOT); };
            const tone = ctx.createLinearGradient(x, 3, tx, ty);
            for (const [t, colour] of [[0, dark], [0.45, tip], [1, light]]) tone.addColorStop(t, css(colour));
            shape();
            ctx.fillStyle = tone;
            ctx.fill();
            ctx.save();
            ctx.clip();
            ctx.beginPath();
            ctx.moveTo(x - half * 0.35, 0);
            ctx.quadraticCurveTo(x - half * 0.55, -tall * 0.4, tx + 1, ty + tall * 0.22);
            stroke(ctx, css(PALE, 0.34), ink * 1.5);
            ctx.restore();
            shape();
            stroke(ctx, css(INK), ink);
        }
    },
};

/** Its edge from behind, x across, y down the tail: small tips, one over the other. */
export function ridge(ctx, wide, long, { dark, tip, light }, ink) {
    const steps = 6, each = long / steps;
    for (let k = steps - 1; k >= 0; k--) {
        const y = k * each, half = (wide / 2) * (1 - 0.1 * (steps - 1 - k) * 0.4) * (1 - 0.09 * k), end = Math.min(long, y + each * 1.35);
        ctx.beginPath();
        ctx.moveTo(0, y - each * 0.05);
        ctx.quadraticCurveTo(half * 1.5, y + each * 0.45, 0, end);
        ctx.quadraticCurveTo(-half * 1.5, y + each * 0.45, 0, y - each * 0.05);
        const tone = ctx.createLinearGradient(-half, 0, half, 0);
        for (const [t, colour] of [[0, light], [0.5, tip], [1, dark]]) tone.addColorStop(t, css(colour));
        ctx.fillStyle = tone;
        ctx.fill();
        stroke(ctx, css(INK, 0.9), ink * 0.8);
    }
}
