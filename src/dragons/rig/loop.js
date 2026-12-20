// A seamless idle loop of one dragon: breathing, a slow sway of body and tail, one blink.
// The rig's own idle motion never repeats, so here its clocks are driven around a circle instead.
import { TAU, lerp } from './math.js';
import { update } from './update.js';

const STEP = 1 / 60;
const SWAY = 0.3; // seconds the rig clock swings to either side: tail and body go there and back
const WARM_UP_ROUNDS = 6; // loops run before the pictures are taken, until slow tails swing in step
const BLINK_AT = 0.72; // where in the loop the eyes close for one frame

/**
 * Poses the dragon at `count` evenly spaced moments of a loop of `seconds`, one per step: yields the index
 * while the dragon stands in that pose. The loop is run a few times before the first pose, so the springs of
 * head and tail are already swinging in step. Do not touch the dragon between the steps.
 */
export function* loopFrames(d, count, seconds) {
    const look = { ...d.lookT }, clock = d.clock, breath = d.br, flap = d.flapPh, chance = d.rng;
    d.rng = () => 1; // no sudden glances or stretches inside the loop
    const breaths = Math.max(1, Math.round(seconds * lerp(0.95, 0.3, d.g)));
    const stepsPerFrame = Math.max(1, Math.round(seconds / count / STEP));
    const blinkFrame = Math.round(BLINK_AT * count) % count;
    for (let round = 0; round <= WARM_UP_ROUNDS; round++) {
        for (let index = 0; index < count; index++) {
            for (let step = 0; step < stepsPerFrame; step++) {
                const at = (index * stepsPerFrame + step) / (count * stepsPerFrame);
                d.clock = clock + SWAY * Math.sin(TAU * at);
                d.br = breath + TAU * breaths * at;
                d.flapPh = flap + TAU * breaths * at;
                d.lookT = { ...look };
                d.blinkT = 9;
                update(d, STEP);
            }
            if (round < WARM_UP_ROUNDS) continue;
            const open = d.eye;
            if (index === blinkFrame) d.eye = 0;
            yield index;
            d.eye = open;
        }
    }
    d.rng = chance; d.clock = clock; d.br = breath; d.flapPh = flap; // the next loop starts where this one did
}

/** All poses of the loop at once: calls show(index) at each. */
export function eachLoopFrame(d, count, seconds, show) {
    for (const index of loopFrames(d, count, seconds)) show(index);
}
