// The egg on its embers as two pictures for a scene: one lies in the nest, behind its rim, the other before it. Painted parts (public/art/hatch/), coloured for the land the egg comes from.
import { artPath } from '../art.js';
import { SHELLS } from '../data/egg.js';
import { letGo, unpacked } from '../unpacked.js';
import { DRAWN, SIZE } from './drawn.js';

const PARTS = Object.keys(DRAWN), LAYER = ['egg', 'shell-low-front', 'shell-top'];
/** px of both pictures; where the egg stands in them, and how high it is there */
export const VIEW = { wide: 640, high: 640, foot: [320, 520], egg: 280 };
const [EGG_WIDE, EGG_HIGH] = SIZE.egg, SCALE = VIEW.egg / EGG_HIGH, STANDS = 386; // px: where the egg stands in its own picture
// The embers are all of the bed's picture without its stones, px there: their middle, half their width and height; and so far they lie behind the egg's foot, px of VIEW
export const COALS = { at: [265, 98], half: [214, 62], behind: 92 };
/** The hatchling: so much higher than the egg, it fills so much of its picture, and as a share of the egg's height: how high it stands in the shell. */
export const TALLER = 1.3, FIGURE = 0.85, INNER = 0.2;
const DEEP = 0.95, RIM = 0.46; // as shares of the egg's height: how far down it comes from, where the shell's front rim is
const HALO = 1.25, EMBER = '#ff9a3c', MIST = [[-0.5, 0.12, 1.2], [0.52, 0.16, 1.1], [0.05, -0.02, 1.5]], LOW = 0.62, VOID = [52, 30, 74], DARK = 0.62; // a wisp each: x, y from the foot as shares of the egg's height, size; it lies on the ground, so it is that much flatter; the colour of the void, and how far it covers what it has taken embers from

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

/** The embers without the stones round them: they lie in a nest. */
function coalsOf(picture) {
    const canvas = Object.assign(document.createElement('canvas'), { width: picture.width, height: picture.height }), pen = canvas.getContext('2d'), [wide, high] = COALS.half;
    pen.translate(...COALS.at);
    pen.scale(1, high / wide);
    const soft = pen.createRadialGradient(0, 0, wide * 0.8, 0, 0, wide);
    soft.addColorStop(0, '#000');
    soft.addColorStop(1, 'rgba(0, 0, 0, 0)');
    pen.fillStyle = soft;
    pen.fillRect(-wide, -wide, wide * 2, wide * 2);
    pen.setTransform(1, 0, 0, 1, 0, 0);
    pen.globalCompositeOperation = 'source-in';
    pen.drawImage(picture, 0, 0);
    return canvas;
}

/** land: a category of dragons. -> { back, front: canvases, paint(state, seconds), crystal: { on, glow }, drop() }
 *  state: { warmth: 0..1, step, turn, light: 0..1 more through the cracks, mist: 0..1, dark: 0..1 how far the void has crept up, open: null or opening() of motion.js, who: null or { picture, floor, up } of the hatchling, as long as it is in the shell } */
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
    parts.bed = coalsOf(loaded.bed);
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
        pen.drawImage(parts[name], footX - COALS.at[0] * SCALE, footY - COALS.behind - COALS.at[1] * SCALE, SIZE.bed[0] * SCALE, SIZE.bed[1] * SCALE);
        pen.restore();
    }

    /** The light of the embers in the air over them. */
    function shines(much) {
        const [wide, high] = COALS.half.map((px) => px * SCALE * HALO), air = back.createRadialGradient(0, 0, 0, 0, 0, wide);
        for (const [at, share] of [[0, 0.62], [0.45, 0.3], [1, 0]]) air.addColorStop(at, `rgba(255, 150, 62, ${share * much})`);
        back.save();
        back.translate(footX, footY - COALS.behind);
        back.scale(1, (high * 1.6) / wide);
        back.fillStyle = air;
        back.fillRect(-wide, -wide, wide * 2, wide * 2);
        back.restore();
    }

    /** Who climbs out: under the rim of the shell it is only seen inside of it. */
    function rises({ picture, floor, up }) {
        const high = (VIEW.egg * TALLER) / FIGURE, wide = (high * picture.width) / picture.height, stands = INNER - (1 - up) * DEEP;
        back.save();
        back.beginPath();
        back.rect(0, 0, VIEW.wide, footY - RIM * VIEW.egg);
        back.ellipse(footX, footY - RIM * VIEW.egg, EGG_WIDE * SCALE * 0.46, RIM * VIEW.egg * 0.9, 0, 0, Math.PI);
        back.clip();
        back.drawImage(picture, footX - wide / 2, footY - stands * VIEW.egg - high * floor, wide, high);
        back.restore();
    }

    return {
        back: sheets[0],
        front: sheets[1],
        crystal: { on: parts['ember-crystal'], glow: parts['ember-crystal-glow'] },
        paint({ warmth, step, turn = 0, light = 0, mist = 0, dark = 0, open = null, who = null }, seconds) {
            for (const pen of [back, front]) pen.clearRect(0, 0, VIEW.wide, VIEW.high);
            const breath = 0.88 + 0.12 * Math.sin(seconds * 1.7), glows = Math.min(1, (0.15 + 0.6 * warmth * (1 - 0.7 * dark) + light) * breath), cracks = open ? 2 : Math.min(2, step);
            bed(back, 'bed');
            bed(back, 'bed-glow', glows);
            shines(glows);
            if (open?.open) shell(back, 'shell-low');
            else {
                shell(back, 'egg', { turn });
                if (cracks) { shell(back, `crack-${cracks}`, { turn }); shell(back, `crack-${cracks}-glow`, { turn, much: glows, light: true }); }
            }
            if (who) rises(who);
            if (open?.open) { shell(back, 'shell-low-front'); if (open.top.seen > 0) shell(front, 'shell-top', { ...open.top, much: open.top.seen }); }
            if (dark > 0) {
                const shade = back.createLinearGradient(0, footY - VIEW.egg * 1.05, 0, footY - VIEW.egg * 0.2);
                shade.addColorStop(0, `rgba(${VOID}, 0)`);
                shade.addColorStop(1, `rgba(${VOID}, ${DARK * dark})`);
                back.globalCompositeOperation = 'source-atop';
                back.fillStyle = shade;
                back.fillRect(0, 0, VIEW.wide, VIEW.high);
                back.globalCompositeOperation = 'source-over';
            }
            if (mist > 0) for (const [i, [x, y, size]] of MIST.entries()) {
                const wide = VIEW.egg * size, drift = Math.sin(seconds * 0.35 + i * 2.1), picture = parts[`mist-${i + 1}`], high = (LOW * wide * picture.height) / picture.width;
                front.globalAlpha = mist * (0.8 + 0.2 * drift);
                front.drawImage(picture, footX + (x + drift * 0.05) * VIEW.egg - wide / 2, footY - y * VIEW.egg - high * 0.55, wide, high);
                front.globalAlpha = 1;
            }
        },
        drop() { for (const one of Object.values(loaded)) if (one) letGo(one); },
    };
}
