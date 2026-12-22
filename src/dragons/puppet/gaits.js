// How a puppet dragon moves: standing, walking, flying, sitting, eating, playing. Pure: a clock in, the moves of all bones out.
// Young and grown dragons differ in how they move, not only in their build: the small one trips along quickly and bobs,
// the grown one strides slowly, its paws rest longer on the ground than they are in the air.
import { bend, chain, laid, moved, turnedAt } from './bones.js';

const TAU = Math.PI * 2;
const wave = (t) => Math.sin(t * TAU);
const ease = (t) => t * t * (3 - 2 * t);
const mix = (a, b, t) => a + (b - a) * t;

/**
 * cycles: steps of one leg per second. rest: share of a step the paw stands. step, lift, bob: of the leg's length.
 * beats: of the wings per second. glides: rests its wings between beats; a small one has to flutter all the time.
 */
export const STAGES = {
    small: { cycles: 3, rest: 0.55, step: 0.62, lift: 0.3, bob: 0.05, nod: 0.05, sway: 0.18, beats: 6.5, breaths: 0.95, glides: false },
    young: { cycles: 2.1, rest: 0.61, step: 0.62, lift: 0.24, bob: 0.03, nod: 0.04, sway: 0.13, beats: 4.4, breaths: 0.6, glides: true },
    grown: { cycles: 1.2, rest: 0.68, step: 0.6, lift: 0.18, bob: 0.016, nod: 0.03, sway: 0.1, beats: 2.3, breaths: 0.3, glides: true },
};
// In the air it beats its wings BEATS times and then glides for half as long.
const BEATS = 5;
const beating = (beat) => { const at = ((beat / BEATS) % 1.5 + 1.5) % 1.5; return Math.min(1, Math.max(0, Math.min(at, 1 - at) * 8)); };
// A beat: 1 wing up .. -1 wing down. The way down is quick (two fifths of the time), the way up slower.
const stroke = (beat) => { const at = ((beat % 1) + 1) % 1; return at < 0.4 ? Math.cos((Math.PI * at) / 0.4) : -Math.cos((Math.PI * (at - 0.4)) / 0.6); };
// The order of a walking four-legged animal: hind left, front left, hind right, front right.
const TURN = { nearHind: 0, nearFront: 0.25, farHind: 0.5, farFront: 0.75 };

const lengthOf = (joints) => joints.slice(1).reduce((sum, point, i) => sum + Math.hypot(point[0] - joints[i][0], point[1] - joints[i][1]), 0);

/** Where a paw is in its step: -> { x: -0.5..0.5 of the step ahead, up: 0..1 in the air, roll: how far the heel is lifted } */
export function pawAt(phase, rest) {
    const p = ((phase % 1) + 1) % 1;
    if (p < rest) return { x: 0.5 - p / rest, up: 0, roll: Math.max(0, p / rest - 0.7) / 0.3 };
    const swing = (p - rest) / (1 - rest);
    return { x: ease(swing) - 0.5, up: Math.sin(Math.PI * swing), roll: 1 - ease(Math.min(1, swing * 1.6)) };
}

// One leg: the paw's place decides, the bones follow. Hind legs have a bone more (the long foot above the paw).
function leg(joints, trunk, { x, up, roll }, { ground, middle, step, lift, folded }) {
    const paw = joints.length - 2, hind = joints.length === 5, long = lengthOf(joints.slice(0, -1));
    const root = moved(trunk, joints[0]);
    // folded: gliding, the leg trails backwards under the belly
    const ankle = [mix(joints[0][0] + middle * long + x * step * long, root[0] - long * (hind ? 0.72 : 0.3), folded), mix(ground - (up * lift + roll * 0.05) * long, root[1] + long * (hind ? 0.38 : 0.42), folded)];
    const heel = mix(roll * 0.5 + up * 0.35, hind ? 1.5 : 1.35, folded);
    let foot = null, goal = ankle;
    if (hind) {
        const turn = mix(up * 0.35 + roll * 0.3 - x * 0.35, 1.1, folded), rest = [joints[2][0] - joints[3][0], joints[2][1] - joints[3][1]];
        const a = Math.cos(turn), b = Math.sin(turn);
        goal = [ankle[0] + a * rest[0] - b * rest[1], ankle[1] + b * rest[0] + a * rest[1]];
        foot = true;
    }
    const bent = bend(joints, root, goal), end = foot ? [ankle[0] + bent.ankle[0] - goal[0], ankle[1] + bent.ankle[1] - goal[1]] : bent.ankle;
    const moves = [laid(joints[0], joints[1], root, bent.knee), laid(joints[1], joints[2], bent.knee, bent.ankle)];
    if (foot) moves.push(laid(joints[2], joints[3], bent.ankle, end));
    moves.push(turnedAt(joints[paw], heel, end));
    return moves;
}

/**
 * rig: of data/puppets. stage: 'small' | 'young' | 'grown'. time: seconds.
 * walk, glide, sit, eat, play: 0..1, how much of each (all 0: it stands and breathes).
 * -> { body: moves, legs: { name: moves }, wing: { move, open(share) }, sole: the height of the ground it stands on, speed: px of the painting it goes per second }
 */
