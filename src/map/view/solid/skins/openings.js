// Windows, doors, shutters and flower boxes, shared by all facades. A facade is a sheet of 4 x 4 cells, one window each; its lowest row is the ground floor.
// glass: the same panes in white on black, they light up in the evening.
import { SIZE, TAU, own, tone } from './brush.js';

export const CELL = SIZE / 4;
/** The window in a cell: how wide, how high, how far below the top of the cell. */
export const PANE = { w: 38, h: 58, top: 34 };
/** Shutters, doors and frames are painted in pure green: every house has a colour of its own for them, the material puts it in (materials.js). */
const TRIM = 'rgb(0, 190, 0)', TRIM_DARK = 'rgb(0, 128, 0)', TRIM_LIGHT = 'rgb(0, 235, 0)';

export function pane(ctx, glass, x, y, w, h, arch) {
    const form = (pen, by) => { pen.beginPath(); pen.roundRect(x - by, y - by, w + by * 2, h + by * 2, arch ? [w * 0.5, w * 0.5, 2, 2] : 3); pen.fill(); };
    ctx.fillStyle = tone(0.8, 0.2, 0.6); form(ctx, 8);
    ctx.fillStyle = tone(1.12, 0.1); form(ctx, 6);
    ctx.fillStyle = 'rgba(62, 84, 108, 1)'; form(ctx, 0);
    glass.fillStyle = '#fff'; form(glass, 0);
    // the sky in the glass, and the bars of the window
    ctx.fillStyle = 'rgba(150, 186, 206, 0.5)';
    ctx.beginPath(); ctx.moveTo(x + 3, y + h * 0.55); ctx.lineTo(x + w * 0.65, y + 4); ctx.lineTo(x + w - 3, y + 4); ctx.lineTo(x + 3, y + h * 0.9); ctx.fill();
    for (const pen of [ctx, glass]) {
        pen.fillStyle = pen === ctx ? tone(1.1, 0.1) : '#000';
        pen.fillRect(x + w / 2 - 2, y, 4, h);
        pen.fillRect(x, y + h * 0.42, w, 4);
    }
}

/** A door with a round top and a step; x, y: the upper left corner of its cell. */
export function door(ctx, x, y) {
    ctx.fillStyle = tone(1.12, 0.1); ctx.beginPath(); ctx.roundRect(x + 36, y + 30, 56, 98, [28, 28, 0, 0]); ctx.fill();
    ctx.fillStyle = TRIM; ctx.beginPath(); ctx.roundRect(x + 43, y + 37, 42, 91, [21, 21, 0, 0]); ctx.fill();
    // boards, and two panels that catch the light
    ctx.fillStyle = TRIM_DARK; ctx.fillRect(x + 62.5, y + 38, 3, 90);
    ctx.fillStyle = TRIM_LIGHT; for (const side of [48, 69]) { ctx.beginPath(); ctx.roundRect(x + side, y + 62, 11, 26, 2); ctx.fill(); ctx.beginPath(); ctx.roundRect(x + side, y + 94, 11, 26, 2); ctx.fill(); }
    ctx.fillStyle = own('#f0c860'); ctx.beginPath(); ctx.arc(x + 61, y + 92, 2.6, 0, TAU); ctx.fill();
    ctx.fillStyle = tone(0.86); ctx.fillRect(x + 28, y + 120, 72, 8);
}

/** Open shutters on both sides of a window. */
export function shutters(ctx, x, y, w, h) {
    for (const sx of [x - 24, x + w + 8]) {
        ctx.fillStyle = tone(0.62, 0.1, 0.5); ctx.fillRect(sx + 2, y - 2, 17, h + 10);
        ctx.fillStyle = TRIM; ctx.beginPath(); ctx.roundRect(sx, y - 5, 16, h + 10, 2); ctx.fill();
        for (let line = 0; line < 7; line++) { ctx.fillStyle = TRIM_DARK; ctx.fillRect(sx + 3, y + line * 8.5, 10, 3); ctx.fillStyle = TRIM_LIGHT; ctx.fillRect(sx + 3, y + line * 8.5 + 3, 10, 1.6); }
    }
}

/** The sill with its shadow; it is there under every window. */
export function sill(ctx, x, y, w, h) {
    ctx.fillStyle = tone(0.72, 0.2, 0.7); ctx.fillRect(x - 9, y + h + 12, w + 18, 4);
    ctx.fillStyle = tone(1.14, 0.2); ctx.fillRect(x - 9, y + h + 6, w + 18, 7);
}

/** A row of flowers and leaves from x on, w wide, around the height y. */
export function flowers({ ctx, between }, x, y, w) {
    const count = Math.round(w / 4);
    for (let i = 0; i < count; i++) {
        ctx.fillStyle = i % 3 ? own('#6f8f46', between(0.8, 1.15)) : i % 2 ? own('#e8485c') : own('#ffbe4a');
        ctx.beginPath(); ctx.arc(x + (i / (count - 1)) * w, y + between(0, 7), between(3.5, 6), 0, TAU); ctx.fill();
    }
}
