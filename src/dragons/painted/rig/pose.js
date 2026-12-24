// What the bones of a standing painted dragon do in one moment of motion.js. Pure.
import { MOODS } from '../../../data/dragonMoods.js';
import { pawAt } from '../../puppet/gaits.js';
import { after, around, chain } from './skin.js';

const TAU = Math.PI * 2;
const BOW = 0.2; // radians the body leans forward in a bow
const CURVE = 0.17; // a longer neck swings back in its middle: share of what it is longer
const DIP = 46; // px of the painting the head sinks on its neck in a deep nod
const HEAD_TURN = 0.21, HEAD_NOD = 0.165, NECK = 0.115; // radians at the widest look
const TAIL = 0.07, TAIL_LAG = 0.62; // each joint of the tail swings this much, and this much later than the one before
const FLAP = 0.05, BEAT = 0.55;
const FLEX = { joy: 0.3, fly: 0.5 }; // radians the tip of a wing trails behind its root
const SWAY = 0.05; // radians the arms swing
const STEP = 95, LIFT = 42, STANDS = 0.6; // px of the painting a foot goes in one step and rises; share of the step it stands
const CHIN = 46; // px of the painting the chin of a head that looks at the child lies below the top joint of the neck (ahead.js)
const WIDER = 0.4; // a leg twice as long is so many powers of two wider
const BOB = 9, ARM_SWING = 0.2; // px the body rises twice in a step; radians the arms swing against the legs
// Flying: radians the body tips forward, head and tail turn back, the legs trail; how far the wings go up and down
const FLY = { body: 0.9, neck: -0.5, head: -0.36, tail: -2.25, legs: 0.75, farLeg: 0.85, arms: 0.75, lift: 0.05, beat: 0.65, sink: 14, low: 44, back: 12 };
const ROCK = 0.045; // radians a rocking dragon sways with each step
const BEAT_OF = [0, 0.5, 0.45]; // near leg, far leg and, where one is painted, the third: when in the step each one is
export const FACE = { x: 34, y: 19 }; // px of the painting: how far the middle of the face moves when it looks to the side

/** How far a walking dragon gets in one round of its steps, as a share of its standing height; times gait.step. */
export const strideOf = ({ box: [, top, , bottom] }) => STEP / STANDS / (bottom - top);

const mix = (a, b, share) => a + (b - a) * share;

// A leg in its step, from the hip to its sole (the near foot is the lowest of the painting). It is pushed along like a stack of cards, not turned: so the sole stays flat on the ground. A longer or shorter one is wider or narrower too, but less.
function legMove([hip, foot], sole, phase, walk, sink, gait) {
    const { x, up } = pawAt(phase, STANDS), long = sole - hip[1], slant = (walk * x * STEP * gait.step) / long, tall = 1 - (walk * up * LIFT * gait.lift + sink) / long, wide = (1 - sink / long) ** WIDER;
    return [wide, 0, slant, tall, hip[0] * (1 - wide) - slant * hip[1], hip[1] * (1 - tall) + sink];
}

/**
 * rig: public/art/dragons/rig/<species>.json. frame: of motion.js (ahead: it shows its other head, which turns by itself), with short: px its legs are shorter, neck: px it is longer, head: share the head is larger, wings: how many times as large as painted.
 * -> { body, arm, farArm: moves per bone (farArm: none where it is painted on the body), wing, farWing: one move each, flex, farFlex: how far their tips bend on (wingPoint), head: the head's move, face: [x, y] shift of its middle }
 */
