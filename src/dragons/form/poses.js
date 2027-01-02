// How the bones of a dragon as a 3D form (rig.js) lie while it stands, walks or flies. Pure.
// It looks along x, y is up, z to its left. Every bone hangs in the turn of the one before.

import { STANCES } from '../../data/dragonStances.js';
import { joined, laid, limbTurns } from './aim.js';
import { leanOf, onFours, planted } from './fours.js';
import { feetAt, risesAt } from './gait.js';
import { HANDS_FROM } from './rig.js';
import { steppedTo } from './postures.js';
import { leansFor, pivotOf } from './pivot.js';
import { jointsOf, LIFT, pawAt, stepOf } from './steps.js';

const TAU = Math.PI * 2, DEGREE = Math.PI / 180;
const AHEAD = 0.34, LEVELS = [['chest', 0.2], ['neck1', 0.3], ['neck2', 0.25], ['head', 0.25], ['tail1', 0.7]]; // radians it leans ahead when it runs; so much of that each of them takes back: its head stays level, its tail straight behind
const APART = 0.05; // standing, one foot is so far back and the other so far ahead
const ASIDE = [0.1, 0.1, 0.06, 0, -0.03, -0.05]; // the tail lies a little to one side, so the back is seen from behind
const HALF_OPEN = 0.5; // how far the wings stand off on foot, so they are seen from the front, too
const CLEAR = [0.24, -0.1, -0.16]; // [out, round, back] so much farther off a painted wing is held on foot, or it would go through its arm and its flank
const SPREAD = 1.3, AIRY = 2.1; // the wings are so much larger in flight, and small ones at the most so much again
/** How much farther wings open in flight that are only so large: those of a young one would not carry it. much: 1 as painted -> times */
export const airyOf = (much) => Math.min(AIRY, Math.max(1, 1 / much));
const SIDES = [['L', 1], ['R', -1]];

const slope = (from, to) => Math.atan2(to[1] - from[1], to[0] - from[0]);

/** Two bones reach for the ankle, the foot keeps its slant. joints: hip, knee, ankle at rest; from: where the hip is now, goal: the ankle -> turns of the three, trunk: turn of what they hang on */
export function legTurns(joints, from, goal, roll, trunk) {
    const [hip, knee, ankle] = joints, thigh = Math.hypot(knee[0] - hip[0], knee[1] - hip[1]), shin = Math.hypot(ankle[0] - knee[0], ankle[1] - knee[1]);
    const across = goal[0] - from[0], down = goal[1] - from[1], far = Math.min(Math.hypot(across, down), (thigh + shin) * 0.999);
    const bend = Math.sign((knee[0] - hip[0]) * (ankle[1] - hip[1]) - (knee[1] - hip[1]) * (ankle[0] - hip[0]));
    const inner = Math.acos(Math.max(-1, Math.min(1, (thigh ** 2 + far ** 2 - shin ** 2) / (2 * thigh * far)))), upper = Math.atan2(down, across) - bend * inner;
    const bent = [from[0] + thigh * Math.cos(upper), from[1] + thigh * Math.sin(upper)], lower = slope(bent, goal);
    const first = upper - slope(hip, knee), second = lower - slope(knee, ankle);
    return [first - trunk, second - first, -roll - second];
}

