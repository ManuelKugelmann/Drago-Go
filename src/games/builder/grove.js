// The trees on the two banks: a small grove on each, every tree at its own place behind the road, the farther ones smaller and paler, each with its shade
// on the ground and the turf of the bank over its foot. Painted once into the still layer of the banks (backdrop.js).
import { picture } from './art.js';
import { behindPx, nearOf } from './eye.js';
import { GROVES } from './groves.js';
import { turfPicture } from './painted.js';
import { toX, toY } from './view.js';

const AIR = { near: 0.02, each: 0.036, most: 0.34 }; // how much of the colour of the air lies on a tree, and how much more with every cell farther back
const SHADE = { wide: 0.42, flat: 0.075, dark: 0.5 }; // the shade at its foot, as shares of its height
const TURF = 0.3; // the turf over its foot, as a share of its height
const DEEP = 0.012; // a foot stands so much deeper than the picture ends

/** One tree in the light of the land, with the air before it. -> a canvas of its size */
function toned(image, wide, high, ratio, turned, light, air, share) {
    const canvas = document.createElement('canvas'), into = canvas.getContext('2d');
    canvas.width = Math.ceil(wide * ratio);
    canvas.height = Math.ceil(high * ratio);
    into.imageSmoothingQuality = 'high';
    into.filter = 'saturate(0.78) brightness(0.97)'; // as calm as the painted banks
    into.setTransform(turned ? -1 : 1, 0, 0, 1, turned ? canvas.width : 0, 0);
    into.drawImage(image, 0, 0, canvas.width, canvas.height);
    into.setTransform(1, 0, 0, 1, 0, 0);
    into.filter = 'none';
    const cut = document.createElement('canvas'), shape = cut.getContext('2d'); // multiplying colours what is empty, too: it is cut out again
    [cut.width, cut.height] = [canvas.width, canvas.height];
    shape.drawImage(canvas, 0, 0);
    for (const [how, colour, much] of [['multiply', light, 1], ['source-over', air, share]]) {
        into.globalCompositeOperation = how;
        into.globalAlpha = much;
        into.fillStyle = colour;
        into.fillRect(0, 0, canvas.width, canvas.height);
    }
    into.globalCompositeOperation = 'destination-in';
    into.globalAlpha = 1;
    into.drawImage(cut, 0, 0);
    return canvas;
}

function shade(ctx, x, foot, tall, colour) {
    const wide = tall * SHADE.wide;
    ctx.save();
    ctx.translate(x + wide * 0.12, foot); // the sun stands at the upper left
    ctx.scale(1, SHADE.flat / SHADE.wide);
    const soft = ctx.createRadialGradient(0, 0, 0, 0, 0, wide);
    soft.addColorStop(0, `rgb(${colour} / ${SHADE.dark})`);
    soft.addColorStop(0.45, `rgb(${colour} / ${SHADE.dark * 0.7})`);
    soft.addColorStop(1, `rgb(${colour} / 0)`);
    ctx.globalCompositeOperation = 'multiply';
    ctx.fillStyle = soft;
    ctx.fillRect(-wide, -wide, 2 * wide, 2 * wide);
    ctx.restore();
}

/** sheet: the painted banks of the land, null where it has none; left, right: px where the picture ends. */
export function paintGrove(ctx, view, theme, sheet, left, right, ready) {
    const { cell } = view, ratio = ctx.getTransform().a, { left: before, right: beyond, light } = GROVES[theme.painted];
    const trees = [...before.map((tree) => [-tree[1], tree]), ...beyond.map((tree) => [view.gap + tree[1], tree])].sort(([, a], [, b]) => b[2] - a[2]); // the farthest first
    for (const [at, [name, , back, size, turned]] of trees) {
        const [x, foot] = behindPx(view, toX(view, at), toY(view, 0), back), tall = cell * size * nearOf(back);
        if (x + tall / 2 < left || x - tall / 2 > right) continue;
        const image = picture(name.includes('/') ? name : `sprites/${name}`, ready);
        if (!image) continue;
        const by = tall / image.naturalHeight, wide = image.naturalWidth * by;
        shade(ctx, x, foot, tall, theme.shadow);
        ctx.drawImage(toned(image, wide, tall, ratio, turned, light, theme.sky[2], Math.min(AIR.most, AIR.near + AIR.each * back)), x - wide / 2, foot - tall * (1 - DEEP), wide, tall);
        if (sheet) turfPicture(ctx, sheet, view, x, foot, tall * TURF, nearOf(back));
    }
}
