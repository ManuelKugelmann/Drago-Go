// A supply as a picture: the painting of public/art/things/, or a plain drawing where it is missing.
// Kinds: the ids of BUILDER_SUPPLIES, the sack that holds what was counted before, and the child's own goods (BUILDER_GOODS), each in a basket.
import { picture } from './art.js';
import { BUILDER_GOODS } from '../../data/builder.js';
import { GOODS } from '../../data/market.js';
import { lineTone } from '../line-tone.js';
import { SACK } from './load.js';

const TAU = Math.PI * 2;
const TALL = 0.86; // a painting is at most so high, of its width here

// One closed shape in a colour, with its contour.
function shape(ctx, fill, draw) {
    ctx.beginPath();
    draw();
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = lineTone(fill, 0.35);
    ctx.stroke();
}
const box = (ctx, fill, x, y, w, h, round = 2) => shape(ctx, fill, () => ctx.roundRect(x - w / 2, y - h / 2, w, h, round));
const line = (ctx, colour, ax, ay, bx, by) => { ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.lineWidth = 1.4; ctx.strokeStyle = colour; ctx.stroke(); };

function sack(ctx, x, y, s, fill) {
    shape(ctx, fill, () => {
        ctx.moveTo(x - s * 0.24, y - s * 0.56);
        ctx.quadraticCurveTo(x - s * 0.9, y, x - s * 0.58, y + s * 0.7);
        ctx.lineTo(x + s * 0.58, y + s * 0.7);
        ctx.quadraticCurveTo(x + s * 0.9, y, x + s * 0.24, y - s * 0.56);
        ctx.lineTo(x + s * 0.36, y - s * 0.86);
        ctx.lineTo(x - s * 0.36, y - s * 0.86);
        ctx.closePath();
    });
    line(ctx, lineTone(fill, 0.35), x - s * 0.26, y - s * 0.56, x + s * 0.26, y - s * 0.56);
}

// (x, y): the middle, s: px to each side
const PLAIN = {
    pumpkin(ctx, x, y, s) {
        shape(ctx, '#ef8f35', () => ctx.ellipse(x, y, s, s * 0.8, 0, 0, TAU));
        ctx.beginPath();
        ctx.ellipse(x, y, s * 0.45, s * 0.8, 0, 0, TAU);
        ctx.stroke();
        ctx.fillStyle = '#6b9440';
        ctx.fillRect(x - 1.5, y - s * 0.8 - 5, 3.5, 6);
    },
    apples(ctx, x, y, s) {
        for (const at of [-0.5, 0, 0.5]) shape(ctx, '#c9453a', () => ctx.arc(x + at * s, y - s * 0.3, s * 0.3, 0, TAU));
        box(ctx, '#c98d50', x, y + s * 0.25, s * 1.8, s * 0.9);
        line(ctx, '#8f5c30', x - s * 0.9, y + s * 0.25, x + s * 0.9, y + s * 0.25);
    },
    flour: (ctx, x, y, s) => sack(ctx, x, y, s, '#e9dcc0'),
    [SACK]: (ctx, x, y, s) => sack(ctx, x, y, s, '#c9a877'),
    water(ctx, x, y, s) {
        box(ctx, '#b07a48', x, y, s * 1.5, s * 1.8, s * 0.35);
        for (const at of [-0.45, 0.45]) line(ctx, '#6f6f78', x - s * 0.75, y + at * s, x + s * 0.75, y + at * s);
    },
    cheese: (ctx, x, y, s) => shape(ctx, '#f0c75a', () => ctx.ellipse(x, y + s * 0.2, s, s * 0.5, 0, 0, TAU)),
    planks(ctx, x, y, s) { for (const row of [0.45, 0, -0.45]) box(ctx, row ? '#c98d50' : '#e3b278', x + row * s * 0.12, y + row * s, s * 1.9, s * 0.42); },
    hay(ctx, x, y, s) {
        box(ctx, '#e2c468', x, y, s * 1.9, s * 1.3, 3);
        for (const at of [-0.45, 0.45]) line(ctx, '#9a7a3a', x + at * s, y - s * 0.65, x + at * s, y + s * 0.65);
    },
    honey(ctx, x, y, s) {
        shape(ctx, '#b5683c', () => ctx.ellipse(x, y + s * 0.15, s * 0.8, s * 0.75, 0, 0, TAU));
        box(ctx, '#e9a93a', x, y - s * 0.55, s * 1.3, s * 0.34, 3);
    },
};