/**
 * rest: { at: { bone: [x, y, z] }, tip: end of the tail, wings?: [out, round, back], how its left wing is held on foot, folded?: the same for one that can fold }, action: 'stand', 'walk', 'sit', 'lie' (snout on its paws), 'slide' (on its belly) or 'fly', time: rounds of steps or wing beats (seconds when it stays where it is),
 * look: how far the head is turned to its left, nod: up; radians, spread: 0 folded .. 1 open, on foot, behind: whether it is seen from behind while it flies
 * for one that has a rhythm of its own (moves.js): breath: -1..1, wag: phase of its tail, swing: how far that goes, times, lean: how far it bends back, radians, side: 1 .. -1, to which side its tail lies when it rests, near: 1 its left side is seen .. -1 its right one: the foot of that side stands behind, or both legs would look like one
 * pivot: of pivotIn() (pivot.js), while it turns round on the spot; tread: of treadIn() (tread.js), while its place moves it
 * arms: how it carries them on two legs, as in dragonStances.js, or { L, R }; posture: of postures.js
 * rest.airy: of airyOf(), for its wings
 * rest.fours: whether it goes on four legs (fours.js), rest.neck: how it carries its neck, one of dragonNecks.js
 * rest.curls: radians, how far each bone of its tail rolls in while it is on foot
 * rest.lift: radians its tail is carried higher on foot, for a long one (settle.js)
 * rest.settle: { action: { hip, back, lean, neck, head, arms, tail, wings } } what this body needs to touch the ground when it rests (settle.js)
 * -> { hip: [x, y, z], wide: size of its wings, neck: how far it stretches it, times (left out: 1), skull: [ahead, up] how far its skull goes off the end of its neck, heights (left out: not at all), turns: { bone: [x, y, z, order] } }, bones that are not named are as at rest
 */
export function poseOf(rest, action, time, own = {}) {
    const { look = 0, nod = 0, spread = 0 } = own, pose = action === 'fly' ? flying(rest, time, look, own.behind) : Object.hasOwn(RESTS, action) ? resting(rest, RESTS[action], rest.settle?.[action] ?? LEVEL, time, look, nod, spread, own) : (rest.fours ? onFours : onFoot)(rest, action === 'walk' ? 1 : 0, time, look, nod, spread, own);
    if (rest.neck && !STRETCHES.includes(action)) carried(pose.turns, rest.neck);
    if (rest.lift && ['stand', 'walk'].includes(action)) LIFTED.forEach((share, i) => { pose.turns[`tail${i + 1}`][2] -= rest.lift * share; });
    return pose;
}

const STRETCHES = ['fly', 'lie', 'slide']; // there every neck goes ahead
const LIFTED = [0.45, 0.35, 0.2]; // what each of its first bones does of that, so it has no kink
/** Its neck as it is built to be, its head stays level. */
function carried(turns, { bends: [first, next], head }) {
    for (const [key, degrees] of [['neck1', first], ['neck2', next], ['head', head - first - next]]) turns[key][2] += degrees * DEGREE;
}

/** A leg that stands while the body turns over it: it goes round as a whole and to the side. ahead: where its ball is without that, root: [ahead, aside] where the leg hangs, high: how high over its ankle; turned: radians; off: [ahead, aside] so far it is away from there -> { along: how far ahead it reaches in its own direction, spread: radians it goes to the side, deeper: how much longer that makes it } */
function swungLeg(ahead, root, high, turned, off = [0, 0]) {
    const c = Math.cos(turned), s = Math.sin(turned), along = (ahead * c + root[1] * s + off[0] - root[0]) / c, aside = (along - ahead) * s - root[1] * (1 - c) + off[1], spread = -Math.asin(Math.max(-0.6, Math.min(0.6, aside / high)));
    return { along, spread, deeper: high / Math.cos(spread) - high };
}

