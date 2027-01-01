// How a dragon stands and walks that goes on four legs: its back level, all paws on the ground, its head carried ahead. Pure. As in poses.js.
import { joined, laid, limbTurns } from './aim.js';
import { feetAt, risesAt } from './gait.js';
import { leansFor, pivotOf } from './pivot.js';
import { steppedTo } from './postures.js';
import { jointsOf, LIFT, pawAt, stepOf } from './steps.js';

const TAU = Math.PI * 2, DEGREE = Math.PI / 180;
const REACH = 0.86, PALM = 0.056; // so much of its length an arm is stretched while it carries, the rest is the bend of the elbow; how high a wrist is over a flat paw, heights
const AHEAD = 0.07; // the middle of its four paws is so far ahead of where it is put: its tail needs room behind
const UNDER = 0.035; // so far behind its shoulder a hand carries, heights
const STRAIGHT = 0.95, BEFORE = 0.012; // sitting: so much of its length an arm is stretched, its hands are a little ahead of its shoulders, heights
const LOW = 0.96; // its legs are bent a little: shares of how high they begin when it sits up
const PITCH = [-1.36, -0.75]; // radians its back is laid ahead at the most and at the least, against how it sits up
const RISE = { neck1: 0.62, neck2: 0.92 }; // so much of that its neck takes back
const TAIL = [200, 188, 166, 138, 112, 98]; // slopes of its bones, degrees, 180 is straight back
const SWAY = { stands: 0.06, walks: 0.12 }, ASIDE = [0.08, 0.08, 0.05, 0, -0.03, -0.05]; // of its tail, radians
const WINGS_KEEP = 0.9; // so much of the back's slant its wings do not take part in
const APART = { fore: 0.045, hind: -0.05 }; // standing, one paw of a pair is ahead of the other, the other pair the other way round
const WIDE = 0.82; // its hands are under it, not beside it: shares of where they are when they hang
const ELBOW = [-1, 0.1, 0.45], KNEE = [1, 0.1, 0.12]; // where they point: ahead, up, aside

const add = (a, b, k = 1) => a.map((value, i) => value + b[i] * k), dot = (a, b) => a.reduce((sum, value, i) => sum + value * b[i], 0), far = (a, b) => Math.hypot(...add(a, b, -1));
const turned = ([x, y, z], by) => { const c = Math.cos(by), s = Math.sin(by); return [x * c - y * s, x * s + y * c, z]; };
const swung = ([x, y, z], by) => { const c = Math.cos(by), s = Math.sin(by); return [x * c + z * s, y, z * c - x * s]; }; // over the ground
const slope = (from, to) => Math.atan2(to[1] - from[1], to[0] - from[0]), within = (value, [least, most]) => Math.max(least, Math.min(most, value));

/** Two bones that reach from root to goal; bends: where the joint between them points -> the ways of both */
function reaching(joints, root, goal, bends) {
    const upper = far(joints[0], joints[1]), lower = far(joints[1], joints[2]), whole = add(goal, root, -1), long = Math.min(Math.hypot(...whole), (upper + lower) * 0.998), way = whole.map((value) => value / Math.hypot(...whole));
    const along = (upper ** 2 + long ** 2 - lower ** 2) / (2 * long), off = Math.sqrt(Math.max(0, upper ** 2 - along ** 2)), side = add(bends, way, -dot(bends, way)), size = Math.hypot(...side) || 1;
    const middle = way.map((value, i) => value * along + (side[i] / size) * off);
    return [middle, add(way.map((value) => value * long), middle, -1)];
}

/** How its back lies, so that all its legs reach the ground -> { pitch: how far it is laid ahead, radians, below 0; high: its hip over the ground, heights } */
export function backOf(at) {
    const [shoulder, elbow, wrist] = jointsOf(at, 'fore', 'L'), arm = far(shoulder, elbow) + far(elbow, wrist), up = shoulder[1] - at.hip[1], ahead = shoulder[0] - at.hip[0], leg = add(at.hind1L, at.hip, -1);
    let pitch = -1.1, high = 0;
    for (let i = 0; i < 6; i++) { // each hangs on the other
        high = at.hind1L[1] * LOW - turned(leg, pitch)[1];
        pitch = within(Math.atan2(ahead, up) - Math.acos(within((arm * REACH + PALM - high) / Math.hypot(up, ahead), [-1, 1])), PITCH);
    }
    return { pitch, high };
}

/** How far its back leans ahead when it sits and its hands reach the ground, radians, below 0. high: its hip over the ground */
export function leanOf(at, high) {
    const [shoulder, elbow, wrist] = jointsOf(at, 'fore', 'L'), up = shoulder[1] - at.hip[1], ahead = shoulder[0] - at.hip[0], goal = (far(shoulder, elbow) + far(elbow, wrist)) * STRAIGHT + PALM - high;
    return Math.min(0, Math.asin(within(goal / Math.hypot(up, ahead), [-1, 1])) - Math.atan2(up, ahead));
}

