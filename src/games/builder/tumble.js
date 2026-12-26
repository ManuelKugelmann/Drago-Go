// What a wagon carried, when it falls: every piece tumbles into the water, splashes, bobs up and drifts off with the
// stream. A few bodies with the simplest physics, only for the eye: nothing here has a say in what the bridge does. Pure.
import { WATER } from './crossing.js';
import { GRAVITY, STEP } from './truss.js';

export const MOST = 14;  // bodies at the most
const FLOATS = -0.12;    // cells under the water's line a piece swims at
const STREAM = 0.45;     // cells a second the water carries it along
const LASTS = 7, FADES = 1.2; // seconds a piece swims, the last of them it grows faint; then the load is back on its wagon

export function createTumble() {
    return { bodies: [], events: [], rest: 0 }; // events: { kind: 'plop', x } when a piece hits the water
}

/**
 * The pieces of a load leave their wagon. pieces: [{ kind, x, y, size }] in cells where they lie now (y upwards).
 * vx, vy: what the wagon moves with. random: 0..1.
 */
export function spill(tumble, pieces, { vx = 0, vy = 0 }, random) {
    for (const { kind, x, y, size } of pieces) {
        if (tumble.bodies.length >= MOST) return;
        tumble.bodies.push({
            kind, x, y, size, turn: 0, wet: 0, beat: random() * 6,
            vx: vx * 0.6 + (random() - 0.5) * 2.4, vy: vy * 0.3 + 1.6 + random() * 2.6, spin: (random() - 0.5) * 9,
        });
    }
}

function step(tumble) {
    for (const body of tumble.bodies) {
        if (!body.wet) {
            body.vy -= GRAVITY * STEP;
            body.x += body.vx * STEP;
            body.y += body.vy * STEP;
            body.turn += body.spin * STEP;
            if (body.y > WATER || body.vy > 0) continue;
            body.wet = STEP;
            body.vy *= 0.3; // the water takes it softly
            tumble.events.push({ kind: 'plop', x: body.x });
            continue;
        }
        body.wet += STEP;
        const swims = WATER + FLOATS + 0.07 * Math.sin(body.wet * 4.2 + body.beat);
        body.vy += ((swims - body.y) * 26 - body.vy * 5) * STEP; // a spring to where it floats, soon calm
        body.vx += (STREAM - body.vx) * 1.4 * STEP;
        body.spin *= 0.95;
        body.x += body.vx * STEP;
        body.y += body.vy * STEP;
        body.turn += (body.spin + 0.5 * Math.sin(body.wet * 2.6 + body.beat)) * STEP;
    }
}

/** The pieces that swim are gone soon: the wagons are about to be loaded again. */
export function fadeOut(tumble) {
    for (const body of tumble.bodies) if (body.wet) body.wet = Math.max(body.wet, LASTS - FADES);
}

/** How well a piece is seen, 0..1. */
export const shownOf = (body) => Math.max(0, Math.min(1, (LASTS - body.wet) / FADES));

/** Lets `seconds` pass. */
export function advanceTumble(tumble, seconds) {
    tumble.rest += seconds;
    while (tumble.rest >= STEP) { tumble.rest -= STEP; step(tumble); }
    if (tumble.bodies.some((body) => body.wet >= LASTS)) tumble.bodies = tumble.bodies.filter((body) => body.wet < LASTS);
}
