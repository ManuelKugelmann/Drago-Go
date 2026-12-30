// The planks that lie ready on the shore, each with what is written on it, and the stock of struts.
import { fittingSize } from '../../letters.js';
import { boardOver, picture } from './art.js';
import { FONT, drawGirder, drawRope, drawStrut, drawTag, tagHalf } from './timber.js';
import { ROPE, STEEL } from './site.js';
import { GOLD, INK, TIMBER } from './themes.js';
import { PANEL, tileOf } from './view.js';

const EDGE = 3; // px a tag over a plank keeps from the window's edge
const RIM = 16; // px of a plank's width its writing leaves free: the board's own rim, and a little wood beside the signs
const LARGE = 24, WORDY = 20, SMALL = 14; // px of the writing on a plank, never smaller than a child reads; WORDY: at most where a plank has five signs or more, so a word does not fill it from edge to edge

const LOW_SIGNS = /[₀-₉]/; // signs that are written small under the line: the base of a logarithm, the bounds of an integral
const fontOf = (size) => `800 ${size}px ${FONT}`;

// A writing in two rows: broken at its first gap ("529" over "− 505") or behind its hyphen ("twenty-" over "four"), or null where it has neither.
function brokenOf(text) {
    const gap = text.search(/[ -]/);
    return gap > 0 ? [text.slice(0, text[gap] === '-' ? gap + 1 : gap), text.slice(gap + 1)] : null;
}

// How a writing stands on its plank of width w: { size, rows }, measured once and kept on the plank. In one line, as large as it has room;
// with small signs under the line ("log₅ 25", "∫₀² 2x dx") in two rows where its letters are larger so; in two rows as well where one line is
// too wide even in the smallest letters; rows null: wider still, it hangs on a tag over the plank.
function writingOf(ctx, plank, w, most) {
    if (plank.wide === w && plank.most === most) return plank.writing;
    const fit = (lines) => fittingSize(ctx, fontOf, lines, { most, least: SMALL, room: w - RIM }), broken = brokenOf(plank.text);
    let size = fit([plank.text]), rows = [plank.text];
    if (broken && LOW_SIGNS.test(plank.text) && fit(broken) > size) [size, rows] = [fit(broken), broken];
    else if (size === SMALL) {
        ctx.font = fontOf(SMALL);
        const has = (row) => ctx.measureText(row).width <= w - 5; // in the smallest letters a row may reach nearly to the plank's edge
        if (!has(plank.text)) rows = broken?.every(has) ? broken : null;
    }
    Object.assign(plank, { wide: w, most, writing: { size, rows } });
    return plank.writing;
}

function board(ctx, x, y, w, h) {
    const painted = picture('kit/board');
    if (painted) return boardOver(ctx, painted, 60, 15, [x, y, w, h]);
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 7);
    ctx.fillStyle = TIMBER.dark;
    ctx.fill();
    ctx.lineWidth = 1.8;
    ctx.strokeStyle = TIMBER.line;
    ctx.stroke();
    ctx.beginPath();
    ctx.roundRect(x + 1.5, y + 1.5, w - 3, h - 11, 6);
    ctx.fillStyle = TIMBER.light;
    ctx.fill();
    ctx.strokeStyle = 'rgb(143 92 48 / 0.45)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    for (const at of [0.17, 0.72]) { ctx.moveTo(x + 7, y + h * at); ctx.quadraticCurveTo(x + w * 0.4, y + h * at + 3, x + w - 8, y + h * at - 1); }
    ctx.stroke();
}