export function poseOf(rig, stage, time, { walk = 0, glide = 0, sit = 0, eat = 0, play = 0 } = {}) {
    const way = STAGES[stage], { legs } = rig, long = lengthOf(legs.nearFront.slice(0, -1));
    const ground = Math.max(...Object.values(legs).map((joints) => joints.at(-2)[1])), phase = time * way.cycles;
    const breath = wave(time * way.breaths), beat = time * way.beats, power = way.glides ? beating(beat) : 1;
    const shoulder = legs.nearFront[0], hip = legs.nearHind[0], middle = [(shoulder[0] + hip[0]) / 2, (shoulder[1] + hip[1]) / 2];
    // a walking body rises twice in a step; the lower stride needs a little room in the knees
    const rise = -Math.abs(wave(phase)) * way.bob * long * 2 * walk + walk * long * 0.05 + breath * long * 0.006 + stroke(beat - 0.12) * long * 0.05 * power * glide;
    const tilt = wave(phase + 0.1) * 0.014 * walk + (-0.05 + stroke(beat) * 0.015 * power) * glide, half = (shoulder[0] - hip[0]) / 2;
    // playing: it bows with its chest low and its tail wagging, then hops
    const round = (time * mix(0.55, 0.8, way.cycles / 3)) % 1, hop = play * (round > 0.62 ? Math.sin((Math.PI * (round - 0.62)) / 0.38) : 0), bow = play * Math.sin(Math.PI * Math.min(1, round / 0.62)) ** 0.6;
    const air = hop * long * 0.42, front = (0.36 * eat + 0.36 * bow) * long, back = (0.5 * sit - 0.03 * bow) * long;
    const trunk = laid(hip, shoulder, [hip[0] + sit * long * 0.06, hip[1] + rise - half * tilt + back - air], [shoulder[0], shoulder[1] + rise + half * tilt + front - air]);
    const leaning = Math.atan2(trunk.b, trunk.a) - tilt;

    const nod = wave(phase * 2 + 0.15) * way.nod * walk + breath * 0.012;
    const chew = wave(time * mix(0.9, 1.5, way.cycles / 3)) * eat, upright = -leaning * (1 - eat);
    // gliding, the neck stretches forward; eating, it goes down to the food
    const neck = [nod + 0.32 * glide + 0.85 * eat + upright * 0.7 - 0.12 * bow, -nod * 0.4 + 0.3 * glide + 0.72 * eat + upright * 0.3 - 0.1 * bow + chew * 0.03];
    const head = -nod * 0.8 - 0.42 * glide - 0.55 * eat + chew * 0.05 + 0.1 * bow;
    const bends = rig.tail.length - 1;
    const tail = Array.from({ length: bends }, (_, i) => {
        const lag = i * 0.13, sway = wave(time * mix(0.35, way.cycles, walk) - lag) * way.sway * (0.4 + i * 0.16);
        return sway * mix(0.55, 1, walk) + wave(beat - 0.3 - lag) * 0.06 * power * glide + rig.straight[i] * 0.6 * glide;
    });
    tail[0] += -leaning * (1 - 0.6 * bow);
    const floor = ground + long * 0.05, lowest = (turns) => Math.max(...chain(rig.tail, turns, trunk).map((move, i) => moved(move, rig.tail[i + 1])[1]));
    for (let i = 0; i < 14 && lowest(tail) > floor - long * 0.12; i++) tail[0] += 0.05; // a tail lies on the ground, not in it
    const neckMoves = chain([...rig.neck], neck, trunk);
    const headMove = chain([rig.neck.at(-1), rig.head[1]], [neck[0] + neck[1] + head], turnedAt(rig.neck.at(-1), Math.atan2(trunk.b, trunk.a), moved(neckMoves.at(-1), rig.neck.at(-1))))[0];

    return {
        body: [trunk, ...neckMoves, headMove, ...chain(rig.tail, tail, trunk)],
        legs: Object.fromEntries(Object.entries(legs).map(([name, joints]) => {
            const hind = name.endsWith('Hind'), paw = walk > 0 ? pawAt(phase - TURN[name], way.rest) : { x: 0, up: 0, roll: 0 }, apart = name.startsWith('far') ? (rig.stance ?? 0) * (hind ? 1 : -1) * (1 - walk) * (1 - glide) : 0, ahead = apart + (hind ? sit * 0.24 : bow * 0.24 + eat * 0.1);
            const at = { x: mix((joints.at(-2)[0] - joints[0][0]) / long / way.step - (hind ? -0.2 : 0.02) / way.step, paw.x, walk) + ahead / way.step, up: paw.up * walk, roll: paw.roll * walk };
            return [name, leg(joints, trunk, at, { ground: mix(joints.at(-2)[1], ground - (name.startsWith('far') ? long * 0.06 : 0), walk) - air * 1.1, middle: hind ? -0.2 : 0.02, step: way.step, lift: way.lift, folded: glide })];
        })),
        stroke,
        wag: { quick: 0.8 * play + 0.25 * walk, power, beat, breath, hop },
        // the wing beats from the shoulder, its outer part follows a little later
        wing: { trunk, open: (out) => mix(1 + (wave(phase * 2 - out * 0.1) * 0.03 * walk) + breath * 0.02, 0.7 + 0.04 * breath + 0.34 * power * stroke(beat - out * 0.12), glide), turn: mix(0, -0.12, glide) },
        sole: Math.max(...Object.values(legs).map((joints) => joints.at(-1)[1])) + long * 0.05,
        speed: way.cycles * way.step * long / way.rest * walk, // px per second the ground passes, so the paws do not slide
    };
}
