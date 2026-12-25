// The supplies that lie ready for the wagon, one on every place of the pile, each with what it weighs on a small tag.
import { PLACES } from './load.js';
import { drawSupply } from './supplies.js';
import { GOLD } from './themes.js';
import { FONT, drawTag } from './timber.js';
import { tileOf } from './view.js';

const WRITING = 13, LEAST = 9; // px of the weight on a tag
const TAG_ROOM = 16; // px of the tag's writing beside its edges

// A place in the grass that something lay on.
function place(ctx, x, y, w, h, size) {
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + h / 2 + 4, size * 0.9, size * 0.66, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgb(60 84 40 / 0.28)';
    ctx.fill();
}

/** The places alone: what lies on them is not drawn here (the money of purse.js). */
export function drawPlaces(ctx, view) {
    for (let index = 0; index < PLACES; index++) {
        const { x, y, w, h } = tileOf(view, index);
        place(ctx, x, y, w, h, Math.min(w * 0.46, h * 0.5));
    }
}

/** loaded: the places whose supply is in the wagon. items: what lies on them, [{ kind, text }]; text: what one weighs, '' where they are only counted. call: the dragon asks for them. */
export function drawDock(ctx, view, loaded, items, time, call) {
    for (let index = 0; index < PLACES; index++) {
        const { x, y, w, h } = tileOf(view, index), size = Math.min(w * 0.46, h * 0.5), { kind, text } = items[index];
        if (loaded[index]) { place(ctx, x, y, w, h, size); continue; }
        drawSupply(ctx, kind, x + w / 2, y + h / 2 + (text ? -3 : 3), size);
        if (text) { // on a tag at its foot: a painting is no ground to write on
            ctx.font = `800 ${WRITING}px ${FONT}`;
            const wide = ctx.measureText(text).width, room = w - TAG_ROOM;
            drawTag(ctx, text, x + w / 2, y + h - 10, wide > room ? Math.max(LEAST, (WRITING * room) / wide) : WRITING);
        }
        if (!call) continue;
        ctx.beginPath();
        ctx.ellipse(x + w / 2, y + h / 2 + 4, size + 4, size * 0.8 + 4, 0, 0, Math.PI * 2);
        ctx.lineWidth = 3;
        ctx.strokeStyle = GOLD;
        ctx.globalAlpha = 0.55 + 0.45 * Math.sin(time * 4.5);
        ctx.stroke();
        ctx.globalAlpha = 1;
    }
}