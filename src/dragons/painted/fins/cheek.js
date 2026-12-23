// A fin behind the cheek: thin skin between soft rays, which grows out of the skin of the head.
import { INK, css, mix, stroke } from '../heads/brush.js';

const PALE = [255, 250, 238];
const between = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

/** fin: of cheeksAt. behind: its root is hidden behind the head. */
export function cheek(ctx, { rays }, behind, { skin, shade, dark, tip, light }, ink) {
    const root = between(rays[0].root, rays.at(-1).root, 0.5), end = rays[2].tip, on = (ray, t) => between(ray.root, ray.tip, t);
    const outer = () => { ctx.moveTo(...on(rays[0], 0.12)); ctx.quadraticCurveTo(...between(on(rays[0], 0.6), on(rays[1], 0.62), -0.22), ...rays[0].tip); rays.slice(1).forEach((ray, k) => ctx.quadraticCurveTo(...between(on(rays[k], 0.82), on(ray, 0.82), 0.5), ...ray.tip)); ctx.quadraticCurveTo(...between(on(rays.at(-1), 0.6), on(rays.at(-2), 0.62), -0.22), ...on(rays.at(-1), 0.12)); };
    const whole = () => { ctx.beginPath(); outer(); ctx.quadraticCurveTo(...between(root, end, -0.12), ...on(rays[0], 0.12)); };
    const tone = ctx.createLinearGradient(...root, ...end);
    for (const [t, colour, alpha] of [[0, behind ? shade : skin, behind ? 1 : 0], [0.16, behind ? shade : skin, 1], [0.34, mix(skin, dark, 0.5), 1], [0.6, tip, 1], [1, mix(tip, light, 0.75), 1]]) tone.addColorStop(t, css(colour, alpha));
    whole();
    ctx.fillStyle = tone;
    ctx.fill();
    ctx.save();
    ctx.clip();
    rays.slice(1).forEach((ray, k) => { // the skin hollows below each ray
        ctx.beginPath();
        ctx.moveTo(...on(rays[k], 0.18));
        ctx.lineTo(...rays[k].tip);
        ctx.quadraticCurveTo(...between(on(rays[k], 0.7), on(ray, 0.7), 0.6), ...on(rays[k], 0.18));
        ctx.fillStyle = css(dark, 0.42);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(...between(on(rays[k], 0.45), on(ray, 0.45), 0.62));
        ctx.lineTo(...between(on(rays[k], 0.8), on(ray, 0.8), 0.62));
        stroke(ctx, css(PALE, 0.3), ink * 0.9);
    });
    ctx.restore();
    for (const ray of rays.slice(1, -1)) {
        const line = ctx.createLinearGradient(...ray.root, ...ray.tip);
        for (const [t, alpha] of [[0.08, 0], [0.3, 0.8], [1, 0.9]]) line.addColorStop(t, css(mix(shade, dark, 0.6), alpha));
        ctx.beginPath();
        ctx.moveTo(...on(ray, 0.08));
        ctx.lineTo(...on(ray, 0.97));
        stroke(ctx, line, ink * 1.1);
    }
    const rim = ctx.createLinearGradient(...root, ...end);
    rim.addColorStop(0.02, css(INK, behind ? 1 : 0));
    rim.addColorStop(0.22, css(INK));
    ctx.beginPath();
    outer();
    stroke(ctx, rim, ink);
}
