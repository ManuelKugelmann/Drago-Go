// Lily pads or pieces of ice that rock on the water, larger the nearer they are: painted ones, or drawn until (or if never) their pictures are there.
import { hexInHour } from '../hour-colour.js';
import { inHour } from '../hour.js';
import { picture } from './art.js';
import { hash } from '../hash.js';
import { padsAt } from './pads.js';

const TAU = Math.PI * 2;

const KINDS = {
    lily: { art: 'encounter/lily-pad', flower: 'encounter/lily-flower', colours: ['#7fb56a', '#97c67c'] },
    floe: { art: 'adventure/spot-ice-floe', colours: ['#f2fafd'], broken: true },
};

function shape(ctx, broken, i, r) {
    ctx.beginPath();
    if (broken) for (let k = 0; k < 7; k++) { const a = (k / 7) * TAU, far = r * (1 + 0.45 * hash(i * 7 + k)); ctx.lineTo(Math.cos(a) * far, Math.sin(a) * far); }
    else { ctx.arc(0, 0, r, 0.5, TAU + 0.05); ctx.lineTo(0, 0); }
    ctx.closePath();
    ctx.fill();
}

/**
 * kind: 'lily', 'floe' or null: nothing swims there. hour: the light of dusk or night (games/hour.js).
 * -> draw(ctx, width, top, bottom, time, flat, shore), all but ctx as in pads.js.
 */
export function createFloats(kind, hour = null) {
    const { art, flower, colours, broken } = KINDS[kind] ?? {}, lit = new Map();
    if (!art) return () => {};
    const painted = (name) => { // in the light of the hour, once; null until it is there
        const image = lit.get(name) ?? picture(name);
        if (image && !lit.has(name)) lit.set(name, inHour(image, hour));
        return lit.get(name) ?? null;
    };
    const plain = colours.map((colour) => hexInHour(colour, hour));
    return (ctx, width, top, bottom, time, flat, shore) => {
        const one = painted(art), bloom = flower && painted(flower);
        for (const { i, x, y, r, high, clear } of padsAt(width, top, bottom, time, flat, shore)) {
            ctx.save();
            ctx.globalAlpha = clear;
            ctx.translate(x, y);
            ctx.save();
            ctx.scale(1, high);
            ctx.translate(0, 8);
            ctx.fillStyle = 'rgb(20 60 80 / 0.3)';
            shape(ctx, broken, i, r);
            ctx.translate(0, -8);
            ctx.fillStyle = plain[i % plain.length];
            if (!one) shape(ctx, broken, i, r);
            ctx.restore();
            if (i % 2) ctx.scale(-1, 1); // not all of them the same way round
            const wide = r * (2 + 0.5 * hash(i + 9));
            if (one) ctx.drawImage(one, -wide / 2, -wide * high * 0.55, wide, wide * high * 1.1);
            if (bloom && i % 3 === 1) ctx.drawImage(bloom, -r * 0.55, -r * 0.95, r * 1.1, (r * 1.1 * bloom.height) / bloom.width);
            ctx.restore();
        }
    };
}
