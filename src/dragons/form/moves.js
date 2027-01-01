// What a painted dragon does (a frame of painted/motion.js), done by a 3D form: which way it stands, how its bones lie. Pure.
import { STANCES } from '../../data/dragonStances.js';
import { headingFor } from '../painted/turned.js';
import { joined, limbTurns } from './aim.js';
import { reachFood } from './grasp.js';
import { idling, scratching, wingsFor } from './idle.js';
import { cornerOf, HOME, lookOf } from './neck.js';
import { poseOf } from './poses.js';
import { armsBetween, postureOf } from './postures.js';
import { tongueMoves } from './tongue.js';

const TAU = Math.PI * 2, DEGREE = Math.PI / 180;
const UP = 0.32; // how far its head goes up and down
const NOSE = 0.55; // radians: seen from behind in flight its nose points down, so its horns stand up instead of pointing at the eye
const SWINGS = 0.16; // radians, for every bone of the tail
const CALMLY = 0.45, FAINTLY = 0.28, BITES = 0.66; // so much less than for a yawn its mouth opens for words, and less still when it is worn out; so much of a yawn is a bite
const SWEEPS = [0.5, 0.26, 0.12, 0.04], OTHER = [1.9, -0.3]; // radians: seen from behind its tail goes aside, or it would stand before its neck and its head like a finger; the less the more it goes to the right, and then a little to the other side
const TOWARDS = 1.9; // from the front it would stand up behind its head like a pole: there it goes aside, too, and lies as it is as soon as it is seen beside the body
const SAGS = { wings: 0.32, tail: [0, 0, 0.15, 0.45, 0.65, 0.7] }; // radians: how far the wings of one that is worn out hang, and every bone of its tail: the end of it, for its root is close to the ground
const STRETCHED = 0.55; // so much of its flight is in a leap: all of it would not find room in its picture
const CLEARS = 0.02; // heights it draws its belly up over what it leaps over
const ROLL = 0.3; // radians: in flight it shows its back a little, or its wings would be lost when they are level
const RAISED = [0.42, 0.95, 0.72], FLAPS = 0.16, WIDER = 1.2; // for joy: how its wings are held then, as rest.wings: behind the head and never in towards the face; how far they beat, how large they get
const BEATEN = [0.62, 0.3, 0.3], BEATS = 0.62; // the same when it beats them where it stands, wide open, and how far they go up and down then
const WAVING = [[1, 0.1, 0.25], [1.2, 1, 0.1], [0.5, 1, 0]], OPEN = [[0.8, 0.1, 0.9], [0.75, 0.8, 0.6], [0.9, 0.7, 0.7]]; // ways of the upper arm, the lower one and the paw: ahead, up, aside
const EYES = [0.8, 0.8], GLANCES = 0.7, CHEEK = 0.45, SMILES = 0.036, GLAD = 0.5, AVERTED = [0.5, -0.5], LOOKS_UP = 0.45, COCK = 3.3; // the cheek of a smiling one pushes the lower lid up, the corner of its mouth goes up so many heights and the inner ends of its brows go up; a shy one looks aside and down, and now and then up; a very curious one raises one brow
const AT_FOOD = [0.35, -0.5]; // where it looks when it eats: right and up
const FACES = ['neck1', 'neck2', 'head'], ON_HANDS = 0.3; // these turn to the child by themselves; so much of what a posture does with its breast is left where its hands carry it, or they would leave the ground
const SAME = { blink: 'stand', stand: 'stand', sit: 'sit', hungry: 'sit', sleep: 'lie' };
const LAID_BACK = { much: 0.7, from: [0.4, 0.8], to: [1, 1.22] }; // radians: half turned to who looks at it, its far wing would stand edge-on before its chin like a blade: there it lies farther back, behind the neck; angles from the side .. from the front, at which it begins and ends
/** cell: of a painted sheet -> how a form stands or rests then */
export const actionOf = (cell) => SAME[cell];

