// How a painted dragon moves: which picture of its sheet is shown and how it is bent, squashed, lifted and turned.
// Pure: no DOM, no clock of its own – step() is told the seconds that went by.
import { BLINKS as KINDS, GLANCES_SPARED } from '../../data/dragonGlances.js';
import { IDLES } from '../../data/dragonIdles.js';
import { MOODS } from '../../data/dragonMoods.js';
import { POKES, TEASED } from '../../data/dragonTouches.js';
import { aliveIn, createAlive, stepAskew, stepCarry, stepHeading, stepOver, stepSmall, turning } from '../form/alive.js';
import { faceOf } from '../form/idle.js';
import { HOME } from '../form/neck.js';
import { createPostured, posturedIn, stepPostured } from '../form/postured.js';
import { bodyOf, gaitOf } from './body.js';
import { talkAt, yawnAt } from './mouth.js';
import { EAT_SECONDS, eatingAt } from './eating.js';
import { createFades, fadedInto, fadeFrom, stepFades } from './fades.js';
import { createFelt, feltInto, stepFelt, strokeAt } from './felt.js';
import { createGoing, goes, stepGoing } from './going.js';
import { LINE, morphAt, towardsPose } from './morph.js';
import { createRest, stepRest, wake } from './rest.js';
import { createGaze, gazeOf, lookedAt, stepGaze } from './rig/gaze.js';
import { AT_REST, swayed } from './signs.js';
import { goesTo, HALF_FRONT, headingFor, STANDS, STANDS_FOR, turnedFor, wayTo } from './turned.js';

const TAU = Math.PI * 2;
const SWAP_SECONDS = 0.28; // from one picture to the next: the dragon ducks, changes and stretches up again
const HURRY = 1.6; // so much faster it gets up when it has something to do
/** Seconds from looking one way to looking the other. */
export const TURN_SECONDS = 0.35;
const TURNS_BY = 1.5; // radians a second it turns to the child
const CHEER_SECONDS = 1.5, HOP_SECONDS = 0.5, HOP = 0.08; // HOP: share of the standing height
const BLINK_SECONDS = 0.16;
const SIGN_SECONDS = 6; // one round of what floats about a dragon of an element
const JOY_WAG = 2; // the tail's waves per second while it cheers
const JOY_IN = 0.3, JOY_OUT = 0.35; // seconds in which arms and wings go up and come down again
const WALK_IN = 0.25, STRIDE = 0.268; // seconds from standing to walking; of its height, one round of plain steps (strideOf in rig/pose.js, about the same for all)
const MOOD_SECONDS = 0.25; // so fast one mood glides into the next
export const WINGBEAT_SECONDS = 0.8; // one beat of the wings
// Short turns, each played once: how long they take
const TURNS = { wave: 1.7, startle: 0.8, peek: 2.2, bow: 2, spin: 2.8, pounce: 2.3, puff: 2.1, hatch: 2.4, sneeze: 1.5, giggle: 1.3, flutter: 1.2 };
const ON_THE_SPOT = new Set(['bow', 'spin', 'pounce', 'peek', 'giggle', 'hatch']); // who sets off ends these first; it may wave, sneeze or flutter on its way
const GAMES = ['bow', 'spin', 'pounce']; // what it does when it is told to play: one of them by chance, not the same twice
const PUFF = { from: 0.36, to: 0.84, mouth: 0.62, joy: 0.45 }; // when in that turn it breathes out what its land gives it, how far its mouth is open then; how much of it comes with its laughter
const SNEEZE = { draws: 0.44, bursts: 0.48, over: 0.8 }; // 0..1 through that turn: until then it draws in its breath, then it comes out, then it is over
const ANSWERED = 0.45; // so much of a turn has to be over before it answers the next poke
const SPIN_STEPS = 8; // twice round, after its own tail: from the front, the other side, from behind, its own side
const PLAYS_AFTER = [9, 15]; // seconds a lively dragon stands about before it plays by itself: at least, and up to so many more
const CONTENT = new Set([undefined, 'calm', 'happy', 'proud', 'curious']); // moods in which it does
const BLINKS = [0.46, 0.58, 0.68]; // 0..1 through 'hatch': into the light for the first time
const TALK_SECONDS = 2, YAWN_SECONDS = 1.9, YAWNS_AFTER = [7, 9]; // the last: as PLAYS_AFTER, for a tired one
const LICK_SECONDS = 1.5, LICKS_AFTER = [6, 14]; // the last: as PLAYS_AFTER, for one that is content
const NOD_SECONDS = 0.95, NOD = 0.75; // two dips of its head, the second one smaller, and how far down: a share of the way it can turn it
const NOD_DUCK = 0.045; // so much lower the whole dragon gets with it, a share of its height
const MOUTH_IN = 0.09; // seconds from shut to wide open
const CHILD = { side: { x: -0.5, y: -0.12 }, front: { x: 0, y: -0.05 } }; // where the child is, seen from its eyes (x to its front): before the picture
const AHEAD_SECONDS = 0.34; // from the side to its face out of the picture
const BEHIND = 0.75; // something so far to the other side makes it turn round
const LOOKS_UP = 1.3, LIFTS = 0.12; // so many seconds, before it glances elsewhere, a shy one looks up at the child; so fast its eyes go up
const AHEAD = { eye: [0, 0], head: [0, 0] };

const PLAIN = bodyOf({ seed: 0 }); // until it is told
const moodOf = (mood) => MOODS[mood] ?? MOODS.calm;
const ASKING = { ...MOODS.shy, averts: 0 }; // who asks for something looks at the child

/** The picture for a pose and a mood: a tired dragon sleeps, a hungry or cross one sits and holds its belly. */
export function cellFor({ pose = 'stand', mood = 'calm' } = {}) {
    if (pose === 'lie' || mood === 'sleepy') return 'sleep';
    if (mood === 'grumpy') return 'hungry';
    return pose === 'sit' ? 'sit' : 'stand';
}

