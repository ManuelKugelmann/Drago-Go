// How the bones of a dragon as a 3D form (rig.js) lie while it stands, walks or flies. Pure.
// It looks along x, y is up, z to its left. Every bone hangs in the turn of the one before.

const TAU = Math.PI * 2, DEGREE = Math.PI / 180;
const STRIDE = 0.6, LONGEST = 0.2, LIFT = 0.27, ON_GROUND = 0.64; // of a step: how long it is for a leg of 1 and at the most, how high the paw goes for a step of 1, for how much of the time it stands
const FEET = { hindL: 0, foreL: 0.25, hindR: 0.5, foreR: 0.75 }; // when each paw begins its step
const HANDS_FROM = 0.2; // the forepaws of one that stands upright are higher than this
const ASIDE = [0.1, 0.1, 0.06, 0, -0.03, -0.05]; // the tail lies a little to one side, so the back is seen from behind
const HALF_OPEN = 0.5; // how far the wings stand off on foot, so they are seen from the front, too
const SPREAD = 1.3; // the wings are so much larger in flight
const SIDES = [['L', 1], ['R', -1]];

const ease = (share) => share * share * (3 - 2 * share);
const slope = (from, to) => Math.atan2(to[1] - from[1], to[0] - from[0]);

/** Where a paw is in its step: [ahead, up, how far it rolls over its toes]. */
function pawAt(phase) {
    const share = ((phase % 1) + 1) % 1;
    if (share < ON_GROUND) return [0.5 - share / ON_GROUND, 0, Math.max(0, share / ON_GROUND - 0.75) * 1.6];
    const swing = (share - ON_GROUND) / (1 - ON_GROUND);
    return [ease(swing) - 0.5, Math.sin(Math.PI * swing), (1 - swing) * 0.5];
}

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

const lengthOf = (joints) => Math.hypot(joints[1][0] - joints[0][0], joints[1][1] - joints[0][1]) + Math.hypot(joints[2][0] - joints[1][0], joints[2][1] - joints[1][1]);
const jointsOf = (at, part, side) => [1, 2, 3].map((i) => at[part + i + side]), stepOf = (joints) => Math.min(LONGEST, lengthOf(joints) * STRIDE);

/** at: { bone: [x, y, z] } at rest -> how far it goes in one round of 'walk', in its own height: so much its paws go back while they stand. */
export const strideOf = (at) => stepOf(jointsOf(at, 'hind', 'L')) / ON_GROUND;

/**
 * rest: { at: { bone: [x, y, z] }, tip: end of the tail, wings?: [out, round, back], how its left wing is held on foot }, action: 'stand', 'walk' or 'fly', time: rounds of steps or wing beats (seconds when it stands),
 * look: how far the head is turned to its left, nod: up; radians
 * -> { hip: [x, y, z], wide: size of its wings, turns: { bone: [x, y, z, order] } }, bones that are not named are as at rest
 */
export function poseOf(rest, action, time, { look = 0, nod = 0 } = {}) {
    return action === 'fly' ? flying(rest, time, look) : onFoot(rest, action === 'walk' ? 1 : 0, time, look, nod);
}