export function drawPile(ctx, view, planks, held, time, call) {
    const most = planks.some((plank) => plank.text.length >= 5) ? WORDY : LARGE; // one size for the whole pile
    const over = []; // words wider than their plank even in the smallest writing, and in two rows: each on a tag of its own over the plank
    planks.forEach((plank, index) => {
        const { x, y, w, h } = tileOf(view, index);
        if (plank.at !== null || held === plank.id) { // its place in the grass
            ctx.beginPath();
            ctx.roundRect(x + 2, y + 2, w - 4, h - 4, 7);
            ctx.fillStyle = 'rgb(60 84 40 / 0.28)';
            ctx.fill();
            return;
        }
        board(ctx, x, y, w, h);
        const { size, rows } = writingOf(ctx, plank, w, most);
        if (!rows) over.push({ text: plank.text, x: x + w / 2, y: y + h / 2 + ((index % view.panel.columns) % 2 ? 0.22 : -0.22) * h });
        else {
            ctx.font = fontOf(size);
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillStyle = INK;
            rows.forEach((row, n) => ctx.fillText(row, x + w / 2, y + h / 2 + (n - (rows.length - 1) / 2) * (size + 1)));
        }
        if (!call) return;
        ctx.beginPath();
        ctx.roundRect(x - 3, y - 3, w + 6, h + 6, 10);
        ctx.lineWidth = 3;
        ctx.strokeStyle = GOLD;
        ctx.globalAlpha = 0.55 + 0.45 * Math.sin(time * 4.5);
        ctx.stroke();
        ctx.globalAlpha = 1;
    });
    for (const { text, x, y } of over) { // a little higher and lower from column to column, so neighbours do not cover each other; none reaches out of the window
        const half = tagHalf(ctx, text, SMALL);
        drawTag(ctx, text, Math.max(EDGE + half, Math.min(view.width - EDGE - half, x)), y, SMALL);
    }
}

/**
 * Within a budget, where the bundle lies otherwise: a short piece of the two things that are sold here, each with what a cell of it costs.
 * each: [{ of, text }]: wood and rope, or wood and steel.
 */
export function drawPrices(ctx, view, each) {
    const { pile, small: k } = view.panel, size = Math.max(SMALL, Math.round(15 * k));
    each.forEach(({ of, text }, row) => {
        const y = pile + PANEL.tile * (0.27 + row * 0.5), half = tagHalf(ctx, text, size);
        const side = Math.min(view.panel.side, view.width - EDGE - 2 * half - 42 * k); // on the narrowest phone they move left, so that the prices end inside the window
        if (of === ROPE) drawRope(ctx, side + 5 * k, y + 5 * k, side + 31 * k, y - 5 * k, 3.4 * k, 1.5, 0);
        else (of === STEEL ? drawGirder : drawStrut)(ctx, side + 5 * k, y + 5 * k, side + 31 * k, y - 5 * k, 8 * k, 0, 0);
        drawTag(ctx, text, side + 40 * k + half, y, size);
    });
}

/** How many struts are left: a bundle of beams and a number. */
export function drawStock(ctx, view, left) {
    const { pile, small: k } = view.panel, middle = pile + PANEL.tile / 2; // k: smaller beside a narrow button
    const size = Math.max(15, Math.round(21 * k)), many = `×${left}`, half = tagHalf(ctx, many, size); // how many are left, on a small plank like the numbers at the gap
    const side = Math.min(view.panel.side, view.width - EDGE - 2 * half - 58 * k); // on the narrowest phone the bundle moves left, so that its number ends inside the window
    ctx.globalAlpha = left ? 1 : 0.45;
    for (let i = Math.min(3, Math.max(1, left)) - 1; i >= 0; i--) {
        ctx.save();
        ctx.translate(side + (27 + i * 2) * k, middle + (8 - i * 9) * k);
        ctx.rotate(-0.32 + i * 0.1);
        ctx.beginPath();
        ctx.roundRect(-23 * k, -4.5 * k, 46 * k, 9 * k, 4.5 * k);
        ctx.fillStyle = i % 2 ? TIMBER.main : TIMBER.light;
        ctx.fill();
        ctx.lineWidth = 1.6;
        ctx.strokeStyle = TIMBER.line;
        ctx.stroke();
        ctx.restore();
    }
    ctx.globalAlpha = 1;
    drawTag(ctx, many, side + 58 * k + half, middle, size);
}
