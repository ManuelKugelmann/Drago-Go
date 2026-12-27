// The egg in its bed of embers as two pictures for a scene, one behind whoever climbs out of it and one before: painted parts (public/art/hatch/), coloured for the land the egg comes from.
import { artPath } from '../art.js';
import { SHELLS } from '../data/egg.js';
import { letGo, unpacked } from '../unpacked.js';
import { DRAWN, SIZE } from './drawn.js';

const PARTS = Object.keys(DRAWN), LAYER = ['egg', 'shell-low-front', 'shell-top'];
/** px of both pictures; where the egg stands in them, and how high it is there */
export const VIEW = { wide: 640, high: 640, foot: [320, 520], egg: 280 };
const [EGG_WIDE, EGG_HIGH] = SIZE.egg, SCALE = VIEW.egg / EGG_HIGH, STANDS = 386, BED_FOOT = [260, 134]; // px: where the egg stands in its own picture, and in that of its bed
// The hatchling: so much higher than the egg, and it fills so much of its picture. As shares of the egg's height: how high it stands in the shell, how far down it comes from,
// where the shell's front rim is, how far before the egg it stands in the end; its shadow there: how wide, how flat.
const TALLER = 1.3, FIGURE = 0.85, INNER = 0.2, DEEP = 0.95, RIM = 0.46, BEFORE = 0.3, SHADOW = [0.46, 0.2];
const EMBER = '#ff9a3c', MIST = [[-0.5, 0.12, 1.2], [0.52, 0.16, 1.1], [0.05, -0.02, 1.5]], LOW = 0.62, VOID = [52, 30, 74], DARK = 0.62; // a wisp each: x, y from the foot as shares of the egg's height, size; it lies on the ground, so it is that much flatter; the colour of the void, and how far it covers what it has taken embers from

/** The picture in one colour: light and dark stay. */
function dyed(picture, colour, mode) {
    const canvas = Object.assign(document.createElement('canvas'), { width: picture.width, height: picture.height }), pen = canvas.getContext('2d');
    pen.drawImage(picture, 0, 0);
    pen.globalCompositeOperation = mode;
    pen.fillStyle = colour;
    pen.fillRect(0, 0, canvas.width, canvas.height);
    pen.globalCompositeOperation = 'destination-in';
    pen.drawImage(picture, 0, 0);
    return canvas;
}

/** land: a category of dragons. -> { back, front: canvases, paint(state, seconds), crystal: { on, glow }, drop() }
 *  state: { warmth: 0..1, step, turn, light: 0..1 more through the cracks, mist: 0..1, dark: 0..1 how far the void has crept up, open: null or opening() of motion.js, who: null or { picture, floor, up, out, high } of the hatchling } */
