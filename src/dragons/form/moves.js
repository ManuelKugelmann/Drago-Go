// What a painted dragon does (a frame of painted/motion.js), done by a 3D form: which way it stands, how its bones lie. Pure.
import { poseOf } from './poses.js';

const ASIDE = 0.32, AWAY = 0.85; // radians: standing sideways it is turned a little to who looks at it, going away it is seen from half behind
const HALF = Math.PI / 2, TAU = Math.PI * 2;
const TO_CHILD = 1.05, ROUND = 0.8, UP = 0.32; // how far its head turns to the child, to a thing beside it, up and down
const ROLL = 0.3; // radians: in flight it shows its back a little, or its wings would be lost when they are level
const BESIDE = 0.25; // it looks so little to its far side: its face would be lost
const EYES = [0.8, 0.8];
const SAME = { blink: 'stand', stand: 'stand', sit: 'sit', hungry: 'sit', sleep: 'lie' };

/** Where it looks when it stands: 0 to the right, -HALF at who looks at it. flip: 1 right .. -1 left */
export function headingOf({ view = 'side', flip = 1 }) {
    if (view === 'halfBack') return HALF - flip * (HALF - AWAY);
    if (view === 'back') return HALF;
    if (view === 'front') return -HALF + 0.12 * flip;
    return -HALF + flip * (HALF - ASIDE);
}

const mix = (a, b, t) => a + (b - a) * t, turned = (a, b, t) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * t; // the short way round
/** Out of two ways to lie of the same bones. */
function blended(one, other, t) {
    const turns = {};
    for (const key of new Set([...Object.keys(one.turns), ...Object.keys(other.turns)])) {
        const a = one.turns[key] ?? [0, 0, 0], b = other.turns[key] ?? [0, 0, 0], order = a[3] ?? b[3];
        turns[key] = [0, 1, 2].map((i) => turned(a[i], b[i], t));
        if (order) turns[key].push(order);
    }
    return { hip: one.hip.map((value, i) => mix(value, other.hip[i], t)), wide: mix(one.wide, other.wide, t), turns };
}

/**
 * rest: as in poses.js, frame: of motion.js. -> { pose: { hip, wide, turns }, spread: 0..1 how far wings that can fold are open, talk, shut, smile, brow, frown, gaze: [right, up], heading: radians, hop, squash }
 */
export function movesOf(rest, frame) {
    const { cell, morph, mood, breath = 0, wag = 0, swing = 1, joy = 0, wave = 0, waved = 0, bow = 0, walk = 0, stride = 0, fly = 0, lean = 0, gaze, ahead, tilt = 0, view = 'side', flip = 1 } = frame;
    const side = flip < 0 && view === 'side' ? -1 : 1, sideways = view === 'side', [headX, headY] = gaze.head, [eyeX, eyeY] = gaze.eye;
    const look = !sideways ? (view === 'front' ? -headX * 0.5 : 0) : ahead ? TO_CHILD - 0.2 * headX : Math.max(-BESIDE, Math.min(TO_CHILD, -headX * ROUND));
    const own = { look: look * side, nod: -headY * UP * (ahead ? 0.5 : 1) - (mood.nod ?? 0) * 0.7, breath, wag, swing, lean: -0.34 * bow, spread: joy, side };
    if (frame.slide !== undefined) { // on its belly .. in the air, for a slider (slider.js): its belly stays where it is
        const down = poseOf(rest, 'slide', 0, { ...own, spread: 0.35 * frame.wing }), up = poseOf(rest, 'fly', Math.asin(frame.wing) / TAU, own);
        up.turns.hip[0] += ROLL;
        up.hip[1] = down.hip[1];
        return { ...facing(), pose: blended(down, up, 1 - frame.slide), spread: 1 - frame.slide * 0.7 };
    }
    if (fly) {
        const pose = poseOf(rest, 'fly', stride, own);
        if (sideways) pose.turns.hip[0] += ROLL * side;
        return { ...facing(), pose, spread: 1 };
    }
    const standing = (kind) => (SAME[kind] === 'stand' ? (walk ? blended(poseOf(rest, 'stand', 0, own), poseOf(rest, 'walk', stride, own), walk) : poseOf(rest, 'stand', 0, own)) : poseOf(rest, SAME[kind], 0, own));
    const pose = morph ? blended(standing(morph.from), standing(morph.to), morph.t) : standing(cell), { turns } = pose, add = (key, x, y, z) => { const to = turns[key] ??= [0, 0, 0]; to[0] += x; to[1] += y; to[2] += z; };
    const up = SAME[morph ? morph.to : cell] === 'lie' ? 0 : 1, beat = joy * Math.sin(wag);
    add('neck1', 0, 0, (-(mood.neck ?? 0) * 0.7 + 0.12 * joy + 0.1 * bow) * up);
    add('head', tilt * side + 0.02 * lean, 0, (0.24 * bow + 0.04 * lean) * up);
    add('tail1', 0, 0, -(mood.tailUp ?? 0) * 0.8 * up);
    for (const [key, sign] of [['L', 1], ['R', -1]]) {
        add(`fore1${key}`, -0.5 * sign * joy, 0, (0.95 + 0.25 * beat) * joy);
        add(`fore2${key}`, 0, 0, 0.35 * joy);
        add(`wing1${key}`, sign * (0.4 * joy + 0.3 * beat + (mood.wings ?? 0) * 0.6 * up), 0, 0);
    }
    const near = side > 0 ? 'L' : 'R'; // it waves with the arm that is seen
    add(`fore1${near}`, (near === 'L' ? -0.6 : 0.6) * wave, 0, 1.5 * wave);
    add(`fore2${near}`, 0, 0, (0.5 + 0.4 * Math.sin(waved)) * wave);
    return { ...facing(), pose, spread: joy };

    function facing() {
        return { heading: headingOf({ view, flip }), talk: frame.mouth ?? 0, shut: cell === 'sleep' && !morph ? 1 : cell === 'blink' ? Math.max(frame.lid, 0) : frame.lid ?? 0, smile: (mood.smile ?? 0) * 0.008 + 0.006 * joy, brow: mood.brow ?? 0, frown: mood.frown ?? 0, gaze: ahead || !sideways ? [0, -eyeY * EYES[1]] : [eyeX * EYES[0] * side, -eyeY * EYES[1]], hop: frame.hop ?? 0, squash: frame.squash ?? 0 };
    }
}
