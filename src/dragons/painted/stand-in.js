// In a new browser it takes seconds until a dragon can be drawn from its 3D form (form/figure.js). Until then a still picture of that form
// stands in its place and breathes: one for each kind and way to rest, made by scripts/stand-ins.mjs. Its painting would look like another dragon.
import { artPath } from '../../art.js';
import { unpacked } from '../../unpacked.js';
import { shadeOn } from './berry.js';
import { tallOf } from './body.js';

/** How it is drawn in the picture: px (those of resting ones are smaller: `share`), shares of its height, how much it has grown. */
export const DRAWN = { wide: 480, high: 320, floor: 0.91, height: 0.85, growth: 0.35 };
/** cell (motion.js) -> where its pictures are, where its head is, from its feet, and how wide its shadow: shares of its height */
const WAYS = { stand: { in: 'standing', share: 1, head: [0.13, 0.74], wide: 0.3 }, sit: { in: 'sitting', share: 0.75, head: [0.13, 0.6], wide: 0.32 }, sleep: { in: 'lying', share: 0.75, head: [0.4, 0.12], wide: 0.5 } };
export const wayOf = (cell) => WAYS[{ blink: 'stand', hungry: 'sit' }[cell] ?? cell];
const HEAD = 0.3, BREATHES = 0.012, SHADE = { high: 0.05, much: 0.5 }, FILLS = 0.86; // how much smaller it is where a picture has little room beside it

/** cell: of motion.js -> a promise of the picture of its kind, or null: there is none */
export const standInOf = ({ species }, cell) => unpacked(artPath(`dragons/${wayOf(cell).in}/${species}`)).catch(() => null);

/** A figure like that of createFigure (figure.js), which can only breathe. */
export function createStandIn(image, { height, growth, fills = false }) {
    const tall = height * tallOf(growth) * (fills ? FILLS : 1), high = tall / (DRAWN.height * tallOf(DRAWN.growth)), wide = (high * DRAWN.wide) / DRAWN.high;
    draw.reaches = [];
    draw.glows = [];
    draw.head = { x: 0, y: 0, size: HEAD * tall };
    return draw;

    function draw(ctx, { cell = 'stand', breath = 0, hop = 0, flip = 1 }, x, floor, { shadowed = true } = {}) {
        const side = flip < 0 ? -1 : 1, { head, wide: shade } = wayOf(cell);
        if (shadowed) shadeOn(ctx, x, floor, shade * tall, SHADE.high * tall, SHADE.much);
        ctx.save();
        ctx.translate(x, floor - hop * height);
        ctx.scale(side, 1 + BREATHES * breath);
        ctx.drawImage(image, -wide / 2, -DRAWN.floor * high, wide, high);
        ctx.restore();
        Object.assign(draw.head, { x: x + side * head[0] * tall, y: floor - head[1] * tall });
    }
}