const TO_SIDE = 0.13; // resting, its tail lies to the side that is seen; one that turns round lays it over on its way, as soon as it looks that straight at the child
/** Where it looks when it stands: 0 to the right, -HALF at who looks at it. frame: { view, flip: 1 right .. -1 left, turned }, or heading: on its way round */
export const headingOf = ({ view = 'side', flip = 1, turned = 0, heading }) => heading ?? headingFor(view, flip, turned);

const smooth = (from, to, x) => { const t = Math.max(0, Math.min(1, (x - from) / (to - from))); return t * t * (3 - 2 * t); };
const mix = (a, b, t) => a + (b - a) * t, turned = (a, b, t) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * t; // the short way round
/** Out of two ways to lie of the same bones. */
function blended(one, other, t) {
    const turns = {};
    for (const key of new Set([...Object.keys(one.turns), ...Object.keys(other.turns)])) {
        const a = one.turns[key] ?? [0, 0, 0], b = other.turns[key] ?? [0, 0, 0], order = a[3] ?? b[3];
        turns[key] = [0, 1, 2].map((i) => turned(a[i], b[i], t));
        if (order) turns[key].push(order);
    }
    return { hip: one.hip.map((value, i) => mix(value, other.hip[i], t)), wide: mix(one.wide, other.wide, t), neck: mix(one.neck ?? 1, other.neck ?? 1, t), skull: [0, 1].map((i) => mix(one.skull?.[i] ?? 0, other.skull?.[i] ?? 0, t)), turns };
}

/** In the air over something: stretched out, its wings carry it. down: the way it stands or goes; its place lifts it, so its belly stays as high as it was. share: 0..1 how much of that; flaps: how often its wings have beaten */
export function carriedBy(rest, down, share, flaps, own, roll = 0) {
    const air = poseOf(rest, 'fly', flaps, own);
    air.turns.hip[0] += roll;
    return blended(down, { ...air, hip: [air.hip[0], down.hip[1] + CLEARS, air.hip[2]] }, share);
}

/** near: how much its left side is seen where that foot stands, and not where its body is by now: so it stands as far ahead as it was put down. */
const pivoting = (pivot, heads) => pivot && Object.fromEntries(Object.entries(pivot).map(([side, foot]) => [side, { ...foot, near: Math.cos(heads + foot.turned) }]));

/** In flight, seen from behind: the horns stand up, the tail swings from side to side. */
function fromBehind(turns, stride) {
    turns.head[2] -= NOSE;
    for (let i = 0; i < 6; i++) turns[`tail${i + 1}`][1] += SWINGS * Math.sin(stride * TAU - i * 0.9);
}

/**
 * rest: as in poses.js, nature: how it stands (dragonStances.js), frame: of motion.js, grasp: how it holds what it eats (grasp.js). -> { pose: { hip, wide, turns }, spread: 0..1 how far wings that can fold are open, talk, tongue, shut, smile, brow, frown, gaze: [right, up], heading: radians, hop, squash }
 */
