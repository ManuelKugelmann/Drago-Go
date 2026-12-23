// The flying dragons as ready pictures: a few moments of the wing beat, each looking left, ahead or right.
// A painted dragon is shown from behind as it is painted (dragons/canvas.js: its own colours, age and build); until
// those pictures are there, and where there are none, back.js draws one. Here is only the stock of pictures and how
// one is put on the screen.
import { sheet } from './art.js';
import { dragonStripSteps } from '../../dragons/canvas.js';
import { isPainted, sheetOf, turnsOf } from '../../dragons/painted/sheets.js';
import { tallOf } from '../../dragons/painted/body.js';
import { drawBack, lookOf, BACK_BOX } from './back.js';
import { individual } from '../../dragons/painted/figure.js';

const WIDE = BACK_BOX.right - BACK_BOX.left, TALL = BACK_BOX.bottom - BACK_BOX.top;
const PAD = 6;
const BEATS = 8; // moments of one wing beat
// A painted picture is a square. Of its side, a grown dragon's wings take WIDE and its feet stand at FEET from the
// top, the middle of its body UP above them; a young one is smaller (tallOf) and stands on the same spot.
const PAINTED = { wide: 0.89, feet: 0.86, up: 0.4 };
const ASIDE = [0.8, 0.6]; // lean from which a painted dragon shows its side, and under which it shows its back again
const TURNING = 0.14;     // seconds over which one view gives way to the other

// Orders the painted pictures of the wing beat: from behind, and for a dragon that changes lanes from half behind.
function orderPainted(flier, dragon, span, aside) {
    if (!isPainted(dragon)) return;
    flier.awaited = true;
    Promise.all([sheetOf(dragon).ready, turnsOf(dragon)]).then(([worked, views]) => {
        if (!worked || !views) { flier.awaited = false; return; }
        const tall = tallOf(dragon.growth), size = Math.ceil(span / (PAINTED.wide * tall) / Math.min(2, window.devicePixelRatio || 1));
        const strip = (view) => [view, dragonStripSteps(dragon, size, { view, action: 'fly', frames: BEATS, growth: dragon.growth, mood: 'happy' })];
        flier.tall = tall;
        flier.coming = aside ? [strip('back'), strip('halfBack')] : [strip('back')];
    });
}

/** Paints one more of the ordered pictures, for one of these fliers: call once per picture of the game, so the flight never waits. */
export function paintOne(fliers) {
    const flier = fliers.find((each) => each.coming);
    if (!flier) return;
    const [view, strip] = flier.coming[0];
    if (strip.next()) return;
    flier.coming.shift();
    (flier.painted ??= {})[view] = strip.canvas;
    if (!flier.coming.length) { flier.coming = null; flier.awaited = false; flier.stock.width = 0; } // the drawn ones are given back
}

/** Whether all of them look as they will throughout the flight. */
export const settled = (fliers) => fliers.every((flier) => !flier.awaited);

function drawPainted(ctx, flier, picture, column, span, mirrored) {
    const cell = picture.width / BEATS, side = span / (PAINTED.wide * flier.tall);
    if (mirrored) ctx.scale(-1, 1); // painted going away to the right
    ctx.drawImage(picture, column * cell, 0, cell, picture.height, -side / 2, -side * (PAINTED.feet - PAINTED.up * flier.tall), side, side);
    if (mirrored) ctx.scale(-1, 1);
}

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
    const flier = { stock, width, height, turns, middle: [PAD - BACK_BOX.left * scale, PAD - BACK_BOX.top * scale], span, coming: null, awaited: false, painted: null, tall: 1, aside: false, turned: 0 };
    orderPainted(flier, dragon, span, turns.length > 1);
    return flier;
}

/** x, y: the middle of its body, span: css px from tip to tip, beat: 0..1 of a wing beat, turn: -1..1, roll: radians, dt: seconds since its last picture. */
export function drawFlier(ctx, flier, x, y, span, beat, turn, roll, dt = 0) {
    const { stock, width, height, turns, middle } = flier;
    const scale = span / flier.span, column = Math.floor((((beat % 1) + 1) % 1) * BEATS) % BEATS;
    if (flier.painted && !flier.coming) {
        const { back, halfBack } = flier.painted, before = ctx.globalAlpha;
        flier.aside = Boolean(halfBack) && Math.abs(turn) > ASIDE[flier.aside ? 1 : 0];
        if (flier.aside) flier.left = turn < 0;
        flier.turned = Math.max(0, Math.min(1, flier.turned + (flier.aside ? dt : -dt) / TURNING));
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(roll);
        if (flier.turned < 1) drawPainted(ctx, flier, back, column, span, false);
        if (flier.turned > 0) { // one view fades into the other, so the turn does not jump
            ctx.globalAlpha = before * flier.turned;
            drawPainted(ctx, flier, halfBack, column, span, flier.left);
        }
        ctx.restore();
        ctx.globalAlpha = before;
        return;
    }
    let row = 0;
    for (let i = 1; i < turns.length; i++) if (Math.abs(turns[i] - turn) < Math.abs(turns[row] - turn)) row = i;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(roll);
    ctx.drawImage(stock, column * width, row * height, width, height, -middle[0] * scale, -middle[1] * scale, width * scale, height * scale);
    ctx.restore();
}