// facing -> which picture shows it (views.js), which way that looks, and how far it is turned to the child then (turned.js; left out: as it likes)
const FACINGS = { right: ['side', 1], left: ['side', -1], front: ['front', 1], back: ['back', 1], backRight: ['halfBack', 1], backLeft: ['halfBack', -1], frontRight: ['side', 1, HALF_FRONT], frontLeft: ['side', -1, HALF_FRONT] };
const facingOf = ({ facing, way }) => (way && wayTo(way)) ?? FACINGS[facing] ?? FACINGS.right;
/** To which side its head is, as `facing` or `way` of its look want it: 1 right, -1 left, 0 in the middle. */
export const sideFaced = (look) => { const [view, side] = facingOf(look); return view === 'front' || view === 'back' ? 0 : side; };
const viewOf = (look) => (look?.view === 'halfFront' ? { view: 'side', turned: HALF_FRONT } : { view: look?.view ?? 'side', turned: 0 });

const still = (cell, mood = MOODS.calm) => ({ cell, mood, gait: MOODS.calm, breath: 0, wag: 0, swing: 0, joy: 0, walk: 0, stride: 0, run: 0, leap: 0, flaps: 0, wave: 0, bow: 0, nod: 0, fly: 0, level: 0, lid: cell === 'blink' ? 1 : mood.lid, gaze: AHEAD, tail: 0, lean: 0, squash: 0, mouth: 0, hop: 0, flip: 1, view: 'side', turned: 0, berry: null, morph: null, sign: AT_REST });

/**
 * One moment (0..1) of a seamless loop. Idle, about 2.4 seconds: one breath, one swing of the tail, one blink.
 * look.action 'fly', about 0.8 seconds: one beat of the wings, the body level (from the side: rig/soar.js). look.action 'walk': one step of each leg, on the spot, in the way of its mood and its body (body.js).
 */
export function loopFrame(at, look, body = PLAIN) {
    return { ...loopOf(at, look, body), ...viewOf(look) };
}

function loopOf(at, look, body) {
    const mood = moodOf(look?.mood);
    if (look?.action === 'fly') return { ...still('stand', mood), fly: 1, wing: Math.sin(TAU * at), bend: -Math.cos(TAU * at), level: look.level ?? 0, sign: swayed(at), stride: at, wag: TAU * at, swing: 1.1, tail: Math.sin(TAU * at), lean: 0.3 * Math.sin(TAU * at) };
    if (look?.action === 'walk') return { ...still('stand', mood), gait: gaitOf(mood, body, look.runs), walk: 1, run: look.run ?? 0, sign: swayed(at), stride: at, wag: TAU * at, swing: 0.6 + 0.8 * mood.tail, tail: 1.4 * Math.sin(TAU * at), lean: 0.3 * Math.sin(TAU * at) };
    const cell = cellFor(look);
    const blinks = cell === 'stand' && at > 0.7 && at < 0.82;
    const lid = cell === 'sit' && at > 0.7 && at < 0.82 ? { lid: 1 } : null; // sitting it has a lid of its own, not another picture
    return { ...still(blinks ? 'blink' : cell, mood), ...lid, sign: at, breath: Math.sin(TAU * at), wag: TAU * at + 1, swing: mood.tail, tail: mood.tail * Math.sin(TAU * at + 1), lean: mood.lean * Math.sin(TAU * at + 2) };
}

/** The dragon at rest, for a picture that does not move. */
export const stillFrame = (look) => ({ ...still(cellFor(look), moodOf(look?.mood)), ...viewOf({ view: look?.view === 'halfFront' ? 'halfFront' : 'side' }) });

/** A frame of a 3D form at rest: awake and seen from the side it looks at the child, as in the pictures of its kind (stand-in.js). */
export const lookingOut = (frame) => (frame.cell === 'sleep' || frame.view !== 'side' ? frame : { ...frame, ahead: true, gaze: { eye: [HOME, 0], head: [HOME, 0] } });

/** look: { mood, pose, facing, look: 'child', { x, y } or null, sights: things it glances at, lively: it plays by itself now and then, posed: false if it shall take no posture }. chance: () => 0..1, decides when it blinks. */
export function createMotion(look, chance) {
    const cell = cellFor(look);
    return { look: { ...look }, mood: { ...moodOf(look.mood) }, fades: createFades(), body: PLAIN, chance, posed: true, cell, next: cell, swap: 1, line: null, side: facingOf(look)[1], view: 'side', turned: 0, stands: null, views: false, heads: false, ahead: 0, breath: chance() * TAU, wag: chance() * TAU, sway: chance() * TAU,
        blinkIn: 1 + chance() * 3, blinkFor: BLINK_SECONDS, cheer: 0, eat: 0, turn: null, turnLeft: 0, nod: 0, talk: 0, talked: 0, yawn: null, awake: null, mouth: 0, speaks: 0, quiet: false, going: createGoing(), walking: false, walk: 0, stride: 0, gaze: createGaze(chance), target: null, averted: 1, voice: null, sign: AT_REST, felt: createFelt(), teased: 0, alive: null, spared: false };
}

/** How it is built (body.js): that changes how it walks. */
export function setBody(motion, body) {
    motion.body = body;
}

/** Its poses can turn into each other (it has points and parts for that), or it ducks and changes. */
export function letMorph(motion, can) {
    if (can !== (motion.line !== null)) motion.line = can ? LINE.indexOf(motion.cell) : null;
}

/** Whether the sheet with its poses is there: until then it stands. */
export function letPose(motion, can) {
    motion.posed = can;
}
const poseNow = (motion) => (motion.posed ? cellFor(motion.look) : 'stand');

/** Its mouth stays shut (for who wants little movement). spared: the device has little to give, it does less by itself */
export function setQuiet(motion, quiet, spared = false) {
    motion.quiet = quiet;
    motion.spared = spared;
}

