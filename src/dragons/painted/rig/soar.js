// A dragon that slides on its belly or flies stretched out, from the side: what its bones do. Pure. Angles are radians on the screen, clockwise, y down.
import { after, around, chain, moved } from './skin.js';

// body, neck, head: how far each is turned against the painting, where it stands. long, slim: the trunk, sitting round in the painting, stretches.
// All that trails is aimed, however it was painted: 0 is straight back, above 0 up. tail: its joints from the root on; legs, arms: the near and the far one; wing: from root to tip. wide, tall: how far the wing is spread. deep: px of the painting the tail grows out lower, or the back tears where it bends down
const SLIDE = { body: 1.55, long: 1.2, slim: 0.62, neck: 0.62, head: -0.05, tail: [-0.62, -0.62, -0.36, 0.02, 0.24], legs: [-0.2, -0.05], arms: [-3.2, -3.3], wing: 0.02, wide: 1.05, tall: 0.55, deep: 60 };
const FLY = { body: 1.14, long: 1.24, slim: 0.76, neck: 0.42, head: 0, tail: [0.1, 0.18, 0.2, 0.16, 0.1], legs: [-0.02, 0.1], arms: [-2.45, -2.75], wing: 0.3, wide: 1.45, tall: 1.3, deep: 0 };
const LAST = { body: 1.4, tail: 2.2, arms: 0.25, deep: 0.5 }; // it lands on its chest, arms ahead: the rear comes down after it, the tail last
const STEADY = { wing: 0.42, tall: 0.35 }; // sliding fast it holds its wings a little open: how much higher and wider
const UP = 0.75, DOWN = 1.15; // how far the wings go from there
const TRAILS = 0.5; // radians the tip of a wing is behind its root
const ROOT = 0.5; // so much of the trunk's turn the root of the tail still has
const HEAVE = 0.05; // the body tips a little against the wings
const TURN = 0.1, NOD = 0.16; // radians the head turns at the widest look
const FAR = { size: 0.94, up: 0.1 }; // the wing on the far side
const BACK = 62; // px of the painting a wing sits further down the back than on a standing dragon: raised it stays clear of the face

const mix = (a, b, share) => a + (b - a) * share;
const between = (a, b, share) => (Array.isArray(a) ? a.map((one, i) => mix(one, b[i], share)) : mix(a, b, share));

function airOf({ slide = 0, wing = 0, bend = 0 }) {
    const pose = Object.fromEntries(Object.keys(FLY).map((key) => [key, between(FLY[key], SLIDE[key], slide ** (LAST[key] ?? 1))])), free = 1 - slide, steady = slide * Math.max(0, wing);
    return { ...pose, body: pose.body - HEAVE * wing * free, tall: pose.tall + STEADY.tall * steady, wing: pose.wing + STEADY.wing * steady + free * wing * (wing > 0 ? UP : DOWN), flex: free * bend * TRAILS };
}

// How far it is turned on the screen when what was painted from one point to the other is aimed there. */
const aimed = ([x, y], [tipX, tipY], aim) => aim - Math.atan2(y - tipY, x - tipX);

// The tail's moves: each joint is turned until its bone points where it should. root: where its first joint hangs.
function tailBehind(joints, root, { body, tail }) {
    const bones = joints.length - 1;
    let before = body;
    const turns = Array.from({ length: bones }, (_, i) => {
        const share = bones > 1 ? (i / (bones - 1)) * (tail.length - 1) : 0, low = Math.floor(share), aim = mix(tail[low], tail[Math.min(tail.length - 1, low + 1)], share - low);
        const goes = aimed(joints[i], joints[i + 1], aim), turn = i ? goes : mix(goes, body, ROOT), by = turn - before;
        before = turn;
        return by;
    });
    return chain(joints, turns, root);
}

/** The point of the painting the belly rests on, about: it is the middle of the picture. */
export const bellyOf = ({ neck, tail }) => [mix(tail[0][0], neck[0][0], 0.62), mix(tail[0][1], neck[0][1], 0.5)];

/**
 * The whole pose, as of poseOf (pose.js). frame: slide: 1 on the belly .. 0 in the air, wing: -1 down .. 1 up (on the belly 0 folded .. 1 a little open), bend: -1..1, how far the tip of the wing is behind (against its way).
 * What grows from the trunk is not stretched with it: every part hangs on it at its own joint.
 */
export function soarOf({ joints, arm, parts, face }, frame) {
    const { gaze, neck: longer = 0, head: larger = 0, wings: size = 1 } = frame, air = airOf(frame);
    const hip = [(joints.tail[0][0] + joints.neck[0][0]) / 2, joints.tail[0][1]], trunk = around(hip, { turn: air.body, wide: air.slim, tall: air.long });
    const hangs = (joint, from = joint) => around(joint, { turn: air.body, to: moved(trunk, from) }); // turned with it, not stretched
    const goes = (joint, tip, aim, more, from) => around(joint, { turn: aimed(joint, tip, aim), to: moved(trunk, from ?? joint), ...more });

    const neckBones = joints.neck.length - 1, bend = (air.neck - air.body) / neckBones;
    const neck = chain(joints.neck, Array(neckBones).fill(bend), hangs(joints.neck[0])).map((move, i) => after(move, [1, 0, 0, 1, 0, (-longer * (i + 1)) / neckBones]));
    const head = after(after(neck.at(-1), around(joints.neck.at(-1), { turn: air.head - air.neck + TURN * gaze.head[0] + NOD * gaze.head[1] })), around(face.at, { wide: 1 + larger, tall: 1 + larger }));

    const { wing: { at, size: [w, h] } } = parts, tip = [at[0] + w / 2, at[1] + h / 2], spread = (times) => ({ wide: times * air.wide, tall: times * air.tall });
    const [rootX, rootY] = joints.wing, near = [rootX, rootY + BACK], far = [rootX + joints.farWing[0], near[1] + joints.farWing[1]];
    const reach = (shoulder, aim) => {
        const [first, elbow, wrist, end] = joints.arm, upper = goes(first, elbow, aim, {}, shoulder), on = (before, joint, to, more) => around(joint, { turn: aimed(joint, to, aim + more), to: moved(before, joint) }), lower = on(upper, elbow, wrist, 0.12);
        return [upper, lower, on(lower, wrist, end, 0.2)];
    };
    return {
        body: [trunk, ...joints.legs.map(([top, foot], i) => goes(top, foot, air.legs[Math.min(i, 1)])), ...neck, head, ...tailBehind(joints.tail, after(hangs(joints.tail[0]), [1, 0, 0, 1, air.deep, -0.3 * air.deep]), air)],
        arm: reach(joints.near, air.arms[0]), farArm: joints.far && reach(joints.far, air.arms[1]), head, face: [0, 0],
        wing: goes(joints.wing, tip, air.wing, spread(size), near), farWing: goes(joints.wing, tip, air.wing + FAR.up, spread(FAR.size * size), far), flex: air.flex, farFlex: air.flex,
    };
}
