// How a painted dragon moves: which picture of its sheet is shown and how it is bent, squashed, lifted and turned.
// Pure: no DOM, no clock of its own – step() is told the seconds that went by.
import { LINE, morphAt, towardsPose } from './morph.js';
import { createGaze, gazeOf, stepGaze } from './rig/gaze.js';

const TAU = Math.PI * 2;
const SWAP_SECONDS = 0.28; // from one picture to the next: the dragon ducks, changes and stretches up again
const HURRY = 1.6; // so much faster it gets up when it has something to do
const TURN_SECONDS = 0.35;
const CHEER_SECONDS = 1.5, HOP_SECONDS = 0.5, HOP = 0.08; // HOP: share of the standing height
const EAT_SECONDS = 2.4, FLY_SECONDS = 0.5, BITES = 4;
const BLINK_SECONDS = 0.16;
const JOY_WAG = 2; // the tail's waves per second while it cheers
const JOY_IN = 0.3, JOY_OUT = 0.35; // seconds in which arms and wings go up and come down again
const WALK_IN = 0.25; // seconds from standing to walking
export const WALK_SECONDS = 0.9, WINGBEAT_SECONDS = 0.8; // one step of each leg; one beat of the wings
// Short turns, each played once: how long they take
const TURNS = { wave: 1.7, play: 2, startle: 0.8, peek: 2.2 };
const AHEAD = { eye: [0, 0], head: [0, 0] };

const MOODS = { // breaths and tail swings per second, how far the tail swings, how far the head leans
    calm: { breath: 0.38, wag: 0.3, tail: 1, lean: 0.4 },
    happy: { breath: 0.5, wag: 0.75, tail: 1.6, lean: 0.7 },
    curious: { breath: 0.45, wag: 0.42, tail: 1.2, lean: 1.5 },
    sleepy: { breath: 0.24, wag: 0.1, tail: 0.3, lean: 0 },
    grumpy: { breath: 0.32, wag: 0.2, tail: 0.5, lean: 0.3 },
};
const moodOf = (mood) => MOODS[mood] ?? MOODS.calm;

/** The picture for a pose and a mood: a tired dragon sleeps, a hungry or cross one sits and holds its belly. */
export function cellFor({ pose = 'stand', mood = 'calm' } = {}) {
    if (pose === 'lie' || mood === 'sleepy') return 'sleep';
    if (mood === 'grumpy') return 'hungry';
    return pose === 'sit' ? 'sit' : 'stand';
}

const still = (cell) => ({ cell, breath: 0, wag: 0, swing: 0, joy: 0, walk: 0, stride: 0, wave: 0, bow: 0, fly: 0, lid: cell === 'blink' ? 1 : 0, gaze: AHEAD, tail: 0, lean: 0, squash: 0, hop: 0, flip: 1, berry: null, morph: null });

/**
 * One moment (0..1) of a seamless loop. Idle, about 2.4 seconds: one breath, one swing of the tail, one blink.
 * look.action 'fly', about 0.8 seconds: one beat of the wings, the body level. look.action 'walk', about 0.9 seconds: one step of each leg, on the spot.
 */
export function loopFrame(at, look) {
    if (look?.action === 'fly') return { ...still('stand'), fly: 1, stride: at, wag: TAU * at, swing: 1.1, tail: Math.sin(TAU * at), lean: 0.3 * Math.sin(TAU * at) };
    if (look?.action === 'walk') return { ...still('stand'), walk: 1, stride: at, wag: TAU * at, swing: 1.4, tail: 1.4 * Math.sin(TAU * at), lean: 0.3 * Math.sin(TAU * at) };
    const cell = cellFor(look), mood = moodOf(look?.mood);
    const blinks = cell === 'stand' && at > 0.7 && at < 0.82;
    return { ...still(blinks ? 'blink' : cell), breath: Math.sin(TAU * at), wag: TAU * at + 1, swing: mood.tail, tail: mood.tail * Math.sin(TAU * at + 1), lean: mood.lean * Math.sin(TAU * at + 2) };
}

