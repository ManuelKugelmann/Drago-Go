// The stones that shut an opening of the main cavern. They are painted as one heap (public/art/base/heap*.webp), and every stone of it is known (data/heapStones.js): the heap lies
// behind the arch, and its near ones once more on the ledge before it, over the painted rock. What has been cleared away is no longer drawn, stone by stone, from the farthest on.
import { HEAPS } from '../../data/heaps.js';
import { STONES } from '../../data/heapStones.js';

export const GROUND = 0.925, NEAR = 0.52; // shares of the picture from above: where the stones stand, and from where on there are near ones
const INK = '14 12 16', SHADOW = { much: 0.6, soft: 14, down: 14 }; // under the near ones, on the ledge: how dark, so many px of the picture in one, which makes it soft, and so many px below them
const UNDER_ARCH = 0.18; // so much darker the near ones are, too: the rock hangs over them
const DUSK = { from: 0.45, much: 0.6 }; // towards the ground it is darker behind the near ones: from where on, and how dark at the sill

const stonesOf = (id) => STONES[HEAPS[id] === 'forest' ? 'forest' : 'stone'];
/** From where to where outlines go, shares of the picture. way: 0 across, 1 down */
const spanOf = (outlines, way) => { const all = outlines.flatMap((outline) => outline.filter((_, i) => i % 2 === way)); return [Math.min(...all) / 1000, Math.max(...all) / 1000]; };

/** What still lies there. id: of the opening; left: 0 .. 1 of all stones; within: from where to where the opening is, shares of the heap's picture: what lies beside it is no near stone. -> { far, near: [outline] }. Pure. */
export function lying(id, left, [from, to]) {
    const all = stonesOf(id), still = all.slice(all.length - Math.ceil(all.length * left)), outlines = (stones) => stones.map(({ outline }) => outline);
    const middleOf = ({ outline }) => { const [a, b] = spanOf([outline], 0); return (a + b) / 2; };
    return { far: outlines(still), near: outlines(still.filter((stone) => stone.front && middleOf(stone) > from && middleOf(stone) < to)) };
}

function traced(ctx, outlines, wide, high) {
    ctx.beginPath();
    for (const outline of outlines) {
        for (let i = 0; i < outline.length; i += 2) ctx[i ? 'lineTo' : 'moveTo']((outline[i] * wide) / 1000, (outline[i + 1] * high) / 1000);
        ctx.closePath();
    }
}
const sheet = (width, height) => { const canvas = Object.assign(document.createElement('canvas'), { width, height }); return [canvas, canvas.getContext('2d')]; };

/** A part of the picture with these stones only. box: [left, top, right, bottom], shares of it. -> [canvas, its context] */
function cut(picture, [wide, high], outlines, [left, top, right, bottom]) {
    const [canvas, ctx] = sheet(Math.round(wide * (right - left)), Math.round(high * (bottom - top)));
    ctx.translate(-wide * left, -high * top);
    traced(ctx, outlines, wide, high);
    ctx.save();
    ctx.clip();
    ctx.drawImage(picture, 0, 0, wide, high);
    ctx.restore();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = 'source-atop';
    return [canvas, ctx];
}
function shadowOf(stones) {
    const [shadow, ctx] = sheet(Math.max(2, Math.round(stones.width / SHADOW.soft)), Math.max(2, Math.round(stones.height / SHADOW.soft)));
    ctx.imageSmoothingQuality = 'high';
    ctx.globalAlpha = SHADOW.much;
    ctx.drawImage(stones, 0, SHADOW.down / SHADOW.soft, shadow.width, shadow.height);
    ctx.globalCompositeOperation = 'source-in';
    ctx.globalAlpha = 1;
    ctx.fillStyle = `rgb(${INK})`;
    ctx.fillRect(0, 0, shadow.width, shadow.height);
    ctx.clearRect(0, shadow.height - 1, shadow.width, 1); // it ends before the picture does
    return shadow;
}
function dim(ctx, fill) {
    ctx.fillStyle = fill;
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
}

/** picture: the whole heap, size: of it, lie: of lying(). -> { far, near, shadow: canvases, or null; near and shadow are its lower part, from NEAR on } */
export function heapPictures(picture, size, { far, near }) {
    const [back, dusk] = far.length ? cut(picture, size, far, [0, 0, 1, 1]) : [null], [front, lit] = near.length ? cut(picture, size, near, [0, NEAR, 1, 1]) : [null];
    if (back) {
        const falls = dusk.createLinearGradient(0, size[1] * DUSK.from, 0, size[1] * GROUND);
        falls.addColorStop(0, `rgb(${INK} / 0)`);
        falls.addColorStop(1, `rgb(${INK} / ${DUSK.much})`);
        dim(dusk, falls);
    }
    if (front) dim(lit, `rgb(${INK} / ${UNDER_ARCH})`);
    return { far: back, near: front, shadow: front && shadowOf(front) };
}

const FREE = 0.03; // so much is free around stones that lie alone, a share of the picture: their shadow needs it
/** A group of stones that lies alone (FEET in data/heaps.js). -> { near, shadow: canvases, high: how high they are, in their width; stand: where their feet are, 0 .. 1 from above } */
export function groupPictures(picture, size, id, group) {
    const outlines = stonesOf(id).filter((stone) => stone.group === group).map(({ outline }) => outline), [[left, right], [top, foot]] = [0, 1].map((way) => spanOf(outlines, way));
    const box = [left - FREE, top - FREE, right + FREE, foot + 2 * FREE], [near, lit] = cut(picture, size, outlines, box);
    dim(lit, `rgb(${INK} / ${UNDER_ARCH})`);
    return { near, shadow: shadowOf(near), high: near.height / near.width, stand: (foot - box[1]) / (box[3] - box[1]) };
}
