// The egg as it is seen from far away, in the opening of its cavern: one small picture of it in a nest, that lies still.
import { artPath } from '../art.js';
import { DARKEST } from '../data/egg.js';
import { letGo, sizeOf, unpacked } from '../unpacked.js';
import { COALS, VIEW, createShell } from './shell.js';

const SIZE = 288; // px of its longer side
const NEST = { scale: 1.36, middle: [207, 88], half: [132, 50] }; // things/nest.webp: how large in VIEW; px there: the middle of its opening, half its width and height

/** land: whose egg; seed: its own; warmth: of care/egg.js. -> a canvas as VIEW of shell.js says, only smaller */
export async function eggFromFar(land, seed, { glow, step, lost }) {
    const [shell, nest] = await Promise.all([createShell(land, { seed }), unpacked(artPath('things/nest')).catch(() => null)]), share = SIZE / VIEW.high;
    const canvas = Object.assign(document.createElement('canvas'), { width: Math.round(VIEW.wide * share), height: SIZE }), pen = canvas.getContext('2d');
    shell.paint({ warmth: glow, step, dark: Math.min(1, lost / DARKEST) }, 0);
    pen.scale(share, share);
    if (nest) {
        const [wide, high] = sizeOf(nest).map((px) => px * NEST.scale), [x, y] = NEST.middle.map((px) => px * NEST.scale), top = VIEW.foot[1] - high, up = VIEW.foot[1] - COALS.behind - (top + y); // the nest stands where the egg would; so much higher lie the embers in it
        const draw = () => pen.drawImage(nest, VIEW.foot[0] - x, top, wide, high);
        draw();
        pen.drawImage(shell.back, 0, -up);
        pen.beginPath(); // its rim before the egg: all below the front edge of the opening
        pen.moveTo(0, top + y);
        pen.ellipse(VIEW.foot[0], top + y, NEST.half[0] * NEST.scale, NEST.half[1] * NEST.scale, 0, Math.PI, 0, true);
        for (const [px, py] of [[VIEW.wide, top + y], [VIEW.wide, VIEW.high], [0, VIEW.high]]) pen.lineTo(px, py);
        pen.clip();
        draw();
        letGo(nest);
    } else pen.drawImage(shell.back, 0, 0);
    shell.drop();
    return canvas;
}
