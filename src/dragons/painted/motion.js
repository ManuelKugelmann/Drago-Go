// How a painted dragon moves: which picture of its sheet is shown and how it is bent, squashed, lifted and turned.
// Pure: no DOM, no clock of its own – step() is told the seconds that went by.
const TAU = Math.PI * 2;
const SWAP_SECONDS = 0.28; // from one picture to the next: the dragon ducks, changes and stretches up again
const TURN_SECONDS = 0.35;
const CHEER_SECONDS = 1.5, HOP_SECONDS = 0.5, HOP = 0.08; // HOP: share of the standing height
const EAT_SECONDS = 2.4, FLY_SECONDS = 0.5, BITES = 4;
const BLINK_SECONDS = 0.14;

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

const still = (cell) => ({ cell, breath: 0, tail: 0, lean: 0, squash: 0, hop: 0, flip: 1, berry: null });

/** One moment (0..1) of a seamless idle loop of about 2.4 seconds: one breath, one swing of the tail, one blink. */
export function loopFrame(at, look) {
    const cell = cellFor(look), mood = moodOf(look?.mood);
    const blinks = cell === 'stand' && at > 0.7 && at < 0.82;
    return { ...still(blinks ? 'blink' : cell), breath: Math.sin(TAU * at), tail: mood.tail * Math.sin(TAU * at + 1), lean: mood.lean * Math.sin(TAU * at + 2) };
}

/** The dragon at rest, for a picture that does not move. */
export const stillFrame = (look) => still(cellFor(look));

/** look: { mood, pose, facing }. chance: () => 0..1, decides when it blinks. */
export function createMotion(look, chance) {
    const cell = cellFor(look);
    return { look: { ...look }, chance, cell, next: cell, swap: 1, side: look.facing === 'left' ? -1 : 1, breath: chance() * TAU, wag: chance() * TAU, sway: chance() * TAU,
        blinkIn: 1 + chance() * 3, cheer: 0, eat: 0 };
}

export function setLook(motion, changes) {
    motion.look = { ...motion.look, ...changes };
}

/** 'happy': hops for joy. 'eat': a berry flies to its mouth, it eats, then it is glad. */
export function act(motion, name) {
    if (name === 'happy') motion.cheer = CHEER_SECONDS;
    else if (name === 'eat' && !motion.eat) { motion.eat = EAT_SECONDS; motion.cheer = 0; }
}

const towards = (value, goal, by) => (value < goal ? Math.min(goal, value + by) : Math.max(goal, value - by));

export function step(motion, dt) {
    const mood = moodOf(motion.look.mood);
    motion.breath += TAU * mood.breath * dt;
    motion.wag += TAU * mood.wag * dt;
    motion.sway += TAU * 0.13 * dt;
    motion.side = towards(motion.side, motion.look.facing === 'left' ? -1 : 1, (2 * dt) / TURN_SECONDS);
    if (motion.eat > 0) {
        motion.eat = Math.max(0, motion.eat - dt);
        if (motion.eat === 0) motion.cheer = CHEER_SECONDS;
    } else motion.cheer = Math.max(0, motion.cheer - dt);
    motion.blinkIn -= dt;
    if (motion.blinkIn < -BLINK_SECONDS) motion.blinkIn = 1.6 + motion.chance() * 3.4;

    const wanted = motion.eat > 0 ? 'stand' : motion.cheer > 0 ? 'cheer' : cellFor(motion.look);
    if (wanted !== motion.next && motion.swap >= 0.5) { // on the way down it may still change its mind, on the way up it starts anew
        motion.next = wanted;
        motion.swap = 0;
    } else if (wanted !== motion.next) motion.next = wanted;
    motion.swap = Math.min(1, motion.swap + dt / SWAP_SECONDS);
    if (motion.swap >= 0.5) motion.cell = motion.next;
}

/**
 * What to draw now: { cell, breath, tail and lean (about -1..1), squash (0..1 lower, below 0 stretched),
 * hop (share of its height above the ground), flip (1 looks right, -1 left, between: turning),
 * berry: null or { way: 0..1 from the ground in front of it to its mouth, size: 1..0 } }
 */
export function frameOf(motion) {
    const mood = moodOf(motion.look.mood);
    const frame = { ...still(motion.cell), breath: Math.sin(motion.breath), tail: mood.tail * Math.sin(motion.wag), lean: mood.lean * Math.sin(motion.sway), flip: motion.side };
    if (frame.cell === 'stand' && motion.blinkIn < 0) frame.cell = 'blink';
    if (motion.swap < 1) frame.squash = 0.2 * Math.sin(Math.PI * motion.swap);
    if (motion.cheer > 0 && motion.cell === 'cheer') {
        const air = Math.abs(Math.sin((Math.PI * (CHEER_SECONDS - motion.cheer)) / HOP_SECONDS));
        frame.hop = HOP * air * Math.min(1, motion.cheer / HOP_SECONDS + 0.35);
        frame.squash += 0.1 * (1 - air) ** 3 - 0.03 * air;
        frame.tail = 1.5 * Math.sin((TAU * motion.cheer) / 0.3); // the wings beat
    }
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