function onFoot({ at, wings: open, folded, curls = [] }, walk, time, look, nod, spread, { breath: given, wag, swing = 1, lean: bent = 0, near = 1, arms = STANCES.calm.arms, run = 0, pivot = null, tread = null, posture: { low = 0, hip: [rolls, twists] = [0, 0], feet = {} } = {} }) {
    const wings = folded && open ? open.map((value, i) => folded[i] + (value - folded[i]) * spread) : open;
    const off = folded && open ? CLEAR.map((value) => value * spread) : CLEAR, breath = given ?? Math.sin(time * TAU * 0.35), sway = walk ? walk * Math.sin(time * TAU) : leansFor(pivot), twice = walk * Math.sin(time * TAU * 2 + 1), upright = at.fore3L[1] > HANDS_FROM;
    const sinks = walk * (0.012 + 0.008 * Math.cos(time * TAU * 2)) - 0.003 * breath * (1 - walk) - walk * risesAt(time, run), lean = walk * 0.012 * Math.sin(time * TAU * 2) + bent - walk * run * AHEAD;
    const hip = [at.hip[0], at.hip[1] - sinks - low, 0], turns = {
        hip: [0.03 * sway + rolls, twists, lean], chest: [-0.06 * sway, 0, 0],
        neck1: [0, -look * 0.3, nod * 0.3 + 0.02 * breath + 0.03 * twice], neck2: [0, -look * 0.3, nod * 0.2], head: [0, -look * 0.4, nod * 0.5 - 0.03 * twice - 0.02 * breath],
    }, begins = feetAt(run);
    for (let i = 1; i <= 6; i++) turns[`tail${i}`] = [0, ASIDE[i - 1] * (walk ? 0.5 : 1) + (walk ? 0.13 : 0.06 * swing) * Math.sin((wag ?? time * TAU * (walk ? 1 : 0.3)) - i * 0.55), curls[i - 1] ?? 0];
    if (walk && run) for (const [key, share] of LEVELS) turns[key][2] += share * walk * run * AHEAD;
    for (const [side, sign] of SIDES) {
        turns[`wing1${side}`] = wings ? [(wings[0] + off[0] + 0.04 * breath) * sign, (wings[1] + off[1]) * sign, wings[2] + off[2], 'YXZ'] : [(HALF_OPEN + 0.04 * breath) * sign, 0, 0];
        if (upright) limbTurns(jointsOf(at, 'fore', side).concat([at[`fore4${side}`]]), (arms[side] ?? arms).map(([x, y, z]) => [x + (0.16 + 0.14 * run) * sway * sign, y + 0.03 * breath, z * sign])).forEach((turn, i) => { turns[`fore${i + 1}${side}`] = turn; });
    }
    for (const foot of Object.keys(begins)) {
        if (upright && foot.startsWith('fore')) continue;
        const part = foot.slice(0, 4), side = foot[4], joints = jointsOf(at, part, side), trod = tread?.[foot], round = trod ?? (walk ? null : pivotOf(pivot, part, side)), own = trod ? trod.own : 1 - walk;
        const [stood, rises, rolled] = own ? steppedTo((part === 'hind' ? -1 : 1) * (side === 'L' ? 1 : -1) * (upright ? round?.near ?? near : 0.5) * APART, part === 'hind' ? feet[side] : null) : [0, 0, 0], stands = stood * own - 0.02 * (1 - own), [ahead, up, roll] = trod ? [0, 0, trod.roll + rolled * own] : walk ? pawAt(time - begins[foot], run) : [0, 0, rolled];
        const away = [joints[0][0] - at.hip[0], joints[0][1] - at.hip[1]], c = Math.cos(lean), s = Math.sin(lean), root = [hip[0] + c * away[0] - s * away[1], hip[1] + s * away[0] + c * away[1]];
        const stride = stepOf(joints, walk && !trod ? run : 0), ball = at[part + 4 + side], sole = [ball[0] - joints[2][0], ball[1] - joints[2][1]], rc = Math.cos(roll), rs = Math.sin(roll);
        const reach = ball[0] + ahead * stride + stands, about = round && swungLeg(reach, [root[0], joints[0][2]], root[1] - joints[2][1], round.turned, trod?.at.map((value) => value * stride)), on = about ? root[0] + about.along : reach, higher = round ? round.up * LIFT * stride : 0;
        const goal = part === 'hind' ? [on - sole[0] * rc - sole[1] * rs, ball[1] + up * LIFT * stride + rises * own + higher - (about?.deeper ?? 0) + sole[0] * rs - sole[1] * rc] // the heel goes up round the ball of the foot, which stays on the ground
            : [joints[2][0] + ahead * stride + stands, joints[2][1] + (up * LIFT + roll * 0.17) * stride];
        if (part === 'hind') turns[part + 4 + side] = [0, 0, roll * (1 - 0.5 * up)]; // and its toes stay flat
        legTurns(joints, root, goal, roll, lean).forEach((turn, i) => { turns[part + (i + 1) + side] = i || part === 'fore' ? [0, 0, turn] : [-rolls + (about?.spread ?? 0), -twists + (round?.turned ?? 0), turn]; });
        if (about) turns[part + 4 + side][0] = -about.spread * Math.cos(round.turned); // its sole stays flat
    }
    return { hip, wide: 1, turns };
}

