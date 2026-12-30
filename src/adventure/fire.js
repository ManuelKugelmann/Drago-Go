// The great ember fire of the story, which burns again on the shrine of the summit at the end (its numbers: farewell.js).
import { FIRE, fireAt } from './farewell.js';
import { drawFlame } from './funkel.js';

/** Its painted parts. */
export const FIRE_ART = { flame: 'things/flame', embers: 'things/embers' };

const FLAME_SHAPE = 170 / 332, EMBERS_SHAPE = 185 / 59; // width by height of the pictures

/** x, foot: where it stands; T: a tile; art: { flame, embers }, its pictures as far as they are there. */
export function drawFire(ctx, x, foot, T, seconds, art) {
    for (const { at, high, lean } of fireAt(seconds)) {
        const tall = high * T;
        if (!(tall > 0)) continue;
        ctx.save();
        ctx.translate(x + at * T, foot);
        ctx.rotate(lean);
        if (art?.flame) ctx.drawImage(art.flame, -tall * FLAME_SHAPE / 2, -tall, tall * FLAME_SHAPE, tall);
        else drawFlame(ctx, 0, -tall / 2, tall / 2);
        ctx.restore();
    }
    if (!art?.embers) return;
    const wide = FIRE.wide * T, tall = wide / EMBERS_SHAPE;
    ctx.globalAlpha = Math.min(1, seconds / FIRE.grows);
    ctx.drawImage(art.embers, x - wide / 2, foot - tall * 0.62, wide, tall);
    ctx.globalAlpha = 1;
}
