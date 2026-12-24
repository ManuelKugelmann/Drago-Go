// Other claws, drawn: long ones, skin between the toes, hooves. Each in a square of 1 x 1 from the toes (at the top; a long claw: at the left) to the tips.
import { css, INK, mix } from '../heads/brush.js';

const PALE = [255, 250, 238];

function filled(ctx, path, tones, ink) {
    path();
    const tone = ctx.createLinearGradient(0, 0, ...tones.along);
    for (const [at, colour, alpha = 1] of tones.stops) tone.addColorStop(at, css(colour, alpha));
    ctx.fillStyle = tone;
    ctx.fill();
    if (!ink) return;
    ctx.strokeStyle = css(INK);
    ctx.lineWidth = ink;
    ctx.stroke();
}

/** A slender claw that bends down to its tip. */
function long(ctx, _, { dark, horn, light }, ink) {
    filled(ctx, () => {
        ctx.beginPath();
        ctx.moveTo(0.02, 0.2);
        ctx.bezierCurveTo(0.4, 0.08, 0.8, 0.28, 0.95, 0.68);
        ctx.quadraticCurveTo(0.98, 0.84, 0.86, 0.82);
        ctx.bezierCurveTo(0.7, 0.76, 0.4, 0.84, 0.06, 0.84);
        ctx.quadraticCurveTo(-0.04, 0.5, 0.02, 0.2);
        ctx.closePath();
    }, { along: [1, 0.5], stops: [[0, dark], [0.35, horn], [1, light]] }, ink);
    ctx.beginPath();
    ctx.moveTo(0.14, 0.36);
    ctx.quadraticCurveTo(0.5, 0.32, 0.76, 0.54);
    ctx.strokeStyle = css(mix(light, PALE, 0.5), 0.75);
    ctx.lineWidth = ink * 0.9;
    ctx.stroke();
}

/** Where claw number i of n is, from side to side. */
const placeOf = (i, n) => (i + 1) / (n + 1);

/** A soft paddle: a ray for each claw, skin that hangs a little between them. */
function webbed(ctx, n, { skin, dark, horn, light }, ink) {
    const rays = Array.from({ length: n }, (_, i) => placeOf(i, n)), low = (x) => 0.97 - 0.5 * (x - 0.5) ** 2;
    const outline = () => {
        ctx.beginPath();
        ctx.moveTo(0.2, 0.04);
        ctx.quadraticCurveTo(0.06, 0.4, 0.03, 0.78);
        [0.03, ...rays, 0.97].forEach((x, i, all) => { if (i) { const middle = (all[i - 1] + x) / 2; ctx.quadraticCurveTo(middle, low(middle) - 0.2, x, x > 0.96 ? 0.78 : low(x)); } });
        ctx.quadraticCurveTo(0.94, 0.4, 0.8, 0.04);
    };
    filled(ctx, outline, { along: [0, 1], stops: [[0, skin, 0], [0.16, skin], [0.4, mix(skin, horn, 0.6)], [0.75, horn], [1, light]] });
    const rim = ctx.createLinearGradient(0, 0, 0, 1);
    rim.addColorStop(0.1, css(INK, 0));
    rim.addColorStop(0.35, css(INK));
    outline();
    ctx.strokeStyle = rim;
    ctx.lineWidth = ink;
    ctx.stroke();
    for (const x of rays) {
        ctx.beginPath();
        ctx.moveTo(0.5 + (x - 0.5) * 0.7, 0.28);
        ctx.lineTo(x, low(x) - 0.06);
        ctx.strokeStyle = css(mix(dark, INK, 0.25), 0.8);
        ctx.lineWidth = ink * 0.7;
        ctx.stroke();
    }
}

/** A hoof of two halves, round on top and flat below. */
function hooves(ctx, _, { dark, horn, light }, ink) {
    for (const side of [-1, 1]) {
        ctx.save();
        ctx.translate(0.5, 0);
        ctx.scale(side, 1);
        filled(ctx, () => {
            ctx.beginPath();
            ctx.moveTo(0.015, 0.2);
            ctx.bezierCurveTo(0.12, 0.02, 0.32, 0.04, 0.38, 0.2);
            ctx.quadraticCurveTo(0.47, 0.6, 0.47, 0.92);
            ctx.quadraticCurveTo(0.26, 1, 0.05, 0.95);
            ctx.quadraticCurveTo(0.0, 0.6, 0.015, 0.2);
            ctx.closePath();
        }, { along: [0, 1], stops: [[0, mix(horn, light, 0.4)], [0.3, horn], [1, dark]] }, ink);
        ctx.restore();
    }
    ctx.beginPath();
    ctx.moveTo(0.2, 0.26);
    ctx.quadraticCurveTo(0.14, 0.5, 0.13, 0.74);
    ctx.strokeStyle = css(mix(light, PALE, 0.4), 0.6);
    ctx.lineWidth = ink;
    ctx.stroke();
}

export const DRAWN = { long, webbed, hooves };