/** The dragon at rest, for a picture that does not move. */
export const stillFrame = (look) => still(cellFor(look));

/** look: { mood, pose, facing }. chance: () => 0..1, decides when it blinks. */
export function createMotion(look, chance) {
    const cell = cellFor(look);
    return { look: { ...look }, chance, cell, next: cell, swap: 1, line: null, side: look.facing === 'left' ? -1 : 1, breath: chance() * TAU, wag: chance() * TAU, sway: chance() * TAU,
        blinkIn: 1 + chance() * 3, cheer: 0, eat: 0, turn: null, turnLeft: 0, walking: false, walk: 0, stride: 0, gaze: createGaze(chance), target: null };
}

/** Its poses can turn into each other (it has points and parts for that), or it ducks and changes. */
export function letMorph(motion, can) {
    if (can !== (motion.line !== null)) motion.line = can ? LINE.indexOf(motion.cell) : null;
}

export function setLook(motion, changes) {
    motion.look = { ...motion.look, ...changes };
}

/** What it looks at, seen from its eyes: x to the right, y down, -1..1. null: it looks around by itself. */
export function lookAt(motion, target) {
    motion.target = target;
}

/**
 * 'happy': hops for joy. 'eat': a berry flies to its mouth, it eats, then it is glad. 'walk': walks on the spot until 'stand'.
 * 'wave', 'play' (bows and hops), 'startle' (a small jump, never afraid), 'peek' (stretches, paws up, looks about): once.
 */
export function act(motion, name) {
    if (name === 'walk' || name === 'stand') motion.walking = name === 'walk';
    else if (TURNS[name]) { motion.turn = name; motion.turnLeft = TURNS[name]; }
    else if (name === 'happy') motion.cheer = CHEER_SECONDS;
    else if (name === 'eat' && !motion.eat) { motion.eat = EAT_SECONDS; motion.cheer = 0; }
}

const smooth = (t) => t * t * (3 - 2 * t);
const towards = (value, goal, by) => (value < goal ? Math.min(goal, value + by) : Math.max(goal, value - by));

