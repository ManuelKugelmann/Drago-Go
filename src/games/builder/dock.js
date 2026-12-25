// The pumpkins that lie ready for the wagon, one on every place of the pile, each with what it weighs written on it.
import { PLACES } from './load.js';
import { GOLD, INK } from './themes.js';
import { FONT } from './timber.js';
import { tileOf } from './view.js';
import { drawPumpkin } from './wagon.js';

const WRITING = 14, LEAST = 9; // px of the weight on a pumpkin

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

/** loaded: the places whose pumpkin is in the wagon. label: what one weighs, '' where they are only counted. call: the dragon asks for them. */
export function drawDock(ctx, view, loaded, label, time, call) {
    for (let index = 0; index < PLACES; index++) {
        const { x, y, w, h } = tileOf(view, index), size = Math.min(w * 0.46, h * 0.5);
        if (loaded[index]) { place(ctx, x, y, w, h, size); continue; }
        drawPumpkin(ctx, x + w / 2, y + h / 2 + 4, size);
        if (label) {
            ctx.font = `800 ${WRITING}px ${FONT}`;
            const wide = ctx.measureText(label).width, room = size * 1.7;
            if (wide > room) ctx.font = `800 ${Math.max(LEAST, (WRITING * room) / wide)}px ${FONT}`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillStyle = INK;
            ctx.fillText(label, x + w / 2, y + h / 2 + 5);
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