// in flight: slopes of the bones in degrees, 180 is straight back
const TAIL = [187, 184, 180, 175, 170, 166], LEGS = { hind: [198, 181, 180, 178], fore: [226, 206, 192, 186] }, TRUNK = 7, NECK = 22; // one long line from its snout to the tip of its tail, its legs laid along that
const EVEN = [0.5, 0.5], REACH = 1.15, SKULL = [0.055, 0.045]; // from its trunk to its neck and from there to its level skull every bone takes the same share of the bend, or its skin would have a kink where one takes it all; and its neck is so much longer. SKULL: so far ahead and up its skull goes, heights: there its neck comes into the back of it, not from below
const BACK = -0.4; // the slant of the line its wings beat round, radians: however its trunk lies, they beat up and down
const SWEPT = 0.28; // radians its wings lie farther ahead than its arm bones would hold them: so their skin begins along its flank and does not go through its back
const BEHIND = { back: 0.5, beats: (beat) => 1.1 - 0.34 * beat }; // seen from behind and above: there it leans back, so the face of its wings is seen, and they do not dip into its arms
const ASTERN = { hind: -0.16, fore: 0.05 }; // radians a leg goes towards the tail, or an arm off the body
const WAVE = { high: [0.6, 0.4, 0.8, 1.4, 2.6, 4, 5.4, 6.8, 8, 9], late: 0.62 }; // degrees each piece of that line swings, from its neck to the tip of its tail, and how much later than the one before, radians: it winds through the air like a snake

function flying({ at, tip, airy = 1 }, time, look, behind) {
    const late = Math.sin(time * TAU - 0.9), beat = Math.sin(time * TAU), wave = (i) => WAVE.high[i] * Math.sin(time * TAU - i * WAVE.late), turns = {};
    /** A row of bones gets its slopes; ends: where each of them ends at rest. */
    const align = (keys, ends, goals, { round = 0, before = 0 } = {}) => {
        keys.forEach((key, i) => {
            const own = goals[i] * DEGREE - slope(at[key], ends[i]), turn = Math.atan2(Math.sin(own), Math.cos(own));
            turns[key] = !i && round ? laid(before, round, turn) : [0, 0, turn - before];
            before = turn;
        });
        return before;
    };
    const rump = (TRUNK + wave(3)) * DEGREE - slope(at.hip, at.neck1), stem = (NECK + wave(1)) * DEGREE - slope(at.neck1, at.neck2), breast = rump + (stem - rump) * EVEN[0], nape = stem * EVEN[1] + wave(0) * DEGREE;
    const c = Math.cos(nape), s = Math.sin(nape), skull = [c * SKULL[0] + s * SKULL[1], c * SKULL[1] - s * SKULL[0]]; // as its neck sees it
    Object.assign(turns, { hip: [0, 0, rump], chest: [0, 0, breast - rump], neck1: [0, 0, stem - breast], neck2: [0, 0, nape - stem] });
    Object.assign(turns, { head: [0, -look * 0.5, 0.03 * beat - nape] }); // it looks ahead
    for (const key of ['neck1', 'neck2']) turns[key][1] = -look * 0.25;
    const tail = TAIL.map((_, i) => `tail${i + 1}`);
    align(tail, [...tail.slice(1).map((key) => at[key]), tip], TAIL.map((goal, i) => goal - wave(4 + i)), { before: rump });
    for (const [side, sign] of SIDES) {
        for (const part of ['hind', 'fore']) {
            const keys = [1, 2, 3, 4].map((i) => part + i + side), [x, y] = at[keys[3]];
            align(keys, [...keys.slice(1).map((key) => at[key]), [x + 0.075, y - 0.008]], LEGS[part].map((goal, i) => goal - wave(4) - i * 0.7 * late), { round: ASTERN[part] * sign, before: part === 'fore' ? breast : rump });
        }
        turns[`wing1${side}`] = joined(['z', (behind ? BEHIND.back : BACK) - breast], ['y', -0.12 * sign], ['x', (behind ? BEHIND.beats(beat) : 0.92 - 0.52 * beat) * sign], ['z', 0.22 - SWEPT - BACK]); // not flat like a table: seen from any side a wing shows some of its face, it is never a mere stroke
        turns[`wing2${side}`] = [-0.38 * late * sign, 0, -0.6, 'ZXY'];
    }
    return { hip: [at.hip[0], at.hip[1] + 0.32 - 0.035 * Math.cos(time * TAU + 0.3), 0], wide: SPREAD * airy, neck: REACH, skull, turns };
}

