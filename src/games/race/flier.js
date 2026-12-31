// The flying dragons as ready pictures: a few moments of the wing beat, each looking left, ahead or right.
// A painted dragon is shown from behind as it is painted (dragons/canvas.js: its own colours, age and build). Where there
// are no such pictures, back.js draws one, each moment when it is first to be seen; until they are there, that one is a pale
// shape in the mist, out of which the painted one comes. Here is only the stock of pictures and how one is put on the screen.
import { sheet } from './art.js';
import { inHour } from '../hour.js';
import { dragonStripSteps } from '../../dragons/canvas.js';
import { asPainted } from '../../dragons/kinds.js';
import { isPainted, turnsOf } from '../../dragons/painted/sheets.js';
import { STRETCHED } from '../../dragons/painted/canvas.js';
import { tallOf } from '../../dragons/painted/body.js';
import { drawBack, lookOf, BACK_BOX } from './back.js';
import { individual } from '../../dragons/painted/figure.js';
import { roomAround } from '../../dragons/painted/room.js';

const WIDE = BACK_BOX.right - BACK_BOX.left, TALL = BACK_BOX.bottom - BACK_BOX.top;
const PAD = 6;
const BEATS = 8; // moments of one wing beat
// A painted picture is a square. Of its side, a grown dragon's wings take WIDE and its feet stand at FEET from the
// top, the middle of its body UP above them; a young one is smaller (tallOf) and stands on the same spot.
const PAINTED = { wide: 1.11 * STRETCHED.height, feet: STRETCHED.floor, up: 0.5 * STRETCHED.height };
const LEVEL = 0.9;         // how far it is stretched out (dragons/painted/level.js)
const INTO = 0.22;        // head first into a curve, the tail swings out: how far the picture is sheared at full lean
const TRIAL = 128;        // px of the small picture that tells how much of its square a dragon fills
const MIST = 0.85;        // how thick the mist lies on a dragon that is still being painted
const OUT = 12;           // pictures of the game in which the painted one comes out of it
const PITCH = 0.16;       // so much more of its back is seen in a climb, and less in a dive
const PATIENT = 60000;    // ms a dragon's 3D form is waited for before its painting stands in, which looks like another dragon: most of a flight. Until the form is there the flight has its own stand-ins, a shadow, a shape in the mist and the drawn dragon, out of which the form then comes

/** Has the paintings of this dragon fetched, before its flier is made. */
export function expectFlier(dragon) {
    const shown = asPainted(dragon);
    if (isPainted(shown)) turnsOf(shown);
}

// Orders the painted pictures of the wing beat.
function orderPainted(flier, kind, span, place) {
    const dragon = asPainted(kind);
    if (!isPainted(dragon)) return;
    flier.awaited = true;
    turnsOf(dragon).then((views) => {
        if (!views) { flier.awaited = false; return; }
        const tall = tallOf(dragon.growth), size = Math.ceil(span / (PAINTED.wide * tall) / Math.min(2, window.devicePixelRatio || 1));
        flier.tall = tall;
        flier.coming = dragonStripSteps(dragon, size, { view: 'back', action: 'fly', level: LEVEL, frames: BEATS, growth: dragon.growth, mood: 'happy', place, patient: PATIENT });
    }).catch(() => { flier.awaited = false; }); // it flies as it is drawn
}

// The pictures of the wing beat without the empty room round them, that is half of it. -> { canvas, x, y: where one begins in its square, wide, high, cell: px }
function trimmed(strip, light) {
    const cell = strip.height, small = sheet(TRIAL, TRIAL), ctx = small.getContext('2d'), middle = TRIAL / 2;
    for (let i = 0; i < BEATS; i++) ctx.drawImage(strip, i * cell, 0, cell, cell, 0, 0, TRIAL, TRIAL); // all moments on top of each other
    const { left, right, up, down } = roomAround(ctx.getImageData(0, 0, TRIAL, TRIAL).data, TRIAL, TRIAL, [middle, middle]);
    const before = (reach) => Math.max(0, Math.floor(((middle - reach - 1) * cell) / TRIAL)), after = (reach) => Math.min(cell, Math.ceil(((middle + reach + 1) * cell) / TRIAL));
    const x = before(left), y = before(up), wide = after(right) - x, high = after(down) - y, canvas = sheet(wide * BEATS, high), into = canvas.getContext('2d');
    for (let i = 0; i < BEATS; i++) into.drawImage(strip, i * cell + x, y, wide, high, i * wide, 0, wide, high);
    strip.width = 0;
    return { canvas: inHour(canvas, light), x, y, wide, high, cell };
}

