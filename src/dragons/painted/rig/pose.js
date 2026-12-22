// What the bones of a standing painted dragon do in one moment of motion.js. Pure.
import { after, around, chain, STILL } from './skin.js';

const HEAD_TURN = 0.09, HEAD_NOD = 0.07, NECK = 0.05; // radians at the widest look
const TAIL = 0.07, TAIL_LAG = 0.62; // each joint of the tail swings this much, and this much later than the one before
const FLAP = 0.05, BEAT = 0.55;
const ARM = { rest: [0.12, -0.1], up: [-1.25, -0.35], sway: 0.05 }; // radians: upper arm, forearm (minus: forwards and up)
export const FACE = { x: 15, y: 9 }; // px of the painting: how far the middle of the face moves when it looks to the side

const mix = (a, b, share) => a + (b - a) * share;

/**
 * rig: public/art/dragons/rig/<species>.json. frame: of motion.js.
 * -> { body, arm, farArm: moves per bone, wing, farWing: one move each, head: the head's move, face: [x, y] shift of its middle }
 */
export function poseOf(rig, frame) {
    const { joints, legs } = rig, { breath, lean, gaze, joy = 0, swing = 0, wag = 0 } = frame;
    const hip = [(joints.tail[0][0] + joints.neck[0][0]) / 2, joints.tail[0][1]];
    const trunk = around(hip, { wide: 1 + 0.008 * breath, tall: 1 + 0.014 * breath, turn: -0.05 * joy });
    const neckBones = joints.neck.length - 1, bend = NECK * gaze.head[0] + 0.02 * lean - 0.05 * joy;
    const neck = chain(joints.neck, joints.neck.slice(1).map(() => bend / neckBones), trunk);
    const nod = HEAD_TURN * gaze.head[0] * 0.5 + HEAD_NOD * gaze.head[1] + 0.03 * lean - 0.12 * joy;
    const head = after(neck.at(-1), around(joints.neck.at(-1), { turn: nod }));
    const count = joints.tail.length - 1;
    const tail = chain(joints.tail, Array.from({ length: count }, (_, i) => TAIL * swing * (0.35 + i / count) * Math.sin(wag - i * TAIL_LAG)), trunk);

    const beat = Math.sin(wag), wings = (late) => FLAP * breath + BEAT * joy * (0.5 + 0.5 * Math.sin(wag - late));
    const wing = after(trunk, around(joints.wing, { turn: wings(0), tall: 1 - 0.12 * joy * beat }));
    const farAt = [joints.wing[0] + joints.farWing[0], joints.wing[1] + joints.farWing[1]];
    const farWing = after(trunk, around(joints.wing, { turn: wings(0.4) + 0.1, wide: 0.94, tall: 0.94, to: farAt }));

    const reach = (shoulder, late, side) => {
        const sway = side * ARM.sway * lean + 0.02 * breath, wave = joy * 0.22 * Math.sin(wag - late);
        const upper = after(trunk, around(joints.arm[0], { turn: mix(ARM.rest[0], ARM.up[0], joy) + sway + wave, to: shoulder }));
        const lower = after(upper, around(joints.arm[1], { turn: mix(ARM.rest[1], ARM.up[1], joy) + sway + wave }));
        return [upper, lower, after(lower, around(joints.arm[2], { turn: sway + wave }))];
    };
    return { body: [trunk, ...Array(legs).fill(STILL), ...neck, head, ...tail], arm: reach(joints.near, 0, 1), farArm: reach(joints.far, 0.9, -0.7), wing, farWing, head, face: [FACE.x * gaze.head[0], FACE.y * gaze.head[1]] };
}

/** How much a point of the head comes along when the face turns: the middle most, the edge not at all. */
export function depthAt([x, y], { at, size }) {
    return Math.sqrt(Math.max(0, 1 - ((x - at[0]) / size[0]) ** 2 - ((y - at[1]) / size[1]) ** 2));
}