// How it rests. high: its hip over the ground, back: so much farther back it lies, bends: how far each part is turned against how it stands, degrees, counted from the ground; foot: the ankle from the hip, ahead; or haunch: the leg lies beside the trunk: the way its thigh goes [ahead, up, aside], radians from ahead to its side that the shin goes and that the toes point; tail: slopes of its bones, 180 is straight back; arms: slopes of theirs, left out: as it stands; stretch: a short neck reaches so far ahead, heights, or the head would lie in the trunk; curl: how far each bone of the tail turns to the side, radians; wings: what is added to how they are held; or roof: they lie on its back like a roof, those that spread and those that fold: radians they are turned down towards its tail, their tips apart, and their lower edge out; wide: how large they are; breath: how far its back goes up and down
const RESTS = {
    lie: { high: 0.118, back: 0.14, bends: { hip: -50, chest: -52, neck1: -80, neck2: -46, head: -2 }, haunch: { thigh: [0.86, 0.16, 0.4], shin: 2.95, toes: 0.12 }, tail: [192, 190, 181, 175, 169, 161], arms: [-98, -62, -10, 0], curl: [0.35, 0.75, 0.75, 0.65, 0.5, 0.4], roof: { open: [1.22, 0.4, 0.84], folded: [0.6, 0.5, 0.5] }, wide: 0.66, breath: 1.2, stretch: 0.54 },
    sit: { high: 0.135, back: 0, bends: { hip: 10, chest: 6, neck1: 2, neck2: 0, head: 0 }, foot: 0.11, tail: [188, 184, 180, 176, 170, 164], arms: null, curl: [0.35, 0.75, 0.7, 0.6, 0.45, 0.35], wings: [0.2, 0, -0.28], wide: 0.92, breath: 0.6 },
    slide: { high: 0.125, back: 0.1, bends: { hip: -52, chest: -48, neck1: -26, neck2: -10, head: 4 }, foot: -0.2, tail: [184, 181, 179, 176, 172, 168], arms: [-24, -12, -4, 0], curl: [0, 0, 0, 0, 0, 0], wings: [0.15, 0.1, -0.28], wide: 1, breath: 0 },
};
const SLOW = 0.22, LEVEL = { hip: 0, back: 0, lean: 0, neck: 0, head: 0, arms: 0, tail: 0, wings: 1 }; // breaths in a second; what a body needs that lies well as it is

/** A leg folded beside a trunk that lies: the knee goes ahead and aside, the shin back again, and the sole is flat on the ground. from: height of its hip now, trunk: turn of what it hangs on -> turns of its bones, as limbTurns() */
function haunched(at, side, from, trunk, { thigh, shin, toes }) {
    const sign = side === 'L' ? 1 : -1, joints = jointsOf(at, 'hind', side), [hip, knee, ankle] = joints, long = (a, b) => Math.hypot(...a.map((value, k) => value - b[k])), c = Math.cos(trunk), s = Math.sin(trunk);
    const high = from + (long(hip, knee) * thigh[1]) / Math.hypot(...thigh), down = Math.max(-0.95, Math.min(0.95, (ankle[1] - high) / long(knee, ankle))), flat = Math.sqrt(1 - down * down);
    return limbTurns(joints, [[thigh[0], thigh[1], thigh[2] * sign], [Math.cos(shin) * flat, down, Math.sin(shin) * flat * sign]].map(([x, y, z]) => [c * x + s * y, c * y - s * x, z]), { trunk, round: toes * sign });
}

