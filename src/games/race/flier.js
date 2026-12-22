// The gliding dragons as ready pictures: a few moments of the wing beat, each looking left, ahead or right.
// What one looks like is drawn by back.js; here is only the stock of pictures and how one is put on the screen.
import { sheet } from './art.js';
import { drawBack, lookOf, BACK_BOX } from './back.js';
import { individual } from '../../dragons/painted/figure.js';

const WIDE = BACK_BOX.right - BACK_BOX.left, TALL = BACK_BOX.bottom - BACK_BOX.top;
const PAD = 6;
const BEATS = 8; // moments of one wing beat

/** span: width from wing tip to wing tip in device px. turns: the directions it looks, e.g. [-1, 0, 1]. */
export function prepareFlier(dragon, span, turns) {
    const look = lookOf(dragon), scale = span / WIDE;
    const width = Math.ceil(span + 2 * PAD), height = Math.ceil(TALL * scale + 2 * PAD);
    const plain = sheet(width * BEATS, height * turns.length), ctx = plain.getContext('2d');
    turns.forEach((turn, row) => {
        for (let beat = 0; beat < BEATS; beat++) {
            const phase = (beat / BEATS) * Math.PI * 2;
            ctx.setTransform(scale, 0, 0, scale, beat * width + PAD - BACK_BOX.left * scale, row * height + PAD - BACK_BOX.top * scale);
            drawBack(ctx, look, { flap: Math.sin(phase), turn, sway: -0.55 * turn + 0.4 * Math.sin(phase + 1.2) });
        }
    });
    // No two of a species have quite the same colour. Laid over the finished sheet in one go: with the filter set
    // while drawing, every single stroke would cost a layer as large as the sheet.
    const stock = sheet(plain.width, plain.height), tinted = stock.getContext('2d');
    tinted.filter = individual(dragon, dragon.growth).filter;
    tinted.drawImage(plain, 0, 0);
    plain.width = 0;
    return { stock, width, height, turns, middle: [PAD - BACK_BOX.left * scale, PAD - BACK_BOX.top * scale], span };
}

/** x, y: the middle of its body, span: css px from tip to tip, beat: 0..1 of a wing beat, turn: -1..1, roll: radians. */
export function drawFlier(ctx, flier, x, y, span, beat, turn, roll) {
    const { stock, width, height, turns, middle } = flier;
    const scale = span / flier.span, column = Math.floor((((beat % 1) + 1) % 1) * BEATS) % BEATS;
    let row = 0;
    for (let i = 1; i < turns.length; i++) if (Math.abs(turns[i] - turn) < Math.abs(turns[row] - turn)) row = i;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(roll);
    ctx.drawImage(stock, column * width, row * height, width, height, -middle[0] * scale, -middle[1] * scale, width * scale, height * scale);
    ctx.restore();
}
