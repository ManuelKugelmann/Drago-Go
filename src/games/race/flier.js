// The flying dragons as ready pictures: a few moments of the wing beat, each looking left, ahead or right.
// A painted dragon is shown from behind as it is painted (dragons/canvas.js: its own colours, age and build); until
// those pictures are there, and where there are none, back.js draws one, each moment when it is first to be seen. Here is
// only the stock of pictures and how one is put on the screen.
import { sheet } from './art.js';
import { dragonStripSteps } from '../../dragons/canvas.js';
import { asPainted } from '../../dragons/kinds.js';
import { isPainted, sheetOf, turnsOf } from '../../dragons/painted/sheets.js';
import { STRETCHED } from '../../dragons/painted/canvas.js';
import { tallOf } from '../../dragons/painted/body.js';
import { drawBack, lookOf, BACK_BOX } from './back.js';
import { individual } from '../../dragons/painted/figure.js';

const WIDE = BACK_BOX.right - BACK_BOX.left, TALL = BACK_BOX.bottom - BACK_BOX.top;
const PAD = 6;
const BEATS = 8; // moments of one wing beat
// A painted picture is a square. Of its side, a grown dragon's wings take WIDE and its feet stand at FEET from the
// top, the middle of its body UP above them; a young one is smaller (tallOf) and stands on the same spot.
const PAINTED = { wide: 1.11 * STRETCHED.height, feet: STRETCHED.floor, up: 0.5 * STRETCHED.height };
const LEVEL = 0.9;         // how far it is stretched out (dragons/painted/level.js)
const INTO = 0.22;        // head first into a curve, the tail swings out: how far the picture is sheared at full lean
const PITCH = 0.16;       // so much more of its back is seen in a climb, and less in a dive

/** Has the paintings of this dragon fetched, before its flier is made. */
export function expectFlier(dragon) {
    const shown = asPainted(dragon);
    if (isPainted(shown)) turnsOf(shown);
}

// Orders the painted pictures of the wing beat.
function orderPainted(flier, kind, span) {
    const dragon = asPainted(kind);
    if (!isPainted(dragon)) return;
    flier.awaited = true;
    Promise.all([sheetOf(dragon).ready, turnsOf(dragon)]).then(([worked, views]) => {
        if (!worked || !views) { flier.awaited = false; return; }
        const tall = tallOf(dragon.growth), size = Math.ceil(span / (PAINTED.wide * tall) / Math.min(2, window.devicePixelRatio || 1));
        flier.tall = tall;
        flier.coming = dragonStripSteps(dragon, size, { view: 'back', action: 'fly', level: LEVEL, frames: BEATS, growth: dragon.growth, mood: 'happy' });
    });
}

/** Paints one more of the ordered pictures, for one of these fliers: call once per picture of the game, so the flight never waits. */
export function paintOne(fliers) {
    const flier = fliers.find((each) => each.coming);
    if (!flier || flier.coming.next()) return;
    flier.painted = flier.coming.canvas;
    flier.coming = null;
    flier.awaited = false;
    flier.stock.width = 0; // the drawn ones are given back
}

/** Whether all of them look as they will throughout the flight. */
export const settled = (fliers) => fliers.every((flier) => !flier.awaited);

function drawPainted(ctx, { painted, tall }, column, span, turn, climb) {
    const cell = painted.width / BEATS, side = span / (PAINTED.wide * tall);
    ctx.transform(1, 0, -INTO * turn, 1 + PITCH * climb, 0, 0);
    ctx.drawImage(painted, column * cell, 0, cell, painted.height, -side / 2, -side * (PAINTED.feet - PAINTED.up * tall), side, side);
}

/** span: width from wing tip to wing tip in device px. turns: the directions it looks, e.g. [-1, 0, 1]. */
export function prepareFlier(dragon, span, turns) {
    const look = lookOf(dragon), scale = span / WIDE;
    const width = Math.ceil(span + 2 * PAD), height = Math.ceil(TALL * scale + 2 * PAD);
    const plain = sheet(width, height), ctx = plain.getContext('2d'), stock = sheet(width * BEATS, height * turns.length), tinted = stock.getContext('2d'), there = new Set();
    // No two of a species have quite the same colour. Laid over the finished picture in one go: with the filter set
    // while drawing, every single stroke would cost a layer of its own.
    tinted.filter = individual(dragon, dragon.growth).filter;
    function draw(beat, row) {
        const key = row * BEATS + beat, phase = (beat / BEATS) * Math.PI * 2, turn = turns[row];
        if (there.has(key)) return;
        there.add(key);
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, width, height);
        ctx.setTransform(scale, 0, 0, scale, PAD - BACK_BOX.left * scale, PAD - BACK_BOX.top * scale);
        drawBack(ctx, look, { flap: Math.sin(phase), turn, sway: -0.55 * turn + 0.4 * Math.sin(phase + 1.2) });
        tinted.drawImage(plain, beat * width, row * height);
    }
    const flier = { stock, draw, width, height, turns, middle: [PAD - BACK_BOX.left * scale, PAD - BACK_BOX.top * scale], span, coming: null, awaited: false, painted: null, tall: 1 };
    orderPainted(flier, dragon, span);
    return flier;
}

/** x, y: the middle of its body, span: css px from tip to tip, beat: 0..1 of a wing beat, turn: -1..1, roll: radians, climb: -1 dives .. 1 climbs. */
export function drawFlier(ctx, flier, x, y, span, beat, turn, roll, climb = 0) {
    const { stock, width, height, turns, middle } = flier;
    const scale = span / flier.span, column = Math.floor((((beat % 1) + 1) % 1) * BEATS) % BEATS;
    if (flier.painted) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(roll);
        drawPainted(ctx, flier, column, span, turn, climb);
        ctx.restore();
        return;
    }
    let row = 0;
    for (let i = 1; i < turns.length; i++) if (Math.abs(turns[i] - turn) < Math.abs(turns[row] - turn)) row = i;
    flier.draw(column, row);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(roll);
    ctx.drawImage(stock, column * width, row * height, width, height, -middle[0] * scale, -middle[1] * scale, width * scale, height * scale);
    ctx.restore();
}
