// The train as it is seen: the wagons from the last to the first, the dragon in front of them in its harness (or alone, on foot), and what
// fell off a wagon on its way into the water. Where everything is comes from train.js and tumble.js, in cells.
import { WATER } from './crossing.js';
import { dragonSize, drawDragon, drawHarness, drawShadow } from './harness.js';
import { drawSupply, heaped } from './supplies.js';
import { shownOf } from './tumble.js';
import { toX, toY } from './view.js';
import { RING, drawWagon } from './wagon.js';

const WHEEL = 0.42; // cells: the radius of a wheel, for how far it turns
const HIGH = 2.2;   // cells above the ground from which the dragon's shadow is at its smallest

/**
 * train: of train.js. heaps: what lies on each wagon, [[kind]]. tag: what hangs on the first one. strips: the dragon's
 * moving pictures { stand, walk, fly } (dragonStripSteps). tall: how tall it is beside a grown one. time: seconds. cheer: seconds it has
 * been cheering, or null.
 */
export function drawTrain(ctx, view, train, { heaps, tag, strips, tall = 1, time, cheer = null }) {
    const { cell } = view, { dragon, wagons } = train, size = Math.round(dragonSize(cell)); // whole px, as it was painted
    for (let k = train.afoot ? -1 : wagons.length - 1; k >= 0; k--) {
        const wagon = wagons[k], rolls = wagon.state === 'roll';
        drawWagon(ctx, {
            x: toX(view, wagon.x), y: toY(view, wagon.y) + (rolls && train.pull > 0.5 ? 0.8 * Math.sin(time * 22 + k * 2) : 0), tilt: wagon.tilt, cell,
            turn: wagon.x / WHEEL, heap: wagon.spilled ? [] : heaps[k] ?? [], tag: k === 0 ? tag : null, shade: rolls ? 1 : 0,
        });
    }
    const { gait } = dragon, strip = strips[gait]?.next ? strips.stand : strips[gait] ?? strips.stand; // one that is not painted yet: it stands
    const shown = { x: toX(view, dragon.x), y: toY(view, dragon.y), size, tall, gait, hop: cheer === null ? 0 : Math.abs(Math.sin(cheer * 7)) * size * 0.16 };
    if (gait === 'fly') shown.y += Math.sin(time * 5) * cell * 0.08; // it hangs in the air, never quite still
    if (dragon.ground !== null) drawShadow(ctx, shown.x, toY(view, dragon.ground), size * 0.3 * tall, Math.min(1, Math.max(0, (dragon.y - dragon.ground) / HIGH)));
    const round = gait === 'walk' && strip.stride ? (dragon.x * cell) / (strip.stride * size) : (time * (cheer === null ? 1 : 1.6)) / strip.seconds;
    const chest = drawDragon(ctx, shown, strip, round - Math.floor(round));
    if (train.afoot) return; // nothing to pull
    const [first] = wagons, cos = Math.cos(first.tilt), sin = Math.sin(first.tilt);
    const ring = { x: toX(view, first.x + RING.x * cos - RING.y * sin), y: toY(view, first.y + RING.x * sin + RING.y * cos) };
    drawHarness(ctx, shown, ring, train.pull, Math.max(ring.y, shown.y) + 1, chest);
}

/** What fell off: every piece where it is, those in the water half under it (the water is drawn over them afterwards). */
export function drawTumble(ctx, view, tumble) {
    for (const body of tumble.bodies) {
        ctx.save();
        ctx.globalAlpha = shownOf(body);
        ctx.translate(toX(view, body.x), toY(view, Math.max(body.y, WATER - 1)));
        ctx.rotate(body.turn);
        drawSupply(ctx, body.kind, 0, 0, body.size * view.cell * heaped(body.kind));
        ctx.restore();
    }
}