/** can: now and then it holds still (rest.js); settled: see there */
export function letRest(motion, can, settled) {
    motion.rest = can ? Object.assign(motion.rest ?? createRest(), { settled }) : null;
}
/** It holds still: as long as its lids do not move, its next picture is the same. */
export const atRest = ({ rest }) => Boolean(rest?.still);

/** Its pictures from the front and from behind are there. */
export function letTurn(motion) {
    motion.views = true;
}

/** It is a 3D form, or a still picture of one: its head looks out of the picture. already: it was seen like that before, and goes on from there */
export function letLookAhead(motion, already = false) {
    if (already && !motion.heads && motion.cell !== 'sleep') { motion.ahead = 1; lookedAt(motion.gaze, HOME); }
    motion.heads = true;
}

/** It is a 3D form: its breath can be seen (form/wake.js), and it stands at every angle (turned.js). species: its kind, beside: as of createAlive() */
export function letPuff(motion, species, beside) {
    motion.puffs = true;
    motion.alive ??= createAlive(motion.chance, species, beside);
    motion.alive.beside.add(motion.alive);
    motion.postured ??= createPostured(motion.chance);
}

/** It is not in the picture any more. */
export function leave({ alive }) {
    alive?.beside.delete(alive);
}

// Standing sideways, and as a form sitting, too, it turns its face to the child, but not while it walks, eats or yawns, nor while it looks at something else.
function stepAhead(motion, dt) {
    const wants = motion.heads && motion.look.look === 'child' && !motion.target && motion.view === 'side' && (motion.puffs ? motion.cell !== 'sleep' : motion.cell === 'stand') && !morphAt(motion.line ?? 0) && cellFor(motion.look) === motion.cell
        && !motion.walking && !motion.eat && !(motion.yawn > 0) && !motion.turn && !motion.postured?.now?.aside;
    motion.ahead = towards(motion.ahead, wants ? 1 : 0, dt / AHEAD_SECONDS);
}

// Which way it is on its way round. Without its other views it turns from side to side.
function spinning({ turn, turnLeft, ahead, spun, views, view }) {
    if (turn !== 'spin') return null;
    const step = Math.min(SPIN_STEPS - 1, Math.floor((1 - turnLeft / TURNS.spin) * SPIN_STEPS));
    if (ahead) return [view, spun]; // first its face comes back from the child
    return views ? [['front', 1], ['side', -spun], ['back', 1], ['side', spun]][step % 4] : ['side', step % 4 < 2 ? -spun : spun];
}

// It turns narrow, and where it is narrowest the picture changes. It lies down and eats only when seen from the side.
function stepSide(motion, dt) {
    const [view, ahead] = (motion.puffs ? null : spinning(motion)) ?? facingOf(motion.look), look = motion.turn === 'spin' ? null : motion.look.look, side = view === 'side' && Math.abs(look?.x ?? 0) > BEHIND ? Math.sign(look.x) : ahead, wanted = motion.views && !motion.eat && cellFor(motion.look) === 'stand' && motion.cell === 'stand' && !morphAt(motion.line ?? 0) ? view : 'side';
    if (motion.puffs) { // a body turns there by itself, at every angle (alive.js)
        const asked = facingOf(motion.look)[2];
        if (wanted !== motion.view || (side !== motion.side && asked !== undefined)) motion.turned = asked ?? 0;
        motion.view = wanted;
        motion.side = side;
        return;
    }
    const by = ((motion.turn === 'spin' ? 2.5 : 2) * dt) / TURN_SECONDS;
    if (wanted === motion.view) { motion.side = towards(motion.side, side, by); return; }
    motion.side = towards(motion.side, 0, by);
    if (motion.side === 0) motion.view = wanted;
}

// Seen from the side it turns to the child, its feet step there after it (form/pivot.js). While it eats, plays or walks across it does not.
function stepTurned(motion, dt) {
    if (!motion.puffs) return;
    const { look, turn } = motion, [view, , asked] = facingOf(look), stands = motion.cell === 'stand', still = !motion.walking && !motion.eat && turn !== 'spin' && turn !== 'pounce';
    if (!motion.stands || (motion.stands.left -= motion.quiet || !stands || !still ? 0 : dt) <= 0) motion.stands = { turned: STANDS[Math.floor(motion.chance() * STANDS.length)], left: STANDS_FOR[0] + STANDS_FOR[1] * motion.chance() };
    const thing = look.look && look.look !== 'child' ? look.look : motion.target, free = look.look === 'child' || (!look.look && !look.facing);
    const goal = turn === 'spin' || motion.eat || cellFor(look) === 'sleep' ? 0 : asked ?? (view === 'side' && still ? turnedFor({ greets: turn === 'wave' || motion.cheer > 0, speaks: motion.talk > 0 || motion.voice !== null, thing: thing && { x: thing.x * motion.side }, free, own: motion.postured.now?.turned ?? motion.stands.turned }) : 0);
    motion.turned = towards(motion.turned, goal, dt * TURNS_BY);
}