export function movesOf(rest, frame, near = Math.cos(headingOf(frame)), nature = 'calm', grasp = null) {
    const stance = STANCES[nature] ?? STANCES.calm;
    const { cell, morph, mood, breath = 0, wag = 0, swing = 1, joy = 0, wave = 0, waved = 0, bow = 0, draws = 0, puff = 0, walk = 0, stride = 0, run = 0, leap = 0, flaps = 0, fly = 0, lean = 0, gaze, tilt = 0, view = 'side', over = 0, to = 1, carry = 0, lifts = 0 } = frame;
    const heads = headingOf(frame), sideways = view === 'side', hand = frame.flip < 0 ? -1 : 1, side = !sideways ? 1 : frame.spins || (Math.cos(heads) < 0 ? -1 : 1), headY = gaze.head[1], [eyeX, eyeY] = gaze.eye;
    const ahead = Number(frame.ahead ?? 0), glance = Math.max(0, eyeX - 0.7 * HOME) * GLANCES; // from the child to something else, and back
    const look = lookOf({ ...frame, view }, heads) + carry, child = lookOf({ view: 'side', ahead: true, gaze: { head: [HOME] } }, heads);
    const up = SAME[morph ? morph.to : cell] === 'lie' ? 0 : 1; // one that lies does so on the ground, whatever its mood
    const { posture: takes } = frame, taken = takes?.kind, posture = takes ? postureOf(takes.name, taken, takes.side, takes.much) : null, { own: natural } = posture ?? { own: 1 };
    const own = { look: sideways ? mix(look, child, wave) : look, nod: -headY * UP * (1 - 0.5 * ahead) - (mood.nod ?? 0) * 0.7 * up + lifts * (1 - Math.max(0, Math.sin(heads))) * up, breath, wag, swing, near, pivot: pivoting(frame.pivot, heads), tread: pivoting(frame.tread, heads), arms: stance.arms, lean: -0.52 * bow + 0.13 * draws - 0.12 * puff, spread: joy, side: Math.max(-1, Math.min(1, 1 + Math.cos(heads) / TO_SIDE)), behind: !sideways && view !== 'front' };
    if (frame.slide !== undefined) { // on its belly .. in the air, for a slider (slider.js): its belly stays where it is
        const down = poseOf(rest, 'slide', 0, { ...own, spread: 0.35 * frame.wing }), up = poseOf(rest, 'fly', Math.asin(frame.wing) / TAU, own);
        up.turns.hip[0] += ROLL;
        up.hip[1] = down.hip[1];
        return { ...facing(), pose: blended(down, up, 1 - frame.slide), spread: 1 - frame.slide * 0.7 };
    }
    if (fly) {
        const pose = poseOf(rest, 'fly', stride, own);
        if (sideways) pose.turns.hip[0] += ROLL * side; else if (view !== 'front') fromBehind(pose.turns, stride);
        return { ...facing(), pose, spread: 1 };
    }
    const standing = (kind) => (SAME[kind] === 'stand' ? (walk ? blended(stood(), poseOf(rest, 'walk', stride, { ...own, run }), walk) : stood()) : rested(SAME[kind]));
    const down = morph ? blended(standing(morph.from), standing(morph.to), morph.t) : standing(cell), pose = leap ? carriedBy(rest, down, leap * STRETCHED, flaps, own, ROLL * side) : down, { turns } = pose, add = (key, x, y, z) => { const to = turns[key] ??= [0, 0, 0]; to[0] += x; to[1] += y; to[2] += z; };
    const beat = joy * Math.sin(wag);
    add('neck1', 0, 0, (-(mood.neck ?? 0) * 0.7 + 0.12 * joy - 0.42 * bow + 0.2 * draws - 0.16 * puff) * up);
    add('head', tilt * side + 0.02 * lean, 0, (0.62 * bow + 0.04 * lean + 0.1 * draws + 0.14 * puff) * up);
    add('tail1', 0, 0, -(mood.tailUp ?? 0) * 0.8 * up);
    const onFeet = mix(...[morph?.from ?? cell, morph?.to ?? cell].map((kind) => Number(SAME[kind] === 'stand')), morph?.t ?? 1), away = Math.max(0, Math.sin(heads)) * Math.max(OTHER[1], 1 - OTHER[0] * Math.max(0, Math.cos(heads))), towards = Math.max(0, -Math.sin(heads)) * Math.max(0, 1 - TOWARDS * Math.abs(Math.cos(heads))), aside = (away + towards) * onFeet;
    if (aside) SWEEPS.forEach((much, i) => add(`tail${i + 1}`, 0, much * aside, 0));
    frame.trail?.tail.forEach(([aside, lifts], i) => add(`tail${i + 1}`, 0, aside * onFeet, lifts * onFeet));
    if (mood.slack) SAGS.tail.forEach((more, i) => add(`tail${i + 1}`, 0, 0, more * mood.slack * up));
    const angle = Math.atan2(-Math.sin(heads), Math.abs(Math.cos(heads))), back = LAID_BACK.much * smooth(...LAID_BACK.from, angle) * (1 - smooth(...LAID_BACK.to, angle)) * onFeet;
    for (const [key, sign] of [['L', 1], ['R', -1]]) {
        if (back && rest.wings && Math.cos(heads) * sign < 0) add(`wing1${key}`, 0, -back * sign, 0);
        reach(key, sign, joy, OPEN, 0.2 * beat);
        add(`wing1${key}`, sign * ((mood.wings ?? 0) * 0.6 + SAGS.wings * (mood.slack ?? 0)) * up, 0, 0);
    }
    const beats = frame.small && wingsFor(frame.small), opens = beats ? beats.open * (1 - joy) : 0;
    if (rest.wings) { raised(opens, BEATEN, -BEATS * (beats?.beat ?? 0)); raised(joy, RAISED, FLAPS * Math.sin(wag)); } // its wings go up
    const far = side > 0 ? 'R' : 'L'; // it waves with the arm that is seen beside its neck
    reach(far, -side, wave, WAVING, 0.45 * Math.sin(waved));
    add('hip', 0.18 * wave * side, 0, 0.05 * wave); // it leans into it
    add('head', -0.12 * wave * side, 0, 0);
    if (frame.small) { idling(frame.small, add); scratching(frame.small, rest, turns); }
    if (grasp && frame.meal) reachFood(turns, rest.at, grasp, frame.meal);
    return { ...facing(), pose, spread: Math.max(joy, leap, opens) };

    function stood() {
        const rears = Math.max(wave, joy, grasp && frame.meal ? frame.meal.holds : 0); // one that goes on four legs rises to use its hands and for joy
        if (!rest.fours) return upright(rest, taken === 'stand' && posture);
        return blended(taken === 'fours' && posture ? held(poseOf(rest, 'stand', 0, { ...own, posture })) : poseOf(rest, 'stand', 0, own), upright({ ...rest, fours: false }), rears);
    }

    /** It sits or lies; while it sits, its arms may do something of their own. */
    function rested(kind) {
        const pose = poseOf(rest, kind, 0, own);
        if (!posture || taken !== kind) return pose;
        if (posture.arms && !rest.fours) for (const [key, sign] of [['L', 1], ['R', -1]]) reach(key, sign, 1 - natural, posture.arms[key], 0, pose.turns);
        return held(pose);
    }

    /** Its trunk, neck, head and tail as its posture has them; what looks at the child turns there by itself. */
    function held(pose) {
        for (const [bone, turn] of Object.entries(posture.turns)) turn.forEach((value, i) => { (pose.turns[bone] ??= [0, 0, 0])[i] += value * (i === 1 && FACES.includes(bone) ? (1 - ahead) * takes.faces : bone === 'chest' && rest.fours ? ON_HANDS : 1); });
        return pose;
    }

    /** On two legs, as it stands by nature or in this posture, or on its way from the one to the other. */
    function upright(rest, posture = null) {
        const much = posture ? natural : 1, pose = poseOf(rest, 'stand', 0, { ...own, ...(posture && { posture, arms: armsBetween(stance.arms, posture) }), lean: own.lean + stance.lean * DEGREE * much + (posture ? posture.lean : 0) }), { turns } = pose;
        for (const [key, degrees] of [['chest', stance.chest], ['neck1', stance.neck * 0.6], ['neck2', stance.neck * 0.4], ['head', stance.head], ['tail1', stance.tail]]) turns[key][2] += degrees * DEGREE * much;
        for (const [key, sign] of [['L', 1], ['R', -1]]) turns[`wing1${key}`][0] += stance.wings * sign * much;
        return posture ? held(pose) : pose;
    }

    /** So far its wings are open, standing, held like that; lower: radians. */
    function raised(share, held, lower) {
        if (!share) return;
        const leant = rest.fours ? turns.hip[2] + turns.chest[2] : 0; // they go up and down whatever its back does
        for (const [key, sign] of [['wing1L', 1], ['wing1R', -1]]) {
            const goal = joined(['z', -leant], ['y', held[1] * sign], ['x', (held[0] + lower) * sign], ['z', held[2]]);
            turns[key] = [0, 1, 2].map((i) => turned(turns[key][i], goal[i], share)).concat(turns[key][3]);
        }
        pose.wide = mix(pose.wide, WIDER, share);
    }

    /** One arm goes up as in ways; more: so far its paw swings to and fro. */
    function reach(key, sign, share, ways, more, turns = pose.turns) {
        const names = [1, 2, 3].map((i) => `fore${i}${key}`), joints = [...names, `fore4${key}`].map((name) => rest.at[name]);
        if (!share || joints.includes(undefined)) return;
        limbTurns(joints, ways.map(([x, y, z], i) => [x + (i ? more * i * 0.5 : 0), y, z * sign])).forEach((turn, i) => { const now = turns[names[i]] ?? [0, 0, 0]; turns[names[i]] = turn.map((value, k) => turned(now[k], value, share)); });
    }

    function facing() {
        const held = grasp && frame.meal ? frame.meal.holds : 0, cocked = Math.max(0, (mood.brow ?? 0) - 0.7) * COCK, averts = (mood.averts ?? 0) * (frame.averted ?? 1);
        const talk = (frame.mouth ?? 0) * (frame.meal ? BITES : 1 - (CALMLY + FAINTLY * (mood.slack ?? 0)) * (frame.speaks ?? 0)), tongue = tongueMoves({ lick: frame.lick ?? null, pant: joy, talk, yawns: !joy && !frame.meal && !frame.puff && !(frame.speaks > 0.1), tastes: rest.tongue?.tastes });
        return { heading: heads, hair: frame.trail?.hair, breath: breath + 2 * draws, talk: Math.max(talk, tongue.mouth), tongue, shut: cell === 'sleep' && !morph ? 1 : Math.max(frame.lid ?? 0, 0), smile: (mood.smile ?? 0) * (mood.smile > 0 ? SMILES : 0.008) + 0.006 * joy, brow: (mood.brow ?? 0) + 0.4 * held, frown: (mood.frown ?? 0) - 0.8 * held - GLAD * Math.max(0, mood.smile ?? 0) - 0.35 * joy - 0.6 * cocked, cock: cocked, slack: mood.slack ?? 0, wide: Math.min(1, 2 * (mood.pupil ?? 0) + 0.5 * joy + (frame.meal ? 0.5 : 0)), cheek: Math.max(0, mood.smile ?? 0) * CHEEK + 0.2 * joy + 0.15 * held * Math.abs(frame.meal?.chews ?? 0), glad: Math.min(1, 2 * joy), blush: mood.blush ?? 0, gaze: held ? [mix(eyeX * EYES[0] * side, AT_FOOD[0], held), mix(-eyeY * EYES[1], AT_FOOD[1], held)] : over ? [cornerOf(to, heads) * over + eyeX * EYES[0] * (1 - over), -eyeY * EYES[1] * (1 - over) + 0.15 * over] : [sideways ? mix(eyeX * EYES[0], averts * AVERTED[0] + glance, ahead) * side : eyeX * EYES[0] * (view === 'front' ? 1 : -1) * hand + averts * AVERTED[0], -eyeY * EYES[1] + (averts * AVERTED[1] + ((mood.averts ?? 0) - averts) * LOOKS_UP) * (sideways ? ahead : 1)], hop: frame.hop ?? 0, squash: frame.squash ?? 0 };
    }
}