export function poseOf(rig, frame) {
    const { joints } = rig, { breath, lean, gaze, joy = 0, swing = 0, wag = 0, walk = 0, stride = 0, wave = 0, waved = 0, bow = 0, nod = 0, fly = 0, ahead = false, tilt = 0, short = 0, neck: long = 0, head: larger = 0, wings: size = 1, gait = MOODS.calm, mood = MOODS.calm } = frame;
    const held = 1 - fly; // in the air it holds itself the same in every mood
    const hip = [(joints.tail[0][0] + joints.neck[0][0]) / 2, joints.tail[0][1]];
    const step = Math.sin(TAU * stride) * walk, sink = short + held * mood.low - BOB * gait.bob * walk * Math.abs(Math.sin(TAU * stride)) + fly * (FLY.low + FLY.sink * Math.sin(TAU * stride + 0.6));
    const trunk = around(hip, { to: [hip[0] - FLY.back * fly, hip[1] + sink], wide: 1 + 0.008 * breath, tall: 1 + 0.014 * breath, turn: 0.015 * step + ROCK * gait.rock * step - 0.05 * joy + BOW * bow + FLY.body * fly });
    const longer = long - DIP * nod;
    const neckBones = joints.neck.length - 1, aside = ahead ? 0 : gaze.head[0], bend = NECK * aside + 0.02 * lean - 0.05 * joy + FLY.neck * fly + held * mood.neck;
    const neck = chain(joints.neck, joints.neck.slice(1).map(() => bend / neckBones), trunk).map((move, i) => after(move, [1, 0, 0, 1, -CURVE * Math.max(0, longer) * Math.sin(Math.PI * (i + 1) / neckBones), -longer * (i + 1) / neckBones]));
    const turn = tilt + HEAD_TURN * aside * 0.5 + HEAD_NOD * gaze.head[1] + 0.03 * lean - 0.12 * joy - 0.6 * BOW * bow + FLY.head * fly + held * mood.nod;
    const head = after(after(neck.at(-1), around(joints.neck.at(-1), { turn })), around([rig.face.at[0], ahead && larger < 0 ? joints.neck.at(-1)[1] + CHIN : rig.face.at[1]], { wide: 1 + larger, tall: 1 + larger })); // a smaller one that looks at the child stays on its neck
    const count = joints.tail.length - 1;
    const tail = chain(joints.tail, Array.from({ length: count }, (_, i) => TAIL * swing * (0.35 + i / count) * Math.sin(wag - i * TAIL_LAG) + (FLY.tail * fly + held * mood.tailUp) / count), trunk);

    const beat = Math.sin(wag), wings = (late) => FLAP * breath + held * mood.wings + BEAT * joy * (0.5 + 0.5 * Math.sin(wag - late)) + fly * (FLY.lift + FLY.beat * Math.sin(TAU * stride - late) - FLY.body);
    const wing = after(trunk, around(joints.wing, { turn: wings(0), tall: size * (1 - 0.12 * joy * beat + 0.25 * fly), wide: size * (1 + 0.25 * fly) }));
    const flex = (late) => -FLEX.joy * joy * Math.cos(wag - late) - FLEX.fly * fly * Math.cos(TAU * stride - late);
    const farAt = [joints.wing[0] + joints.farWing[0], joints.wing[1] + joints.farWing[1]];
    const farWing = after(trunk, around(joints.wing, { turn: wings(0.4) + 0.1, wide: 0.94 * size, tall: 0.94 * size, to: farAt }));

    const reach = (shoulder, late, side, hello) => {
        const up = Math.max(joy, hello), greet = 0.32 * hello * Math.sin(waved);
        const sway = side * (SWAY * lean + ARM_SWING * step) + 0.02 * breath + (FLY.arms + 0.1 * side * Math.sin(TAU * stride)) * fly, flap = joy * 0.22 * Math.sin(wag - late);
        const upper = after(trunk, around(joints.arm[0], { turn: mix(rig.arm.rest[0], rig.arm.up[0], up) + sway + flap, to: shoulder }));
        const lower = after(upper, around(joints.arm[1], { turn: mix(rig.arm.rest[1], rig.arm.up[1], up) + sway + flap + greet }));
        return [upper, lower, after(lower, around(joints.arm[2], { turn: sway + flap + greet }))];
    };
    return { body: [trunk, ...joints.legs.map((line, i) => (fly ? after(trunk, around(line[0], { turn: (FLY.legs + (i === 1 ? FLY.farLeg : 0) + 0.08 * Math.sin(TAU * stride + i)) * fly, tall: 1 - 0.08 * fly })) : legMove(line, i ? line[1][1] : rig.box[3], stride + BEAT_OF[i], walk, sink, gait))), ...neck, head, ...tail], arm: reach(joints.near, 0, 1, wave), farArm: joints.far && reach(joints.far, 0.9, -0.7, 0), wing, farWing, flex: flex(0), farFlex: flex(0.4), head, face: [FACE.x * gaze.head[0], FACE.y * gaze.head[1]] };
}

/** A wing is soft: the further from its root [x, y] and the nearer to its tip (reach: px), the more a point turns on by `flex`. */
export const bendOf = ([x, y], [rootX, rootY], reach) => Math.min(1, Math.hypot(x - rootX, y - rootY) / reach) ** 1.5;

/** How much a point of the head comes along when the face turns: the middle most, the edge not at all, and softly, so nothing is squeezed there. */
export function depthAt([x, y], { at, size }) {
    return Math.max(0, 1 - ((x - at[0]) / size[0]) ** 2 - ((y - at[1]) / size[1]) ** 2) ** 2;
}