// What only a 3D form can do: it turns the short way round, its head comes after, looks over its shoulder and goes askew, and now and then it does something small.
function stepAlive(motion, dt) {
    if (!motion.alive) return;
    const { alive, look, view, side, turned, turn, quiet, cell } = motion, up = cell === 'stand' || cell === 'sit', child = look.look === 'child', speaks = motion.talk > 0 || motion.voice !== null, behind = view === 'halfBack' || view === 'back';
    const busy = motion.eat > 0 || motion.cheer > 0 || Boolean(turn) || motion.yawn > 0 || motion.felt.much > 0 || Boolean(morphAt(motion.line ?? 0)), still = up && !busy && !quiet;
    stepHeading(alive, headingFor(view, side, turned), dt, { spin: turn === 'spin' ? spunTo(motion) : null, free: cell === 'stand' && !quiet && !motion.walking && !motion.walk && !(motion.cheer > 0) && turn !== 'pounce', goes: { ...motion.treads, run: motion.going.run, way: goesTo(look.way, view, side) }, hangs: cell === 'stand' && !quiet && !motion.spared, high: hopOf(motion) * HOP, fours: motion.body.fours });
    stepOver(alive, { behind, child, calls: child && (speaks || turn === 'wave'), may: (still || turn === 'wave') && (child || !look.look) && !motion.target, side, spared: motion.spared }, dt);
    stepAskew(alive, { may: still && !motion.walking, mood: look.mood }, dt);
    stepSmall(alive, { may: still && !motion.walking && !turning(alive) && !speaks && !motion.nod && !motion.lick && !motion.target && !alive.over, lively: look.lively, posed: Boolean(motion.postured.now), sits: cell === 'sit', fours: motion.body.fours, mood: look.mood, spared: motion.spared }, dt);
    const spins = turn === 'spin' ? motion.spun : 0, seen = view !== 'side' ? view + side : spins ? 'spins' : Math.sign(Math.cos(alive.heading));
    stepCarry(alive, seen, { view, flip: side, spins, ahead: smooth(motion.ahead), over: smooth(alive.over), to: alive.to }, () => frameOf(motion).gaze, dt);
}

// How it stands or sits while nothing is asked of it (data/dragonPostures.js): not always the same.
function stepPosture(motion, dt) {
    if (!motion.postured) return;
    const { look, cell, alive } = motion, busy = motion.eat > 0 || motion.cheer > 0 || Boolean(motion.turn) || motion.yawn > 0 || motion.felt.much > 0 || Boolean(morphAt(motion.line ?? 0));
    const kind = cell === 'stand' ? (motion.body.fours ? 'fours' : 'stand') : cell === 'sit' ? 'sit' : null; // one that sits because it is hungry holds its belly
    const free = Boolean(kind) && look.posed !== false && cell === cellFor(look) && motion.view === 'side' && !busy && !motion.quiet && !motion.walking && CONTENT.has(look.mood) && !(alive.small && IDLES[alive.small.name].far && !motion.postured.now);
    stepPostured(motion.postured, { kind, free, turns: turning(alive), side: Math.cos(alive.heading ?? 0) < 0 ? -1 : 1, fours: motion.body.fours, lively: Boolean(look.lively), busy: motion.talk > 0 || motion.voice !== null || Boolean(motion.nod) || Boolean(motion.target) || Boolean(look.look && look.look !== 'child'), spared: motion.spared }, dt);
}

// Twice round after its own tail, from where it stood.
function spunTo(motion) {
    const at = 1 - motion.turnLeft / TURNS.spin;
    motion.spunFrom = at > 0 && motion.spunFrom !== undefined ? motion.spunFrom : motion.alive.heading;
    return motion.spunFrom - motion.spun * 2 * TAU * smooth(at);
}

export function setLook(motion, changes) {
    motion.look = { ...motion.look, ...changes };
    if (motion.rest) wake(motion.rest);
}

// Where it looks now: at the thing the scene names, else where a finger is, else at the child if it is to, else around by itself.
function stepLook(motion, dt) {
    const { look, sights } = motion.look, thing = look && look !== 'child' ? look : motion.target;
    stepGaze(motion.gaze, dt, thing && { x: thing.x * motion.side, y: thing.y }, look === 'child' ? CHILD[motion.view] ?? null : null, sights?.map(({ x, y }) => ({ x: x * motion.side, y })), motion.puffs && motion.spared && motion.view !== 'side' ? GLANCES_SPARED : 1);
    motion.averted = towards(motion.averted, motion.gaze.homely && !motion.gaze.aside && motion.gaze.rest < LOOKS_UP ? 0 : 1, dt / LIFTS);
}

/** Its mouth follows a voice: 0 shut .. 1 wide open. null: it moves by itself again. */
export function setVoice(motion, voice) {
    motion.voice = voice;
}

/** A finger it looks at, seen from its eyes: x to the right, y down, -1..1. null: none. What the scene names comes first (look.look). */
export function lookAt(motion, target) {
    motion.target = target;
}

/**
 * 'happy': hops for joy. 'eat': a berry (food: something else, data/foods.js) flies to its mouth, it eats, then it is glad. It walks as its place moves it (going.js).
 * 'play': one of these by chance: 'bow' (and hops), 'spin' (round and round after its tail), 'pounce' (ducks, wriggles and leaps up), 'puff' (draws a deep breath and lets it out: snow, sparks, drops; only a 3D form, others bow).
 * 'wave', 'startle' (a small jump, never afraid), 'peek' (stretches, paws up, looks about): once.
 * 'hatch': just out of its egg it shakes itself, blinks into the light, looks up, and then is glad.
 * 'sneeze', 'giggle', 'flutter' (its wings): what it does when it is poked (data/dragonTouches.js), once.
 * 'nod': two dips of its head, standing or sitting, also while it talks.
 * 'talk': its mouth moves for so many seconds, or until it does something else. A hungry one gets up for it: its mouth moves only standing and sitting.
 */
export function act(motion, name, how) {
    leaving(motion, () => begin(motion, name, how));
}

// What it was in the middle of fades into what comes now.
function leaving(motion, change) {
    const was = frameOf(motion);
    change();
    fadeFrom(motion.fades, was, posed(motion));
}

function begin(motion, name, { seconds = TALK_SECONDS, food = 'berry' } = {}) {
    if (name === 'play' && motion.quiet) return begin(motion, 'bow');
    if (name === 'puff' && !motion.puffs) return begin(motion, 'bow');
    if (name === 'play') {
        const others = (motion.puffs ? [...GAMES, 'puff'] : GAMES).filter((game) => game !== motion.played);
        return begin(motion, (motion.played = others[Math.floor(motion.chance() * others.length)]));
    }
    if (name === 'hatch' && motion.quiet) return begin(motion, 'nod');
    if (name === 'nod') { motion.nod = NOD_SECONDS; return; }
    if (name === 'talk') { motion.talk = seconds; motion.talked = 0; }
    else motion.talk = 0;
    if (TURNS[name]) { motion.turn = name; motion.turnLeft = TURNS[name]; motion.spun = facingOf(motion.look)[1]; motion.spunFrom = undefined; }
    else if (name === 'happy') motion.cheer = CHEER_SECONDS;
    else if (name === 'eat' && !motion.eat) { motion.eat = EAT_SECONDS; motion.food = food; motion.cheer = motion.turnLeft = 0; }
}

