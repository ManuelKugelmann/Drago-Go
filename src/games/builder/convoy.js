// The train as it is seen: the wagons from the last to the first, the dragon in front of them in its harness (or alone, on foot), and what
// fell off a wagon on its way into the water. Where everything is comes from train.js and tumble.js, in cells.
import { WATER } from './crossing.js';
import { dragonSize, drawDragon, drawHarness, drawShadow } from './harness.js';
import { drawSupply, heaped } from './supplies.js';
import { shownOf } from './tumble.js';
import { toX, toY } from './view.js';
import { RING, drawWagon } from './wagon.js';

const HIGH = 2.2;   // cells above the ground from which the dragon's shadow is at its smallest
const WHEEL = 0.42; // cells: the radius of a wheel, for how far it turns

// Where a strip of moving pictures is in its round: a walk by the way gone, so the feet do not slide; anything else by the time.
const turnOf = (strip, gait, x, cell, size, beat) => { const round = gait === 'walk' && strip.stride ? (x * cell) / (strip.stride * size) : beat / strip.seconds; return round - Math.floor(round); };

/**
 * train: of train.js. heaps: what lies on each wagon, [[kind]]. tag: what hangs on the first one. strips: the dragon's
 * moving pictures { stand, walk, fly } (dragonStripSteps). tall: how tall it is beside a grown one. time: seconds. cheer: seconds it has
 * been cheering, or null. Who walks behind a dragon on foot (train.company) brings its own pictures: look: { strips: { stand, walk, fly }, tall, size: px },
 * put there by the screen once they are painted; until then it is not seen.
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
    for (let k = train.company.length - 1; k >= 0; k--) { // the last one first: the nearer to the bridge, the further in front
        const one = train.company[k], { look } = one;
        if (!look || Object.values(look.strips).some((strip) => strip.next)) continue;
        const own = look.strips[one.gait], x = toX(view, one.x), fly = one.gait === 'fly' ? Math.sin(time * 5 + k + 1) * cell * 0.08 : 0;
        const at = { x: 0, y: toY(view, one.y) + fly, size: look.size, tall: look.tall, gait: one.gait, hop: cheer === null ? 0 : Math.abs(Math.sin(cheer * 7 + k + 1)) * look.size * 0.12 };
        if (one.ground !== null) drawShadow(ctx, x, toY(view, one.ground), look.size * 0.3 * look.tall, Math.min(1, Math.max(0, (one.y - one.ground) / HIGH)));
        ctx.save();
        ctx.translate(x, 0);
        if (one.turned) ctx.scale(-1, 1); // on its way back to the bank it looks where it goes
        drawDragon(ctx, at, own, turnOf(own, one.gait, one.x, cell, look.size, time + (k + 1) * 0.37)); // each in its own step
        ctx.restore();
    }
    const { gait } = dragon, strip = strips[gait]?.next ? strips.stand : strips[gait] ?? strips.stand; // one that is not painted yet: it stands
    if (strip.next) return; // not even that: nothing of it is seen yet, and no rope and collar hang there without it
    const shown = { x: toX(view, dragon.x), y: toY(view, dragon.y), size, tall, gait, hop: cheer === null ? 0 : Math.abs(Math.sin(cheer * 7)) * size * 0.16 };
    if (gait === 'fly') shown.y += Math.sin(time * 5) * cell * 0.08; // it hangs in the air, never quite still
    if (dragon.ground !== null) drawShadow(ctx, shown.x, toY(view, dragon.ground), size * 0.3 * tall, Math.min(1, Math.max(0, (dragon.y - dragon.ground) / HIGH)));
    const chest = drawDragon(ctx, shown, strip, turnOf(strip, gait, dragon.x, cell, size, time * (cheer === null ? 1 : 1.6)));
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
