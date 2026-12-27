// Lily pads or pieces of ice that rock on the water, larger the nearer they are: painted ones, or drawn until (or if never) their pictures are there.
import { hexInHour } from '../hour-colour.js';
import { inHour } from '../hour.js';
import { picture } from './art.js';

const TAU = Math.PI * 2, COUNT = 8;
const hash = (i) => { const t = Math.sin(i * 127.1 + 311.7) * 43758.5453; return t - Math.floor(t); };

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
 * -> draw(ctx, width, top, bottom, time, flat); top: where the open water in front of the bridge begins, px; flat(y): how high what lies on the
 * water there is, as a share of its width (eye.js).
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
    return (ctx, width, top, bottom, time, flat) => {
        const one = painted(art), bloom = flower && painted(flower);
        for (let i = 0; i < COUNT; i++) {
            const near = (i + 0.35) / COUNT, r = 9 + 19 * near;
            const x = width * ((hash(i + 71) * 0.5 + i * 0.37) % 1.04) + 3 * Math.sin(time * 0.5 + i), y = top + (bottom - top) * near + 1.6 * Math.sin(time * 1.1 + i * 2);
            const high = flat(y); // nearer ones are seen more from above
            ctx.save();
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