// It feels a finger while it is up and nothing else goes on: one that sleeps sleeps on.
const feels = (motion) => cellFor(motion.look) !== 'sleep' && motion.cell !== 'sleep' && !motion.eat && !motion.walking && !(motion.yawn > 0);

/** A finger goes over this part of it (data/dragonTouches.js): it enjoys that for as long as it goes on. */
export function stroke(motion, part) {
    if (feels(motion) && !motion.turn && !motion.cheer) strokeAt(motion.felt, part);
}

/** A finger pokes it there: it answers, and who does that again and again is played with. */
export function poke(motion, part) {
    if (!feels(motion) || motion.cheer > CHEER_SECONDS * (1 - ANSWERED)) return;
    motion.teased += 1;
    if (motion.turn && motion.turnLeft > TURNS[motion.turn] * (1 - ANSWERED)) return;
    if (motion.teased < TEASED.much) { act(motion, POKES[part]); return; }
    motion.teased = 0;
    act(motion, TEASED.does);
}

const smooth = (t) => t * t * (3 - 2 * t);
const towards = (value, goal, by) => (value < goal ? Math.min(goal, value + by) : Math.max(goal, value - by));

// How hard it breathes out now (0..1).
function puffOf({ turn, turnLeft }) {
    const at = 1 - turnLeft / TURNS.puff;
    return turn === 'puff' ? smooth(Math.max(0, Math.min(1, (at - PUFF.from) / 0.08, (PUFF.to - at) / 0.12))) : 0;
}

// How far its mouth is open now (0..1).
function mouthOf(motion) {
    if (motion.yawn > 0) return yawnAt(1 - motion.yawn / YAWN_SECONDS);
    if (motion.eat > 0 && motion.cell === 'stand') return eatingAt(EAT_SECONDS - motion.eat).mouth;
    if (motion.voice !== null) return motion.cell === 'stand' || motion.cell === 'sit' ? motion.voice : 0;
    if (motion.talk > 0) return motion.cell === 'hungry' ? 0 : talkAt(motion.talked);
    if (motion.cell !== 'stand') return 0;
    if (motion.cheer > 0.3) return 0.5;
    if (motion.turn === 'puff') return puffOf(motion) > 0.1 ? PUFF.mouth : 0;
    if (motion.turn === 'giggle') return motion.turnLeft > 0.2 ? 0.45 : 0;
    if (motion.turn === 'sneeze') { const at = 1 - motion.turnLeft / TURNS.sneeze; return at < 0.2 ? 0 : at < SNEEZE.draws ? 0.4 : at < 0.62 ? 0.85 : 0; }
    return motion.turn === 'startle' && motion.turnLeft > 0.15 ? 0.4 : 0;
}

// Before a sleepy dragon lies down it yawns, once; a tired one stays up and yawns now and then, while nothing else goes on.
function stepYawn(motion, wanted, dt) {
    if (motion.look.mood === 'tired' && ['stand', 'sit'].includes(wanted)) {
        const free = !motion.quiet && wanted === motion.cell && !motion.eat && !motion.cheer && !motion.turn && !motion.walking && !motion.talk && motion.voice === null;
        motion.awake = free ? (motion.awake ?? YAWNS_AFTER[0] + YAWNS_AFTER[1] * motion.chance()) - dt : null;
        if (free && motion.awake <= 0) { motion.yawn = YAWN_SECONDS; motion.awake = null; }
        else motion.yawn = free ? Math.max(0, (motion.yawn ?? 0) - dt) : null;
        return;
    }
    motion.awake = null;
    if (wanted !== 'sleep') motion.yawn = null;
    else if (motion.yawn === null) motion.yawn = motion.look.mood === 'sleepy' && !motion.quiet && motion.line !== null && ['stand', 'sit'].includes(motion.cell) ? YAWN_SECONDS : 0;
    else motion.yawn = Math.max(0, motion.yawn - dt);
}

// look.lively: it plays by itself now and then, while nothing else goes on.
function stepIdle(motion, dt) {
    const { look } = motion, idle = look.lively && !motion.quiet && CONTENT.has(look.mood) && cellFor(look) === 'stand' && motion.cell === 'stand' && !motion.turn && !motion.walking && !motion.eat && !motion.cheer && !motion.talk && motion.voice === null && !motion.target && (!look.look || look.look === 'child');
    motion.idle = idle ? (motion.idle ?? PLAYS_AFTER[0] + PLAYS_AFTER[1] * motion.chance()) - dt : null;
    if (idle && motion.idle <= 0 && !motion.alive?.small) act(motion, 'play'); // first it ends what it is at
}

/** Now and then, and after a meal, its tongue goes over its lips: only a 3D form has one that can. */
function stepLick(motion, dt) {
    const free = motion.puffs && !motion.quiet && !motion.felt.much && CONTENT.has(motion.look.mood) && ['stand', 'sit'].includes(motion.cell) && !motion.eat && !motion.cheer && !motion.turn && !motion.walking && !motion.talk && motion.voice === null && !(motion.yawn > 0);
    if (!free) { motion.lick = 0; return; }
    if (motion.lick > 0) { motion.lick = Math.max(0, motion.lick - dt); return; }
    motion.licksIn = (motion.licksIn ?? LICKS_AFTER[0] + LICKS_AFTER[1] * motion.chance()) - dt;
    if (motion.licksIn <= 0) { motion.lick = LICK_SECONDS; motion.licksIn = null; }
}