export function step(motion, dt) {
    const mood = moodOf(motion.look.mood);
    motion.breath += TAU * mood.breath * dt;
    motion.wag += TAU * (motion.cheer > 0 ? JOY_WAG : mood.wag) * dt;
    motion.sway += TAU * 0.13 * dt;
    motion.side = towards(motion.side, motion.look.facing === 'left' ? -1 : 1, (2 * dt) / TURN_SECONDS);
    if (motion.cell === 'stand') { // what it does begins once it is up
        if (motion.eat > 0) {
            motion.eat = Math.max(0, motion.eat - dt);
            if (motion.eat === 0) motion.cheer = CHEER_SECONDS;
        } else motion.cheer = Math.max(0, motion.cheer - dt);
        motion.turnLeft = Math.max(0, motion.turnLeft - dt);
    }
    if (!motion.turnLeft) motion.turn = null;
    motion.walk = towards(motion.walk, motion.walking && motion.cell === 'stand' && !motion.eat && !morphAt(motion.line ?? 0) ? 1 : 0, dt / WALK_IN);
    motion.stride = motion.walk ? motion.stride + dt / WALK_SECONDS : 0;
    stepGaze(motion.gaze, dt, motion.target && { x: motion.target.x * motion.side, y: motion.target.y });
    motion.blinkIn -= dt;
    if (motion.gaze.leapt && motion.blinkIn > 0.3 && motion.chance() < 0.5) motion.blinkIn = 0; // a wide look often comes with a blink
    if (motion.blinkIn < -BLINK_SECONDS) motion.blinkIn = 1.6 + motion.chance() * 3.4;

    const busy = motion.eat > 0 || motion.cheer > 0 || motion.turn || motion.walking, wanted = busy ? 'stand' : cellFor(motion.look);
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

// at: 0..1 through the turn; every turn begins and ends in the standing dragon.
function playTurn(frame, turn, at) {
    const share = smooth(Math.min(1, at / 0.18, (1 - at) / 0.18));
    if (turn === 'wave') { frame.wave = share; frame.waved = TAU * 3 * at; }
    else if (turn === 'peek') {
        frame.joy = Math.max(frame.joy, 0.55 * share);
        frame.squash -= 0.05 * share;
        frame.gaze = { eye: [share * Math.sin(TAU * at), -0.2 * share], head: [0.8 * share * Math.sin(TAU * at - 0.4), -0.3 * share] };
    } else if (turn === 'startle') {
        frame.hop = 0.07 * Math.sin(Math.PI * Math.min(1, at / 0.45));
        frame.joy = Math.max(frame.joy, 0.5 * share);
        frame.squash -= 0.04 * share;
        frame.lid = 0;
    } else {
        frame.bow = smooth(Math.min(1, at / 0.15, Math.max(0, (0.5 - at) / 0.12)));
        frame.swing = 2;
        if (at > 0.5) frame.hop = 0.06 * Math.abs(Math.sin(TAU * 2 * (at - 0.5)));
    }
}

/**
 * What to draw now: { cell, breath, tail and lean (about -1..1), wag and swing (phase and width of the tail's wave),
 * joy (0..1: arms and wings up), walk and stride (0..1 how much it walks, rounds of its steps), wave and waved (one arm up, phase), bow (0..1), lid (1: eyes shut), gaze (rig/gaze.js), squash (0..1 lower, below 0 stretched),
 * morph (null or on the way between two poses: { from, to, t }, morph.js), hop (share of its height above the ground), flip (1 looks right, -1 left, between: turning),
 * berry: null or { way: 0..1 from the ground in front of it to its mouth, size: 1..0 } }
 */
export function frameOf(motion) {
    const mood = moodOf(motion.look.mood);
    const frame = { ...still(motion.cell), breath: Math.sin(motion.breath), wag: motion.wag, swing: mood.tail, tail: mood.tail * Math.sin(motion.wag), lean: mood.lean * Math.sin(motion.sway), flip: motion.side, gaze: gazeOf(motion.gaze), morph: morphAt(motion.line ?? 0) };
    if (frame.cell === 'stand' && motion.blinkIn < 0) {
        frame.cell = 'blink';
        frame.lid = Math.sin(Math.PI * Math.min(1, -motion.blinkIn / BLINK_SECONDS));
    }
    if (motion.swap < 1) frame.squash = 0.2 * Math.sin(Math.PI * motion.swap);
    if (motion.cheer > 0 && motion.cell === 'stand') {
        const air = Math.abs(Math.sin((Math.PI * (CHEER_SECONDS - motion.cheer)) / HOP_SECONDS));
        frame.hop = HOP * air * Math.min(1, motion.cheer / HOP_SECONDS + 0.35);
        frame.squash += 0.1 * (1 - air) ** 3 - 0.03 * air;
    }
    if (motion.cheer > 0) {
        frame.joy = smooth(Math.min(1, (CHEER_SECONDS - motion.cheer) / JOY_IN, motion.cheer / JOY_OUT));
        frame.lid = Math.max(frame.lid, frame.joy);
        if (frame.cell === 'stand' && frame.joy > 0.5) frame.cell = 'blink'; // the same picture with closed eyes
    }
    frame.walk = smooth(motion.walk);
    frame.stride = motion.stride;
    if (motion.turn && motion.cell === 'stand') playTurn(frame, motion.turn, 1 - motion.turnLeft / TURNS[motion.turn]);
    if (motion.eat > 0) {
        const gone = EAT_SECONDS - motion.eat, chewing = (gone - FLY_SECONDS) / (EAT_SECONDS - FLY_SECONDS);
        if (chewing < 0) frame.berry = { way: gone / FLY_SECONDS, size: 1 };
        else {
            const bite = Math.floor(chewing * BITES);
            if (bite < BITES - 1) frame.berry = { way: 1, size: 1 - bite / (BITES - 1) };
            frame.squash += 0.035 * Math.abs(Math.sin(Math.PI * chewing * BITES));
        }
    }
    return frame;
}