// The basket of the home (public/art/things/basket + basket-front) with a good in it: three of its picture look over the rim, each turned another way.
// [x, y of its middle, its longer side, turn]: shares of the basket's width, y up from its foot. The last one lies in front. The front's picture is as wide as the
// basket and reaches up to its rim, at 0.6 of the width: the goods lie more than half above that.
const IN_BASKET = [[-0.2, 0.74, 0.44, -0.5], [0.21, 0.76, 0.44, 0.6], [0.02, 0.68, 0.5, 0.1]];
function basket(ctx, good, x, y, size) {
    const back = picture('things/basket'), front = picture('things/basket-front'), thing = picture(GOODS[good.id]?.art ?? '');
    if (!back || !front) { // drawn: a brown basket, three round things of the good's colour over its rim
        for (const [dx, up, wide] of IN_BASKET) shape(ctx, good.colour, () => ctx.arc(x + dx * size * 1.6, y + size * 0.75 - up * size * 1.2, wide * size * 0.6, 0, TAU));
        shape(ctx, '#b07a48', () => { ctx.moveTo(x - size * 0.85, y - size * 0.1); ctx.lineTo(x + size * 0.85, y - size * 0.1); ctx.lineTo(x + size * 0.6, y + size * 0.75); ctx.lineTo(x - size * 0.6, y + size * 0.75); ctx.closePath(); });
        return;
    }
    const scale = Math.min((2 * size) / back.naturalWidth, (2 * size) / back.naturalHeight), wide = back.naturalWidth * scale, high = back.naturalHeight * scale, foot = y + high / 2;
    ctx.drawImage(back, x - wide / 2, foot - high, wide, high);
    for (const [dx, up, share, turn] of thing ? IN_BASKET : []) {
        const fit = (wide * share) / Math.max(thing.naturalWidth, thing.naturalHeight), w = thing.naturalWidth * fit, h = thing.naturalHeight * fit;
        ctx.save();
        ctx.translate(x + dx * wide, foot - up * wide);
        ctx.rotate(turn);
        ctx.drawImage(thing, -w / 2, -h / 2, w, h);
        ctx.restore();
    }
    if (!thing) for (const [dx, up, share] of IN_BASKET) shape(ctx, good.colour, () => ctx.arc(x + dx * wide, foot - up * wide, share * wide * 0.42, 0, TAU));
    const tall = (wide * front.naturalHeight) / front.naturalWidth;
    ctx.drawImage(front, x - wide / 2, foot - tall, wide, tall);
}

const HEAPED = { hay: 1.3 }; // a bale of hay lies a third larger in a heap: so small, it is told from the planks by that
/** How many times its size a supply is shown where many lie together. */
export const heaped = (kind) => HEAPED[kind] ?? 1;

/** A supply around (x, y), `size` px to each side at the most. */
export function drawSupply(ctx, kind, x, y, size) {
    const good = BUILDER_GOODS.find(({ id }) => id === kind);
    if (good) return basket(ctx, good, x, y, size);
    const painted = kind === SACK ? null : picture(`things/supply-${kind}`);
    if (!painted) return (PLAIN[kind] ?? PLAIN.pumpkin)(ctx, x, y, size);
    const scale = Math.min((2 * size) / painted.naturalWidth, (2 * size * TALL) / painted.naturalHeight);
    const wide = painted.naturalWidth * scale, high = painted.naturalHeight * scale;
    ctx.drawImage(painted, x - wide / 2, y - high / 2, wide, high);
}