const isFree = (motion) => motion.cell !== 'sleep' && !motion.walking && !motion.cheer && !motion.eat && !motion.turn && !motion.nod && !motion.talk && motion.voice === null && !motion.felt.much && !motion.target;

function stepBlink(motion, dt) {
    motion.blinkIn = motion.blinkIn > 0 ? Math.max(motion.blinkIn - dt, -0.5 * motion.blinkFor) : motion.blinkIn - dt; // with few pictures, too, one of them has its eyes shut
    if (motion.blinkIn >= -motion.blinkFor) return;
    const again = motion.blinkFor === BLINK_SECONDS && motion.chance() < KINDS.twice, soft = !again && motion.puffs && motion.gaze.homely && CONTENT.has(motion.look.mood) && motion.chance() < KINDS.soft;
    motion.blinkIn = again ? 0.1 : 1.6 + motion.chance() * 3.4;
    motion.blinkFor = BLINK_SECONDS * (again ? 1.01 : soft ? KINDS.longer : 1); // after the second one there is no third
}

/** stride: how far one round of its steps takes it, heights of a grown one */
export function step(motion, dt, stride = STRIDE) {
    const rounds = stepGoing(motion.going, dt, stride), stood = !motion.walking;
    motion.walking = goes(motion.going);
    if (motion.rest) stepRest(motion.rest, { free: isFree(motion), settled: motion.rest.settled }, motion.chance, dt);
    if (atRest(motion)) { stepBlink(motion, dt); return; }
    stepFades(motion.fades, dt);
    if (stood && motion.walking && ON_THE_SPOT.has(motion.turn)) leaving(motion, () => { motion.turn = null; motion.turnLeft = 0; });
    const asks = (motion.talk > 0 || motion.voice !== null) && !motion.quiet && poseNow(motion) === 'hungry'; // for something to eat, and not crossly
    const { mood } = motion, goal = asks ? ASKING : moodOf(motion.look.mood), glide = 1 - Math.exp(-dt / MOOD_SECONDS);
    for (const key of Object.keys(goal)) mood[key] += (goal[key] - mood[key]) * glide;
    const pace = motion.rest?.pace ?? 1;
    motion.breath += TAU * mood.breath * pace * dt;
    motion.wag += TAU * (motion.cheer > 0 ? JOY_WAG : mood.wag) * pace * dt;
    motion.sway += TAU * 0.13 * pace * dt;
    if (!motion.quiet) motion.sign = (motion.sign + dt / SIGN_SECONDS) % 1;
    stepSide(motion, dt);
    stepTurned(motion, dt);
    if (motion.cell === 'stand') { // what it does begins once it is up
        if (motion.eat > 0) {
            motion.eat = Math.max(0, motion.eat - dt);
            if (motion.eat === 0) { motion.cheer = CHEER_SECONDS; motion.licksIn = 0.1; } // that was good
        } else motion.cheer = Math.max(0, motion.cheer - dt);
        if (motion.turn !== 'spin' || !motion.ahead) motion.turnLeft = Math.max(0, motion.turnLeft - dt);
    }
    if (!motion.turnLeft) { if (motion.turn === 'hatch') motion.cheer = CHEER_SECONDS; motion.turn = null; }
    stepIdle(motion, dt);
    stepLick(motion, dt);
    const walks = motion.walking && motion.cell === 'stand' && !motion.eat && !morphAt(motion.line ?? 0);
    motion.treads = { walks, rounds: walks ? rounds : 0 };
    motion.walk = towards(motion.walk, walks ? 1 : 0, dt / WALK_IN);
    motion.stride = motion.walk ? motion.stride + (motion.walking ? rounds : dt / gaitOf(mood, motion.body).seconds) : 0;
    motion.nod = Math.max(0, motion.nod - dt);
    motion.teased = Math.max(0, motion.teased - TEASED.fades * dt);
    if (stepFelt(motion.felt, dt) && feels(motion)) act(motion, 'happy');
    stepAhead(motion, dt);
    stepLook(motion, dt);
    stepPosture(motion, dt);
    stepAlive(motion, dt);
    if (motion.gaze.leapt && motion.blinkIn > 0.3 && motion.chance() < 0.5) motion.blinkIn = 0; // a wide look often comes with a blink
    stepBlink(motion, dt);

    const busy = motion.eat > 0 || motion.cheer > 0 || motion.turn || motion.walking || asks, pose = busy || motion.view !== 'side' ? 'stand' : poseNow(motion);
    stepYawn(motion, pose, dt);
    const wanted = motion.yawn > 0 ? motion.cell : pose;
    if (!asks || motion.cell === 'stand') {
        motion.talk = Math.max(0, motion.talk - dt);
        motion.talked += dt;
    }
    motion.mouth = motion.quiet ? 0 : towards(motion.mouth, mouthOf(motion), dt / MOUTH_IN);
    motion.speaks = towards(motion.speaks, motion.voice !== null || motion.talk > 0 ? 1 : 0, dt / MOUTH_IN);
    if (motion.line !== null) {
        motion.line = towardsPose(motion.line, wanted, dt, busy ? HURRY : 1);
        motion.cell = motion.next = LINE[Math.round(motion.line)];
        return;
    }
    if (wanted !== motion.next && motion.swap >= 0.5) { // on the way down it may still change its mind, on the way up it starts anew
        motion.next = wanted;
        motion.swap = 0;
    } else if (wanted !== motion.next) motion.next = wanted;
    motion.swap = Math.min(1, motion.swap + dt / SWAP_SECONDS);
    if (motion.swap >= 0.5) motion.cell = motion.next;
}