/** Paints one more of the ordered pictures, for one of these fliers: call once per picture of the game, so the flight never waits. */
export function paintOne(fliers) {
    const flier = fliers.find((each) => each.coming);
    if (!flier || flier.coming.next()) return;
    const { coming } = flier, take = () => { flier.painted = trimmed(coming.canvas, flier.light); };
    take();
    // a flight keeps the look it began with: a form that comes when the dragon has been seen is not taken any more, the next flight has it from the start
    coming.renewed(() => { if (flier.out) coming.canvas.width = 0; else take(); });
    flier.coming = null;
    flier.awaited = false;
}

/** Whether all of them look as they will throughout the flight. */
export const settled = (fliers) => fliers.every((flier) => !flier.awaited);

function drawPainted(ctx, { painted, tall }, column, span, turn, climb) {
    const { canvas, x, y, wide, high, cell } = painted, side = span / (PAINTED.wide * tall), part = side / cell;
    ctx.transform(1, 0, -INTO * turn, 1 + PITCH * climb, 0, 0);
    ctx.drawImage(canvas, column * wide, 0, wide, high, x * part - side / 2, y * part - side * (PAINTED.feet - PAINTED.up * tall), wide * part, high * part);
}

/** span: width from wing tip to wing tip in device px. turns: the directions it looks, e.g. [-1, 0, 1]. light: the hour on it, as of data/light.js; null by day. mist: the colour of the far ground. place: whose colours it has on its shaded side (dragonStripSteps). */
export function prepareFlier(dragon, span, turns, light, mist, place) {
    const look = lookOf(dragon), scale = span / WIDE;
    const width = Math.ceil(span + 2 * PAD), height = Math.ceil(TALL * scale + 2 * PAD);
    const plain = sheet(width, height), ctx = plain.getContext('2d'), stock = sheet(width * BEATS, height * turns.length), tinted = stock.getContext('2d'), there = new Set();
    // No two of a species have quite the same colour. Laid over the finished picture in one go: with the filter set
    // while drawing, every single stroke would cost a layer of its own.
    const filter = individual(dragon, dragon.growth).filter;
    let veiled = null;
    function draw(beat, row) {
        const key = row * BEATS + beat, phase = (beat / BEATS) * Math.PI * 2, turn = turns[row], left = beat * width, top = row * height;
        const hidden = flier.awaited || flier.painted !== null; // it is still to come, or just coming
        if (veiled !== hidden) { veiled = hidden; there.clear(); }
        if (there.has(key)) return;
        there.add(key);
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, width, height);
        ctx.setTransform(scale, 0, 0, scale, PAD - BACK_BOX.left * scale, PAD - BACK_BOX.top * scale);
        drawBack(ctx, look, { flap: Math.sin(phase), turn, sway: -0.55 * turn + 0.4 * Math.sin(phase + 1.2) });
        tinted.clearRect(left, top, width, height);
        tinted.filter = filter;
        tinted.drawImage(plain, left, top);
        tinted.filter = 'none';
        if (!veiled) return;
        tinted.globalCompositeOperation = 'source-atop';
        tinted.globalAlpha = MIST;
        tinted.fillStyle = mist;
        tinted.fillRect(left, top, width, height);
        tinted.globalCompositeOperation = 'source-over';
        tinted.globalAlpha = 1;
    }
    const flier = { stock, draw, width, height, turns, middle: [PAD - BACK_BOX.left * scale, PAD - BACK_BOX.top * scale], span, coming: null, awaited: false, painted: null, out: 0, tall: 1, light };
    orderPainted(flier, dragon, span, place);
    return flier;
}

/** x, y: the middle of its body, span: css px from tip to tip, beat: 0..1 of a wing beat, turn: -1..1, roll: radians, climb: -1 dives .. 1 climbs. */
export function drawFlier(ctx, flier, x, y, span, beat, turn, roll, climb = 0) {
    const { stock, width, height, turns, middle } = flier;
    const scale = span / flier.span, column = Math.floor((((beat % 1) + 1) % 1) * BEATS) % BEATS;
    const clear = ctx.globalAlpha;
    if (flier.painted) {
        flier.out = Math.min(1, flier.out + 1 / OUT);
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(roll);
        ctx.globalAlpha = clear * flier.out;
        drawPainted(ctx, flier, column, span, turn, climb);
        ctx.restore();
        if (flier.out === 1) { stock.width = 0; return; } // the drawn ones are given back
    }
    let row = 0;
    for (let i = 1; i < turns.length; i++) if (Math.abs(turns[i] - turn) < Math.abs(turns[row] - turn)) row = i;
    flier.draw(column, row);
    ctx.save();
    ctx.globalAlpha = clear * (1 - flier.out);
    ctx.translate(x, y);
    ctx.rotate(roll);
    ctx.drawImage(stock, column * width, row * height, width, height, -middle[0] * scale, -middle[1] * scale, width * scale, height * scale);
    ctx.restore();
}
