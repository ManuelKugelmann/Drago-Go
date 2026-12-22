// Where every bone of a dragon is at a moment: one 4 x 4 matrix per bone (columns first), for the body of skin.js. Pure.
import { moved } from './bones.js';
import { poseOf } from './gaits.js';
import { bonesOf, roomOf } from './skin.js';

const TAU = Math.PI * 2;
const STANCE = 0.16; // both sides come from one picture: standing, the right paws are this much (of a leg) apart from the left ones

const times = (a, b) => {
    const out = new Array(16).fill(0);
    for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) out[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k];
    return out;
};
const shift = (x, y, z) => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1];
const around = (x, y, turn) => times(shift(x, y, 0), times(turn, shift(-x, -y, 0)));
const sideways = (angle) => { const c = Math.cos(angle), s = Math.sin(angle); return [c, 0, s, 0, 0, 1, 0, 0, -s, 0, c, 0, 0, 0, 0, 1]; };
const outwards = (angle) => { const c = Math.cos(angle), s = Math.sin(angle); return [1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]; };

/**
 * how: { walk, glide, sit, eat, play } of gaits.js, look: where the head turns, radians, plus = to its left.
 * wings: how far they are open to the sides when it does not fly, radians.
 * -> { matrices: Float32Array of 16 per bone, speed: how far it walks in a second, in its own height }
 */
export function skeletonOf(rig, stage, seconds, how = {}, out = null) {
    const { order, count } = bonesOf(rig), { middle, sole, unit } = roomOf(rig), { glide = 0, look = 0, wings = 0.42 } = how;
    const both = { ...rig, legs: { nearHind: rig.legs.nearHind, nearFront: rig.legs.nearFront, farHind: rig.legs.nearHind, farFront: rig.legs.nearFront }, stance: STANCE };
    const pose = poseOf(both, stage, seconds, how), matrices = out ?? new Float32Array(count * 16);
    const flat = ({ a, b, x, y }) => [a, -b, 0, 0, b, a, 0, 0, 0, 0, 1, 0, (a * middle - b * sole + x - middle) / unit, (sole - b * middle - a * sole - y) / unit, 0, 1];
    const place = (move, point) => { const [x, y] = moved(move, point); return [(x - middle) / unit, (sole - y) / unit]; };
    const put = (bone, matrix) => matrices.set(matrix, bone * 16);

    // the trunk; the neck turns bone by bone to where it looks; the tail swings bone by bone
    const [trunk, ...rest] = pose.body, necks = rig.neck.length - 1;
    put(order.body, flat(trunk));
    let turn = shift(0, 0, 0);
    for (let i = 0; i <= necks; i++) {
        turn = times(turn, around(...place(i ? rest[i - 1] : trunk, rig.neck[i]), sideways((look * (i + 1)) / ((necks + 1) * (necks + 2) / 2))));
        put(order.body + 1 + i, times(turn, flat(rest[i])));
    }
    const { quick, power, beat, breath, hop } = pose.wag;
    turn = shift(0, 0, 0);
    for (let i = 0; i < rig.tail.length - 1; i++) {
        const swing = Math.sin((seconds * (0.35 + 1.6 * quick) - i * 0.12) * TAU) * (0.07 + 0.16 * quick);
        turn = times(turn, around(...place(i ? rest[necks + i] : trunk, rig.tail[i]), sideways(swing)));
        put(order.body + 2 + necks + i, times(turn, flat(rest[necks + 1 + i])));
    }

    for (const name of ['nearHind', 'nearFront', 'farHind', 'farFront']) pose.legs[name].forEach((move, i) => put(order[name] + i, flat(move)));

    // the wings turn around the length of the body; the outer half follows a little later
    const root = place(trunk, rig.wing.root), base = flat(trunk);
    for (const [name, side] of [['nearWing', 1], ['farWing', -1]]) for (const part of [0, 1]) {
        const flying = 0.66 - 0.05 * breath - 0.4 * power * pose.stroke(beat - part * 0.14), angle = (wings + 0.03 * breath - 0.25 * hop) * (1 - glide) + flying * glide;
        put(order[name] + part, times(around(...root, outwards(side * angle)), base));
    }
    return { matrices, speed: pose.speed / unit };
}
