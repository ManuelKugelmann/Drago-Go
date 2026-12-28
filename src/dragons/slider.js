// A dragon from the side that slides on its belly and flies, for a game: a few moments of it painted ready, so that in the game it costs one small picture.
import { dragonImage, solidOf } from './canvas.js';
import { asPainted } from './kinds.js';
import { SQUARE } from './painted/canvas.js';
import { createFigure } from './painted/figure.js';
import { MOMENTS, momentFor, PLAIN } from './painted/moments.js';
import { stillFrame } from './painted/motion.js';
import { roomAround } from './painted/room.js';
import { drawer } from './painted/rig/tool.js';
import { dressingOf, isPainted, littleRoom, partsOf } from './painted/sheets.js';

const TRIAL = 64, REACH = 1.6, SPARE = 1.5; // px a grown dragon is tall in the small pictures that tell how much room this one takes; how far they reach round the point under its belly, in heights; px more, for soft edges
const FACES = { plain: { mood: 'happy' }, glad: { mood: 'happy', mouth: 0.75, brow: 1, nod: -1 }, oops: { mood: 'shy', mouth: 0.45, brow: 1.8, nod: 1.7 } }; // mouth: how far open; brow: raised so much more; nod: head up (below 0) or ducked
const STRETCHED = [0.09, 0.07], PRESSED = [0.08, 0.17], LEANS = [0.13, 0.12]; // at full speed it is so much longer and lower; braced; leaning: radians, and how far its upper side goes ahead
const ACROSS = 6; // moments side by side
const SHARPEST = 2, IN_LITTLE = 1.5; // px per unit at most
const TIPPED = 0.35; // radians: a standing picture leans forward so far, where there are no parts to lay down

/**
 * tall: how tall a grown dragon would stand, in units of the ctx it is drawn on; a young one is smaller. ratio: px per unit, no more than are worth their room. faces: false: it keeps its plain face, that is half the memory. place: whose colours it has on its shaded side (mountDragon).
 * -> { next(): paints one more moment and tells whether there are more, for once per frame; ready: all are there;
 * draw(ctx, { slide: 1 on the belly .. 0 in the air, wing: 1 up .. -1 down; on the belly 1 a little open, 0 folded; face: 'plain', 'glad' or 'oops';
 * speed: 0..1, it stretches; press: 0..1, crouched or braced; lean: -1 up .. 1 down, it lies into the way }): it looks right, its belly touches the ground at 0, 0. Until they are ready it is a standing picture that leans forward }
 */
export function createSlider(friend, tall, { ratio: wanted = 1, growth = friend.growth, faces = !littleRoom(), place } = {}) {
    const count = faces ? MOMENTS.length : PLAIN;
    const ratio = Math.min(wanted, littleRoom() ? IN_LITTLE : SHARPEST), dragon = asPainted(friend), px = tall * ratio, solid = solidOf(friend, { growth });
    const square = tall / SQUARE.height, standing = dragonImage(friend, square, { growth, shadow: false });
    let trial = null, strip = null, figure = null, found = null, at = 0, dressed = 0, over = !isPainted(dragon), left = 0, up = 0, wide = 0, high = 0; // the room of one moment, px
    const flat = () => Promise.all([partsOf(dragon), dressingOf(dragon, growth)]).then(([parts, dressing]) => { found = { parts, dressing }; over = !parts || !drawer(); }, () => { over = true; });
    if (solid) solid().then((figures) => { found = { figures, dressing: [] }; }).catch((error) => { console.warn(error); if (!over) flat(); });
    else if (!over) flat();
    const make = (height) => (found.figures ? found.figures.make({ height, growth }) : createFigure(null, dragon, { height, growth, ...found }));
    const placeOf = (moment) => [(moment % ACROSS) * wide, Math.floor(moment / ACROSS) * high];

    const paint = (ctx, moment, x, y) => {
        const { face, ...pose } = MOMENTS[moment], { mood, mouth = 0, brow = 0, nod = 0 } = FACES[face], frame = stillFrame({ mood });
        return figure(ctx, { ...frame, mood: { ...frame.mood, brow: frame.mood.brow + brow }, mouth, gaze: { ...frame.gaze, head: [0, nod] }, fly: 1, ...pose }, x, y, { shadowed: false, place });
    };

    // All moments small and on top of each other, then one look at them: every kind, look and age takes another room, and what no dragon fills costs memory.
    const side = Math.ceil(2 * REACH * TRIAL), middle = side / 2;
    function tryOut() {
        trial ??= Object.assign(document.createElement('canvas'), { width: side, height: side });
        figure ??= make(TRIAL);
        if (at < count) { paint(trial.getContext('2d'), at++, middle, middle); return; }
        const room = roomAround(trial.getContext('2d').getImageData(0, 0, side, side).data, side, side, [middle, middle]);
        if (!room.left) { over = true; return; } // the graphics card was taken away: it stays the standing picture
        const [toLeft, toRight, toTop, toBottom] = [room.left, room.right, room.up, room.down].map((far) => Math.ceil(((far + SPARE) * px) / TRIAL)); // whole pixels, or it gets softer
        [left, up, wide, high] = [toLeft, toTop, toLeft + toRight, toTop + toBottom];
        figure = make(px);
        strip = Object.assign(document.createElement('canvas'), { width: wide * ACROSS, height: high * Math.ceil(count / ACROSS) });
        trial = null;
        at = 0;
    }

    const slider = {
        ready: false,
        next() {
            if (over) return false;
            if (!found) return true;
            if (dressed < found.dressing.length) { found.dressing[dressed++].on('stand'); return true; }
            if (!strip) { tryOut(); return true; }
            const ctx = strip.getContext('2d'), [x, y] = placeOf(at);
            ctx.save();
            ctx.beginPath();
            ctx.rect(x, y, wide, high);
            ctx.clip();
            paint(ctx, at, x + left, y + up);
            ctx.restore();
            at += 1;
            over = slider.ready = at === count;
            if (over) { found.figures?.drop(); figure = found = null; }
            return !over;
        },
        draw(ctx, { speed = 0, press = 0, lean = 0, ...pose }) {
            if (slider.ready) {
                ctx.save();
                ctx.transform((1 + STRETCHED[0] * speed) * (1 + PRESSED[0] * press), 0, -LEANS[1] * lean, (1 - STRETCHED[1] * speed) * (1 - PRESSED[1] * press), 0, 0);
                ctx.rotate(LEANS[0] * lean);
                const [x, y] = placeOf(momentFor(faces ? pose : { ...pose, face: 'plain' }));
                ctx.drawImage(strip, x, y, wide, high, -left / ratio, -up / ratio, wide / ratio, high / ratio);
                ctx.restore();
                return;
            }
            ctx.save();
            ctx.rotate(TIPPED); // round its feet: they stay on the ground
            ctx.drawImage(standing, -square / 2, -SQUARE.floor * square, square, square);
            ctx.restore();
        },
    };
    return slider;
}
