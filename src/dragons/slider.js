// A dragon from the side that slides on its belly and flies, for a game: a few moments of it painted ready, so that in the game it costs one small picture.
import { dragonImage } from './canvas.js';
import { asPainted } from './kinds.js';
import { createFigure } from './painted/figure.js';
import { MOMENTS, momentFor } from './painted/moments.js';
import { stillFrame } from './painted/motion.js';
import { drawer } from './painted/rig/tool.js';
import { dressingOf, isPainted, littleRoom, partsOf } from './painted/sheets.js';

const ROOM = { left: 1.1, right: 0.6, up: 0.86, down: 0.48 }; // round the point under its belly, in heights of a grown dragon that stands: tail, nose, horns, wings
const ACROSS = 5; // moments side by side
const SHARPEST = 2, IN_LITTLE = 1.5; // px per unit at most: then all of it takes 6 MB, or 3.5
const TIPPED = 0.35; // radians: a standing picture leans forward so far, where there are no parts to lay down

/**
 * tall: how tall a grown dragon would stand, in units of the ctx it is drawn on; a young one is smaller. ratio: px per unit, no more than are worth their room.
 * -> { next(): paints one more moment and tells whether there are more, for once per frame; ready: all are there;
 * draw(ctx, { slide: 1 on the belly .. 0 in the air, wing: 1 up .. -1 down; on the belly 1 a little open, 0 folded }): it looks right, its belly touches the ground at 0, 0. Until they are ready it is a standing picture that leans forward }
 */
export function createSlider(friend, tall, { ratio: wanted = 1, growth = friend.growth } = {}) {
    const ratio = Math.min(wanted, littleRoom() ? IN_LITTLE : SHARPEST), dragon = asPainted(friend), px = tall * ratio;
    const [left, right, up, down] = [ROOM.left, ROOM.right, ROOM.up, ROOM.down].map((share) => Math.ceil(share * px)), wide = left + right, high = up + down; // whole pixels, or it gets softer
    const standing = dragonImage(friend, tall, { growth, shadow: false });
    let strip = null, figure = null, found = null, at = 0, dressed = 0, over = !isPainted(dragon);
    if (!over) Promise.all([partsOf(dragon), dressingOf(dragon, growth)]).then(([parts, dressing]) => { found = { parts, dressing }; over = !parts || !drawer(); }, () => { over = true; });
    const placeOf = (moment) => [(moment % ACROSS) * wide, Math.floor(moment / ACROSS) * high];

    const slider = {
        ready: false,
        next() {
            if (over) return false;
            if (!found) return true;
            if (dressed < found.dressing.length) { found.dressing[dressed++].on('stand'); return true; }
            figure ??= createFigure(null, dragon, { height: px, growth, ...found });
            strip ??= Object.assign(document.createElement('canvas'), { width: wide * ACROSS, height: high * Math.ceil(MOMENTS.length / ACROSS) });
            const ctx = strip.getContext('2d'), [x, y] = placeOf(at);
            ctx.save();
            ctx.beginPath();
            ctx.rect(x, y, wide, high);
            ctx.clip();
            figure(ctx, { ...stillFrame({ mood: 'happy' }), fly: 1, ...MOMENTS[at] }, x + left, y + up, { shadowed: false });
            ctx.restore();
            at += 1;
            over = slider.ready = at === MOMENTS.length;
            if (over) figure = found = null;
            return !over;
        },
        draw(ctx, pose) {
            if (slider.ready) {
                const [x, y] = placeOf(momentFor(pose));
                ctx.drawImage(strip, x, y, wide, high, -left / ratio, -up / ratio, wide / ratio, high / ratio);
                return;
            }
            ctx.save();
            ctx.translate(0, -0.12 * tall);
            ctx.rotate(TIPPED);
            ctx.drawImage(standing, -tall / 2, -0.8 * tall, tall, tall);
            ctx.restore();
        },
    };
    return slider;
}