function resting({ at, tip, wings: open, folded, fours }, { high, back, bends, foot, haunch, tail, arms, curl, wings: held, roof, wide, breath, stretch }, settle, time, look, nod, spread, { breath: given, wag, swing = 1, side = 1 }) {
    const air = (given ?? Math.sin(time * TAU * SLOW)) * breath * DEGREE, wings = folded && open ? open.map((value, i) => folded[i] + (value - folded[i]) * spread) : open;
    const hip = [at.hip[0] - back - settle.back, high * (at.hip[1] / 0.27) + settle.hip, 0], onHands = fours && !arms, ahead = onHands ? leanOf(at, hip[1]) - bends.hip * DEGREE : 0;
    const turn = { hip: bends.hip * DEGREE + settle.lean + air + ahead, chest: bends.chest * DEGREE + settle.lean + air * 2 + ahead, neck1: bends.neck1 * DEGREE + settle.neck + ahead * 0.3, neck2: bends.neck2 * DEGREE + settle.neck, head: bends.head * DEGREE + settle.head + nod };
    const turns = { hip: [0, 0, turn.hip], chest: [0, 0, turn.chest - turn.hip], neck1: [0, -look * 0.2, turn.neck1 - turn.chest], neck2: [0, -look * 0.2, turn.neck2 - turn.neck1], head: [0, -look * 0.6, turn.head - turn.neck2] };
    /** A row of bones gets its slopes; before: how far that is turned on which it hangs. */
    const lay = (keys, ends, goals, before, round = () => 0) => keys.forEach((key, i) => {
        const own = goals[i] * DEGREE - slope(at[key], ends[i]), to = Math.atan2(Math.sin(own), Math.cos(own));
        turns[key] = laid(before, round(i), to);
        before = to;
    });
    if (onHands) Object.assign(turns, planted(at, hip, turn.hip, turn.chest));
    const tails = tail.map((_, i) => `tail${i + 1}`);
    lay(tails, [...tails.slice(1).map((key) => at[key]), tip], tail.map((value, i) => value + (i < 2 ? settle.tail / DEGREE : 0)), turn.hip, (i) => side * curl[i] + 0.02 * swing * Math.sin((wag ?? time * TAU * 0.13) - i * 0.5)); // it lies round to one side
    for (const [side, sign] of SIDES) {
        const joints = jointsOf(at, 'hind', side), c = Math.cos(turn.hip), s = Math.sin(turn.hip), away = [joints[0][0] - at.hip[0], joints[0][1] - at.hip[1]];
        const from = [hip[0] + c * away[0] - s * away[1], hip[1] + s * away[0] + c * away[1]];
        (haunch ? haunched(at, side, from[1], turn.hip, haunch) : legTurns(joints, from, [hip[0] + foot, joints[2][1]], 0, turn.hip).map((one) => [0, 0, one])).forEach((one, i) => { turns[`hind${i + 1}${side}`] = one; });
        if (arms) {
            const keys = [1, 2, 3, 4].map((i) => `fore${i}${side}`), [x, y] = at[keys[3]];
            lay(keys, [...keys.slice(1).map((key) => at[key]), [x + 0.075, y - 0.008]], arms.map((value, i) => value + (i < 3 ? settle.arms / DEGREE : 0)), turn.chest);
        }
        const [down, apart, out] = roof ? (folded ? roof.folded : roof.open) : [];
        turns[`wing1${side}`] = roof ? joined(['z', -turn.chest], ['y', apart * sign], ['x', (air - out) * sign], ['z', down]) : wings ? [(wings[0] + held[0] + air) * sign, (wings[1] + held[1]) * sign, wings[2] + held[2] - turn.chest * WINGS_KEEP, 'YXZ'] : [(HALF_OPEN + air) * sign, 0, -turn.chest * WINGS_KEEP];
    }
    return { hip, wide: wide * settle.wings, neck: stretch ? Math.min(1.4, Math.max(1, stretch / Math.hypot(at.head[0] - at.chest[0], at.head[1] - at.chest[1]))) : 1, turns };
}
const WINGS_KEEP = 0.6; // so much of the back's slant the wings do not take part in

const BLINK_EVERY = 3.7, BLINK = 0.22; // seconds
/** How far the lids are down, 0..1: fast past the middle, where an eye looks bored. */
export function lidsAt(seconds) {
    const since = seconds % BLINK_EVERY;
    return since < BLINK ? 1 - (1 - Math.sin((since / BLINK) * Math.PI)) ** 3 : 0;
}