/** Its forelegs while it sits: straight down to the ground. hip: where that is, lean, breast: how far hip and chest are turned -> { bone: turns } */
export function planted(at, hip, lean, breast) {
    const turns = {}, chest = add(hip, turned(add(at.chest, at.hip, -1), lean));
    for (const [side, sign] of [['L', 1], ['R', -1]]) {
        const joints = jointsOf(at, 'fore', side), root = add(chest, turned(add(joints[0], at.chest, -1), breast)), goal = [root[0] + BEFORE, PALM, joints[2][2] * WIDE];
        const ways = [...reaching(joints, root, goal, [ELBOW[0], ELBOW[1], ELBOW[2] * sign]), [1, -0.12, 0]];
        limbTurns([...joints, at[`fore4${side}`]], ways.map((way) => turned(way, -breast))).forEach((turn, i) => { turns[`fore${i + 1}${side}`] = turn; });
    }
    return turns;
}

/** walk: 1 it goes, 0 it stands; the rest as of poseOf() in poses.js */
export function onFours({ at, tip, wings: open, folded, curls = [] }, walk, time, look, nod, spread, { breath: given, wag, swing = 1, run = 0, pivot = null, tread = null, posture: { front = 0, paws = {}, feet = {} } = {} }) {
    const begins = feetAt(run), { pitch: level, high } = backOf(at), pitch = level + front, breath = given ?? Math.sin(time * TAU * 0.35), twice = walk * Math.cos(time * TAU * 2), sway = walk ? walk * Math.sin(time * TAU) : leansFor(pivot), plain = stepOf(jointsOf(at, 'hind', 'L')), stride = stepOf(jointsOf(at, 'hind', 'L'), walk ? run : 0);
    const lean = pitch + 0.012 * walk * Math.sin(time * TAU * 2 + 0.8), breast = lean - 0.006 * breath, wings = folded && open ? open.map((value, i) => folded[i] + (value - folded[i]) * spread) : open;
    const chest = turned(add(at.chest, at.hip, -1), lean), rootOf = (joint, part) => (part === 'hind' ? turned(add(joint, at.hip, -1), lean) : add(chest, turned(add(joint, at.chest, -1), breast)));
    const hip = [AHEAD - (rootOf(at.fore1L, 'fore')[0] + rootOf(at.hind1L, 'hind')[0]) / 2, high - walk * 0.008 - 0.006 * twice + walk * risesAt(time, run), 0];
    const neck1 = breast * (1 - RISE.neck1) + 0.015 * breath + 0.03 * twice + nod * 0.3, neck2 = breast * (1 - RISE.neck2) + nod * 0.5;
    const turns = { hip: [0.03 * sway, 0, lean], chest: [-0.05 * sway, 0, breast - lean], neck1: [0, 0, neck1 - breast], neck2: [0, -look * 0.35, neck2 - neck1], head: [0, -look * 0.65, nod - neck2 - 0.03 * twice] };
    let before = lean;
    TAIL.forEach((goal, i) => {
        const key = `tail${i + 1}`, to = goal * DEGREE - slope(at[key], at[`tail${i + 2}`] ?? tip), turn = Math.atan2(Math.sin(to), Math.cos(to)) + (curls[i] ?? 0);
        turns[key] = laid(before, ASIDE[i] * (walk ? 0.5 : 1) + (walk ? SWAY.walks : SWAY.stands * swing) * Math.sin((wag ?? time * TAU * (walk ? 1 : 0.3)) - i * 0.55), turn);
        before = turn;
    });
    for (const [side, sign] of [['L', 1], ['R', -1]]) {
        const held = wings ?? [0.5, 0, 0];
        turns[`wing1${side}`] = joined(['z', -breast * WINGS_KEEP], ['y', held[1] * sign], ['x', (held[0] + 0.04 * breath) * sign], ['z', held[2]]);
        for (const part of ['fore', 'hind']) {
            const joints = jointsOf(at, part, side), end = at[part + 4 + side], root = add(hip, rootOf(joints[0], part)), trunk = part === 'fore' ? breast : lean;
            const trod = tread?.[part + side], own = trod ? trod.own : 1 - walk, step = trod ? plain : stride, [stood, lifted, rolled] = own ? steppedTo(APART[part] * sign, (part === 'fore' ? paws : feet)[side]) : [0, 0, 0], stands = stood * own, [ahead, up, roll] = trod ? [0, trod.up, trod.roll + rolled * own] : walk ? pawAt(time - begins[part + side], run) : [0, 0, rolled];
            const round = trod ?? (walk ? null : pivotOf(pivot, part, side)), rises = (up * LIFT + (trod ? trod.roll : roll * walk) * 0.17) * step + lifted * own + (round && !trod ? round.up * LIFT * stride : 0), about = (way) => (round ? swung(way, round.turned) : way), off = trod ? [trod.at[0] * step, 0, trod.at[1] * step] : [0, 0, 0];
            const goal = add(off, about(part === 'fore' ? [root[0] - UNDER + ahead * stride + stands, PALM + rises, joints[2][2] * WIDE] : [root[0] + joints[2][0] - joints[0][0] + ahead * stride + stands, joints[2][1] + rises, joints[2][2]]));
            const paw = about(turned(part === 'fore' ? [1, -0.12, 0] : add(end, joints[2], -1), -roll)), ways = [...reaching(joints, root, goal, about((part === 'fore' ? ELBOW : KNEE).map((value, i) => (i === 2 ? value * sign : value)))), paw];
            limbTurns([...joints, end], ways.map((way) => turned(way, -trunk))).forEach((turn, i) => { turns[part + (i + 1) + side] = turn; });
            turns[part + 4 + side] = [0, 0, roll];
        }
    }
    return { hip, wide: 1, turns };
}
