// The egg as it is seen from far away, in the opening of its cavern: one small picture that lies still.
import { DARKEST } from '../data/egg.js';
import { VIEW, createShell } from './shell.js';

const SIZE = 288; // px of its longer side

/** land: whose egg; warmth: of care/egg.js. -> a canvas as VIEW of shell.js says, only smaller */
export async function eggFromFar(land, { glow, step, lost }) {
    const shell = await createShell(land), share = SIZE / VIEW.high, canvas = Object.assign(document.createElement('canvas'), { width: Math.round(VIEW.wide * share), height: SIZE });
    shell.paint({ warmth: glow, step, dark: Math.min(1, lost / DARKEST) }, 0);
    canvas.getContext('2d').drawImage(shell.back, 0, 0, canvas.width, canvas.height);
    shell.drop();
    return canvas;
}
