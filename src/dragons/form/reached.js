// A paw that goes to a place on its own body, a hand behind its ear or a hind paw at its neck, and moves to and fro there. Every body finds its own way: where its neck is just now, and how long its limbs are. Pure.
import { limbTurns } from './aim.js';

const TRUNK = { fore: ['chest', ['neck1', 'neck2', 'head']], hind: ['hip', ['chest', 'neck1', 'neck2', 'head']] }; // what such a limb hangs on, and the bones from there to its head
const MOST = 0.985; // so much of its length it is stretched at the most: straight it would look like a stick

const add = (a, b, k = 1) => a.map((value, i) => value + b[i] * k), dot = (a, b) => a.reduce((sum, value, i) => sum + value * b[i], 0), long = (a) => Math.hypot(...a);
const ROUND = { X: ([x, y, z], c, s) => [x, c * y - s * z, s * y + c * z], Y: ([x, y, z], c, s) => [c * x + s * z, y, c * z - s * x], Z: ([x, y, z], c, s) => [c * x - s * y, s * x + c * y, z] };

/** A place as it is once its bone is turned. turn: [x, y, z, order], the last axis of `order` comes first */
export function turnedBy(at, [x = 0, y = 0, z = 0, order = 'XYZ'] = []) {
    const by = { X: x, Y: y, Z: z };
    return [...order].reverse().reduce((place, axis) => ROUND[axis](place, Math.cos(by[axis]), Math.sin(by[axis])), at);
}

/** Where a place on a bone is now, as the trunk of this limb sees it. spot: from that bone, heights */
export function placeOn(at, turns, limb, bone, spot) {
    const [trunk, links] = TRUNK[limb], way = [trunk, ...links.slice(0, links.indexOf(bone) + 1)];
    return add(way.slice(1).reduceRight((place, key, i) => add(turnedBy(place, turns[key]), add(at[key], at[way[i]], -1)), spot), at[trunk]);
}

/**
 * rest: { at: { bone: [x, y, z] } }, turns: of a pose (poses.js), changed in place; side: 1 its left limb, -1 its right one; share: 0..1 how far it is there
 * reach: { limb: 'fore' or 'hind', bone, spot: where on that bone its paw goes to, paw: which way that points then, bends: where its knee or elbow points, both as seen beside the ground; strokes: how far it goes to and fro there }, all for a left limb, [ahead, up, aside], heights; stroke: -1..1
 */
export function reachSelf({ at }, turns, { limb, bone, spot, paw, bends, strokes = [0, 0, 0] }, side, share, stroke = 0) {
    const names = [1, 2, 3].map((i) => `${limb}${i}${side > 0 ? 'L' : 'R'}`), joints = [...names, `${limb}4${side > 0 ? 'L' : 'R'}`].map((name) => at[name]);
    if (!share || joints.includes(undefined)) return;
    const pitch = turns.hip[2] + (limb === 'fore' ? turns.chest[2] : 0), sided = ([x, y, z]) => [x, y, z * side], level = (way) => turnedBy(sided(way), [0, 0, -pitch]), end = add(joints[3], joints[2], -1), points = level(paw).map((value) => value / long(paw));
    const goal = add(add(placeOn(at, turns, limb, bone, sided(add(spot, strokes, stroke))), points, -long(end)), joints[0], -1), upper = long(add(joints[1], joints[0], -1)), lower = long(add(joints[2], joints[1], -1));
    const far = Math.min(long(goal), (upper + lower) * MOST), ahead = goal.map((value) => value / long(goal)), along = (upper ** 2 - lower ** 2 + far ** 2) / (2 * far);
    const aside = add(level(bends), ahead, -dot(level(bends), ahead)), joint = add(ahead.map((value) => value * along), aside, Math.sqrt(Math.max(0, upper ** 2 - along ** 2)) / (long(aside) || 1));
    limbTurns(joints, [joint, add(ahead.map((value) => value * far), joint, -1), points]).forEach((turn, i) => {
        const now = turns[names[i]] ?? [0, 0, 0];
        turns[names[i]] = turn.map((value, k) => now[k] + Math.atan2(Math.sin(value - now[k]), Math.cos(value - now[k])) * share);
    });
}