// at: 0..1 through the nod. The eyes stay on what they look at while the head goes down.
function nodInto(frame, at) {
    const down = NOD * (at < 0.55 ? Math.sin((Math.PI * at) / 0.55) ** 2 : 0.55 * Math.sin((Math.PI * (at - 0.55)) / 0.45) ** 2), { eye, head } = frame.gaze;
    frame.gaze = { eye: [eye[0], Math.max(-1, eye[1] - 0.35 * down)], head: [head[0], Math.min(1, head[1] + down)] };
    frame.nod = down;
    frame.squash += NOD_DUCK * down;
}

// at: 0..1 through the turn; every turn begins and ends in the standing dragon.
function playTurn(frame, turn, at) {
    const share = smooth(Math.min(1, at / 0.18, (1 - at) / 0.18)), own = frame.gaze;
    /** Its tail goes so wide then, and it sways by so much instead of as it did. */
    const wags = (much) => { frame.swing += (much - frame.swing) * share; }, sways = (much) => { frame.lean = frame.lean * (1 - share) + much; };
    /** It looks there instead of where it did: so much of it, and back again. */
    const looks = (eye, head, much = share) => { frame.gaze = { eye: eye.map((value, k) => value + own.eye[k] * (1 - much)), head: head.map((value, k) => value + own.head[k] * (1 - much)) }; };
    if (turn === 'wave') { frame.wave = share; frame.waved = TAU * 3 * at; }
    else if (turn === 'peek') {
        frame.joy = Math.max(frame.joy, 0.55 * share);
        frame.squash -= 0.05 * share;
        looks([share * Math.sin(TAU * at), -0.2 * share], [0.8 * share * Math.sin(TAU * at - 0.4), -0.3 * share]);
    } else if (turn === 'startle') {
        frame.hop = 0.07 * Math.sin(Math.PI * Math.min(1, at / 0.45));
        frame.joy = Math.max(frame.joy, 0.5 * share);
        frame.squash -= 0.04 * share;
        frame.lid *= 1 - share;
    } else if (turn === 'hatch') {
        const shakes = smooth(Math.max(0, Math.min(1, at / 0.08, (0.42 - at) / 0.12))), light = smooth(Math.max(0, Math.min(1, (at - 0.3) / 0.12, (1 - at) / 0.12)));
        sways(1.7 * shakes * Math.sin(TAU * 13 * at)); // from its head to its tail
        frame.swing += 1.4 * shakes;
        looks([0, -0.45 * light], [0.55 * shakes * Math.sin(TAU * 13 * at - 0.6), 0.25 * shakes - 0.3 * light], Math.max(shakes, light));
        frame.lid = Math.max(frame.lid * (1 - share), shakes, ...BLINKS.map((blink) => 1 - Math.abs(at - blink) / 0.05));
        if (frame.lid > 0.6) frame.cell = 'blink';
        frame.squash += 0.05 * shakes - 0.03 * light;
    } else if (turn === 'spin') {
        frame.walk = share;
        frame.stride = 5 * at;
        wags(1.6);
        looks([-0.7 * share, 0.3 * share], [-0.6 * share, 0.2 * share]); // to its tail
    } else if (turn === 'sneeze') {
        const draws = smooth(Math.max(0, Math.min(1, at / SNEEZE.draws, (SNEEZE.bursts - at) / 0.04))), bursts = smooth(Math.max(0, Math.min(1, (at - SNEEZE.draws) / 0.05, (SNEEZE.over - at) / 0.24)));
        frame.draws = draws;
        frame.puff = 0.8 * bursts;
        frame.lid = Math.max(frame.lid, 0.5 * draws, bursts); // no further down for longer than a moment: that looks sly
        if (frame.lid > 0.6) frame.cell = 'blink';
        frame.squash += 0.08 * bursts - 0.045 * draws;
        frame.gaze = { eye: frame.gaze.eye, head: [frame.gaze.head[0] * (1 - share), frame.gaze.head[1] * (1 - share) + 0.75 * bursts - 0.5 * draws] };
    } else if (turn === 'giggle') {
        frame.lid = Math.max(frame.lid, share);
        if (frame.lid > 0.6) frame.cell = 'blink';
        frame.joy = Math.max(frame.joy, 0.4 * share);
        sways(1.2 * share * Math.sin(TAU * 6 * at));
        frame.squash += 0.025 * share * Math.sin(TAU * 6 * at + 1);
        wags(1.8);
    } else if (turn === 'flutter') {
        frame.joy = Math.max(frame.joy, share * (0.6 + 0.4 * Math.sin(TAU * 4 * at)));
        frame.hop = 0.035 * share * Math.abs(Math.sin(TAU * 2 * at));
        wags(1.6);
    } else if (turn === 'puff') {
        const drawn = smooth(Math.max(0, Math.min(1, at / 0.24, (PUFF.from + 0.04 - at) / 0.1)));
        frame.draws = drawn; // its chest fills, its head goes back
        frame.squash -= 0.045 * drawn;
        frame.lid = Math.max(frame.lid, 0.5 * drawn);
    } else if (turn === 'pounce') {
        const low = smooth(Math.min(1, at / 0.14, Math.max(0, (0.6 - at) / 0.05))), leap = Math.max(0, Math.min(1, (at - 0.58) / 0.24)), landed = Math.max(0, (at - 0.82) / 0.18);
        frame.bow = 0.9 * low;
        frame.squash += 0.13 * low - 0.05 * Math.sin(Math.PI * leap) + (landed ? 0.1 * (1 - landed) * Math.sin(Math.PI * Math.min(1, landed * 2)) : 0);
        sways(1.6 * low * Math.sin(TAU * 9 * at)); // its rump wriggles
        wags(2.2);
        frame.hop = 0.15 * Math.sin(Math.PI * leap);
        frame.joy = Math.max(frame.joy, 0.7 * Math.sin(Math.PI * leap));
        looks([0.6 * share, 0.35 * share], [0.4 * share, 0.3 * low - 0.2 * Math.sin(Math.PI * leap)]);
    } else {
        frame.bow = smooth(Math.min(1, at / 0.15, Math.max(0, (0.5 - at) / 0.12)));
        wags(2);
        if (at > 0.5) frame.hop = 0.06 * Math.abs(Math.sin(TAU * 2 * (at - 0.5)));
    }
}

