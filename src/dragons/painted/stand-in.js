// In a new browser it takes seconds until a dragon can be drawn from its 3D form (form/figure.js). Until then a still picture of that form
// stands in its place and breathes: one for each kind, made by scripts/stand-ins.mjs. Its painting would look like another dragon.
import { artPath } from '../../art.js';
import { unpacked } from '../../unpacked.js';
import { shadeOn } from './berry.js';
import { tallOf } from './body.js';

/** How it is drawn in the picture: px, shares of its height, how much it has grown. */
export const DRAWN = { wide: 480, high: 320, floor: 0.91, height: 0.85, growth: 0.35 };
const HEAD = { x: 0.13, y: 0.74, size: 0.3 }; // where its head is, from its feet: shares of its height
const BREATHES = 0.012, SHADE = { wide: 0.3, high: 0.05, much: 0.5 };

/** -> a promise of the picture of its kind, or null: there is none */
export const standInOf = ({ species }) => unpacked(artPath(`dragons/standing/${species}`)).catch(() => null);

/** A figure like that of createFigure (figure.js), which can only breathe. */
export function createStandIn(image, { height, growth }) {
    const tall = height * tallOf(growth), high = tall / (DRAWN.height * tallOf(DRAWN.growth)), wide = (high * DRAWN.wide) / DRAWN.high;
    draw.reaches = [];
    draw.glows = [];
    draw.head = { x: 0, y: 0, size: HEAD.size * tall };
    return draw;

    function draw(ctx, { breath = 0, hop = 0, flip = 1 }, x, floor, { shadowed = true } = {}) {
        const side = flip < 0 ? -1 : 1;
        if (shadowed) shadeOn(ctx, x, floor, SHADE.wide * tall, SHADE.high * tall, SHADE.much);
        ctx.save();
        ctx.translate(x, floor - hop * height);
        ctx.scale(side, 1 + BREATHES * breath);
        ctx.drawImage(image, -wide / 2, -DRAWN.floor * high, wide, high);
        ctx.restore();
        Object.assign(draw.head, { x: x + side * HEAD.x * tall, y: floor - HEAD.y * tall });
    }
}