function onFoot({ at, wings }, walk, time, look, nod) {
    const breath = Math.sin(time * TAU * 0.35), sway = walk * Math.sin(time * TAU), twice = walk * Math.sin(time * TAU * 2 + 1), upright = at.fore3L[1] > HANDS_FROM;
    const sinks = walk * (0.012 + 0.008 * Math.cos(time * TAU * 2)) - 0.003 * breath * (1 - walk), lean = walk * 0.012 * Math.sin(time * TAU * 2);
    const hip = [at.hip[0], at.hip[1] - sinks, 0], turns = {
        hip: [0.03 * sway, 0, lean], chest: [-0.06 * sway, 0, 0],
        neck1: [0, -look * 0.3, nod * 0.3 + 0.02 * breath + 0.03 * twice], neck2: [0, -look * 0.3, nod * 0.2], head: [0, -look * 0.4, nod * 0.5 - 0.03 * twice - 0.02 * breath],
    };
    for (let i = 1; i <= 6; i++) turns[`tail${i}`] = [0, ASIDE[i - 1] * (walk ? 0.5 : 1) + (walk ? 0.13 : 0.06) * Math.sin(time * TAU * (walk ? 1 : 0.3) - i * 0.55), 0];
    for (const [side, sign] of SIDES) {
        turns[`wing1${side}`] = wings ? [(wings[0] + 0.04 * breath) * sign, wings[1] * sign, wings[2], 'YXZ'] : [(HALF_OPEN + 0.04 * breath) * sign, 0, 0];
        if (upright) Object.assign(turns, { [`fore1${side}`]: [0, 0, 0.28 * sway * sign + 0.03 * breath], [`fore2${side}`]: [0, 0, 0.1 * sway * sign] });
    }
    for (const foot of Object.keys(FEET)) {
        if (upright && foot.startsWith('fore')) continue;
        const part = foot.slice(0, 4), side = foot[4], [ahead, up, roll] = walk ? pawAt(time - FEET[foot]) : [0, 0, 0], joints = jointsOf(at, part, side);
        const away = [joints[0][0] - at.hip[0], joints[0][1] - at.hip[1]], c = Math.cos(lean), s = Math.sin(lean), stands = walk ? -0.02 : foot === 'hindR' || foot === 'foreL' ? -0.05 : 0.02;
        const stride = stepOf(joints);
        const goal = [joints[2][0] + ahead * stride + stands, joints[2][1] + (up * LIFT + roll * 0.17) * stride];
        legTurns(joints, [hip[0] + c * away[0] - s * away[1], hip[1] + s * away[0] + c * away[1]], goal, roll, lean).forEach((turn, i) => { turns[part + (i + 1) + side] = [0, 0, turn]; });
    }
    return { hip, wide: 1, turns };
}

// in flight: slopes of the bones in degrees, 180 is straight back
const TAIL = [181, 179, 177, 176, 174, 170], LEGS = { hind: [212, 176, 172, 178], fore: [238, 186, 176, 180] };

function flying({ at, tip }, time, look) {
    const beat = Math.sin(time * TAU), late = Math.sin(time * TAU - 0.9), rump = 0.02 + 0.03 * late, turns = { hip: [0, 0, rump], neck1: [0, -look * 0.3, -0.38], neck2: [0, -look * 0.3, -0.22], head: [0, -look * 0.4, 0.52] };
    /** A row of bones gets its slopes; ends: where each of them ends at rest. */
    const align = (keys, ends, goals, round = 0) => {
        let before = rump;
        keys.forEach((key, i) => {
            const own = goals[i] * DEGREE - slope(at[key], ends[i]), turn = Math.atan2(Math.sin(own), Math.cos(own));
            turns[key] = [i ? 0 : round, 0, turn - before];
            before = turn;
        });
    };
    const tail = TAIL.map((_, i) => `tail${i + 1}`);
    align(tail, [...tail.slice(1).map((key) => at[key]), tip], TAIL.map((goal, i) => goal + (i * 1.6 + 2) * (i % 2 ? late : beat) * 0.8));
    for (const [side, sign] of SIDES) {
        for (const part of ['hind', 'fore']) {
            const keys = [1, 2, 3, 4].map((i) => part + i + side), [x, y] = at[keys[3]];
            align(keys, [...keys.slice(1).map((key) => at[key]), [x + 0.075, y - 0.008]], LEGS[part].map((goal) => goal + 3 * late), -0.12 * sign);
        }
        turns[`wing1${side}`] = [(1.32 - 0.52 * beat) * sign, 0.22 * sign, -0.1, 'YXZ'];
        turns[`wing2${side}`] = [-0.38 * late * sign, 0, -0.92, 'ZXY'];
    }
    return { hip: [at.hip[0], at.hip[1] + 0.32 - 0.035 * Math.cos(time * TAU + 0.3), 0], wide: SPREAD, turns };
}

const BLINK_EVERY = 3.7, BLINK = 0.22; // seconds
/** How far the lids are down, 0..1: fast past the middle, where an eye looks bored. */
export function lidsAt(seconds) {
    const since = seconds % BLINK_EVERY;
    return since < BLINK ? 1 - (1 - Math.sin((since / BLINK) * Math.PI)) ** 3 : 0;
}