/**
 * What to draw now: { cell, mood (numbers of dragonMoods.js), gait (body.js), breath, tail and lean (about -1..1), wag and swing (phase and width of the tail's wave),
 * joy (0..1: arms and wings up), walk, stride, run (0..1 how much it walks, rounds of its steps, 0..1 how much of that is a run, gait.js), leap and flaps (0..1 how much it is stretched out in the air, rounds of its wingbeat there), wave and waved (one arm up, phase), bow and nod (0..1), draws and puff (0..1: a deep breath, and how hard it lets it out), lid (1: eyes shut), mouth (0..1 open), speaks (0..1 it opens for words, not for a yawn or a bite), lick (0..1 through that, undefined: it does not lick its lips), gaze (rig/gaze.js), averted (0..1: 0 while a shy one looks up), squash (0..1 lower, below 0 stretched),
 * turned (radians, seen from the side: how far to the child, turned.js),
 * morph (null or on the way between two poses: { from, to, t }, morph.js), hop (share of its height above the ground), flip (1 looks right, -1 left, between: turning), view ('side' or one of views.js),
 * ahead (of a 3D form: 0..1, how far its face looks out of the picture) and tilt (radians its head is askew then),
 * of a 3D form (form/alive.js): heading (radians, where it stands), carry (so much its head still turns to its left from before), over and to (0..1 how far it looks round over its shoulder, and which one), small (what it does by itself: { name, at, much, to }), posture (how it stands or sits just now, form/postured.js),
 * sign (0..1 round: signs.js, what floats about a dragon of an element), meal (while it eats: what eatingAt() of eating.js says, and food: 'berry' or an id of data/foods.js) }
 */
export const frameOf = (motion) => fadedInto(posed(motion), motion.fades);

// While it hops for joy: 0 on the ground .. 1 as high as it goes; and how high that is, every time a little less.
const airOf = ({ cheer }) => Math.abs(Math.sin((Math.PI * (CHEER_SECONDS - cheer)) / HOP_SECONDS));
const hopOf = (motion) => (motion.cheer > 0 && motion.cell === 'stand' ? airOf(motion) * Math.min(1, motion.cheer / HOP_SECONDS + 0.35) : 0);

function posed(motion) {
    const { mood } = motion;
    const frame = { ...still(motion.cell, mood), gait: gaitOf(mood, motion.body), breath: Math.sin(motion.breath), wag: motion.wag, swing: mood.tail, tail: mood.tail * Math.sin(motion.wag), lean: mood.lean * Math.sin(motion.sway), flip: motion.side, view: motion.view, turned: motion.turned, gaze: gazeOf(motion.gaze), averted: motion.averted, morph: morphAt(motion.line ?? 0), sign: motion.sign };
    if (['stand', 'sit'].includes(frame.cell) && motion.blinkIn < 0) {
        if (frame.cell === 'stand') frame.cell = 'blink';
        frame.lid = Math.max(mood.lid, Math.sin(Math.PI * Math.min(1, -motion.blinkIn / motion.blinkFor)));
    }
    if (motion.alive?.heading != null) Object.assign(frame, aliveIn(motion.alive), { spins: motion.turn === 'spin' ? motion.spun : 0, posture: posturedIn(motion.postured) });
    if (motion.swap < 1) frame.squash = 0.2 * Math.sin(Math.PI * motion.swap);
    if (motion.cheer > 0 && motion.cell === 'stand') {
        const air = airOf(motion);
        frame.hop = HOP * hopOf(motion);
        frame.squash += 0.1 * (1 - air) ** 3 * Math.min(1, (CHEER_SECONDS - motion.cheer) / 0.04, motion.cheer / 0.1) - 0.03 * air;
    }
    if (motion.cheer > 0) {
        frame.joy = smooth(Math.min(1, (CHEER_SECONDS - motion.cheer) / JOY_IN, motion.cheer / JOY_OUT));
        frame.lid = Math.max(frame.lid, smooth(Math.max(0, Math.min(1, (frame.joy - 0.35) / 0.3)))); // quickly: half shut they look tired
        if (frame.cell === 'stand' && frame.joy > 0.5) frame.cell = 'blink'; // the same picture with closed eyes
        frame.puff = PUFF.joy * frame.joy;
    }
    frame.mouth = motion.mouth;
    frame.speaks = motion.speaks;
    if (motion.lick > 0) frame.lick = 1 - motion.lick / LICK_SECONDS;
    if (motion.yawn > 0) {
        const deep = yawnAt(1 - motion.yawn / YAWN_SECONDS);
        frame.lid = Math.max(frame.lid, deep);
        frame.squash -= 0.03 * deep;
    }
    frame.walk = smooth(motion.walk);
    frame.stride = motion.stride;
    frame.run = motion.going.run;
    frame.leap = motion.going.air;
    frame.flaps = motion.going.aloft / WINGBEAT_SECONDS;
    if (motion.turn === 'puff') frame.puff = puffOf(motion);
    if (motion.turn && motion.cell === 'stand') playTurn(frame, motion.turn, 1 - motion.turnLeft / TURNS[motion.turn]);
    if (motion.alive) frame.ahead = smooth(motion.ahead); // a body turns its head there by itself
    if (frame.small) { const { lids, mouth } = faceOf(frame.small); frame.lid = Math.max(frame.lid, lids); frame.mouth = Math.max(frame.mouth, mouth); }
    if (motion.nod > 0) nodInto(frame, 1 - motion.nod / NOD_SECONDS);
    feltInto(frame, motion.felt, motion.quiet);
    if (motion.eat > 0) {
        frame.meal = { ...eatingAt(EAT_SECONDS - motion.eat), food: motion.food };
        frame.squash += 0.02 * Math.abs(frame.meal.chews);
    }
    return frame;
}