export async function createShell(land) {
    const loaded = Object.fromEntries(await Promise.all([...PARTS, `shell-${land}`].map(async (name) => [name, await unpacked(artPath(`hatch/${name}`)).catch(() => DRAWN[name]?.() ?? null)])));
    const marks = loaded[`shell-${land}`], parts = { ...loaded };
    for (const name of LAYER) {
        const one = parts[name] = dyed(loaded[name], SHELLS[land], 'multiply');
        if (!marks) continue;
        const pen = one.getContext('2d');
        pen.globalCompositeOperation = 'source-atop';
        pen.drawImage(marks, 0, 0, one.width, one.height);
    }
    for (const name of ['crack-1-glow', 'crack-2-glow', 'bed-glow', 'ember-crystal-glow']) parts[name] = dyed(loaded[name], EMBER, 'multiply');
    for (const one of Object.values(loaded)) if (one && !Object.values(parts).includes(one)) letGo(one);
    const sheets = ['back', 'front'].map(() => Object.assign(document.createElement('canvas'), { width: VIEW.wide, height: VIEW.high })), [back, front] = sheets.map((one) => one.getContext('2d'));
    const [footX, footY] = VIEW.foot;

    /** A part that lies over the whole egg, turned about the point the egg stands on. */
    function shell(pen, name, { turn = 0, x = 0, y = 0, much = 1, light = false } = {}) {
        pen.save();
        pen.globalAlpha = much;
        if (light) pen.globalCompositeOperation = 'lighter';
        pen.translate(footX + x * VIEW.egg, footY - y * VIEW.egg);
        const middle = name === 'shell-top' ? -0.74 * VIEW.egg : 0; // the upper shell tumbles about its own middle
        pen.translate(0, middle);
        pen.rotate(turn);
        pen.drawImage(parts[name], (-EGG_WIDE / 2) * SCALE, -STANDS * SCALE - middle, EGG_WIDE * SCALE, EGG_HIGH * SCALE);
        pen.restore();
    }
    function bed(pen, name, much = 1) {
        pen.save();
        pen.globalAlpha = much;
        if (name === 'bed-glow') pen.globalCompositeOperation = 'lighter';
        pen.drawImage(parts[name], footX - BED_FOOT[0] * SCALE, footY - BED_FOOT[1] * SCALE, SIZE.bed[0] * SCALE, SIZE.bed[1] * SCALE);
        pen.restore();
    }

    /** Who climbs out: under the rim of the shell it is only seen inside of it, until it hops out and stands before the egg. */
    function rises({ picture, floor, up, out, high: over }) {
        const high = (VIEW.egg * TALLER) / FIGURE, wide = (high * picture.width) / picture.height, stands = INNER - (1 - up) * DEEP;
        front.save();
        if (out > 0) {
            const soft = front.createRadialGradient(0, 0, 0, 0, 0, SHADOW[0] * VIEW.egg);
            soft.addColorStop(0, `rgba(30, 24, 20, ${0.42 * out})`);
            soft.addColorStop(1, 'rgba(30, 24, 20, 0)');
            front.save();
            front.translate(footX, footY + BEFORE * VIEW.egg);
            front.scale(1, SHADOW[1]);
            front.fillStyle = soft;
            front.fillRect(-VIEW.egg, -VIEW.egg, VIEW.egg * 2, VIEW.egg * 2);
            front.restore();
        } else {
            front.beginPath();
            front.rect(0, 0, VIEW.wide, footY - RIM * VIEW.egg);
            front.ellipse(footX, footY - RIM * VIEW.egg, EGG_WIDE * SCALE * 0.46, RIM * VIEW.egg * 0.9, 0, 0, Math.PI);
            front.clip();
        }
        front.drawImage(picture, footX - wide / 2, footY - (stands - out * (stands + BEFORE) + over) * VIEW.egg - high * floor, wide, high);
        front.restore();
    }

    return {
        back: sheets[0],
        front: sheets[1],
        crystal: { on: parts['ember-crystal'], glow: parts['ember-crystal-glow'] },
        paint({ warmth, step, turn = 0, light = 0, mist = 0, dark = 0, open = null, who = null }, seconds) {
            for (const pen of [back, front]) pen.clearRect(0, 0, VIEW.wide, VIEW.high);
            const breath = 0.88 + 0.12 * Math.sin(seconds * 1.7), glows = Math.min(1, (0.15 + 0.6 * warmth * (1 - 0.7 * dark) + light) * breath), cracks = open ? 2 : Math.min(2, step);
            bed(back, 'bed');
            bed(back, 'bed-glow', glows * 0.75);
            if (open?.open) shell(back, 'shell-low');
            else {
                shell(back, 'egg', { turn });
                if (cracks) { shell(back, `crack-${cracks}`, { turn }); shell(back, `crack-${cracks}-glow`, { turn, much: glows, light: true }); }
            }
            const pen = open?.open ? front : back;
            if (who && !who.out) rises(who);
            if (open?.open) { shell(front, 'shell-low-front'); if (open.top.seen > 0) shell(front, 'shell-top', { ...open.top, much: open.top.seen }); }
            bed(pen, 'bed-front');
            if (who?.out) rises(who);
            if (dark > 0) {
                const shade = pen.createLinearGradient(0, footY - VIEW.egg * 1.05, 0, footY - VIEW.egg * 0.2);
                shade.addColorStop(0, `rgba(${VOID}, 0)`);
                shade.addColorStop(1, `rgba(${VOID}, ${DARK * dark})`);
                pen.globalCompositeOperation = 'source-atop';
                pen.fillStyle = shade;
                pen.fillRect(0, 0, VIEW.wide, VIEW.high);
                pen.globalCompositeOperation = 'source-over';
            }
            if (mist > 0) for (const [i, [x, y, size]] of MIST.entries()) {
                const wide = VIEW.egg * size, drift = Math.sin(seconds * 0.35 + i * 2.1), picture = parts[`mist-${i + 1}`], high = (LOW * wide * picture.height) / picture.width;
                pen.globalAlpha = mist * (0.8 + 0.2 * drift);
                pen.drawImage(picture, footX + (x + drift * 0.05) * VIEW.egg - wide / 2, footY - y * VIEW.egg - high * 0.55, wide, high);
                pen.globalAlpha = 1;
            }
        },
        drop() { for (const one of Object.values(loaded)) if (one) letGo(one); },
    };
}
