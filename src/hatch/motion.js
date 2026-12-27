// How an egg moves, as numbers over the seconds: it rocks a little when it is warm, trembles when it gets an ember, and opens. Pure.
const ROCK = { every: 5.2, seconds: 0.9, far: 0.055, times: 2.5 }; // radians, about the point it stands on
const STIR = { seconds: 0.8, far: 0.07, times: 4 };
const GIFT = { seconds: 0.9, high: 0.55 };
// It hatches as a real one does. Seconds: it stirs; from within three knocks of the egg tooth break a small hole (`pips`); it rests; the cracks run on from the hole by fits and starts, and the
// smallest pieces drop; then one piece after the other falls, who was in it pushes up, looks out and hops out of the nest. Until `all` it shakes itself, and is glad.
export const OPENS = { stirs: 1.1, pips: 1.5, rests: 0.8, cracks: 1.7, falls: 1.5, rises: 1, looks: 0.6, hops: 0.6, all: 11 };
const KNOCKS = [0.15, 0.65, 1.2], HOLE = [0.06, 0.12, 0.19], KNOCK = 0.09, JERKS = 5, FAR = 2.6, FIRST = 4; // when, and how far from the hole the cracks reach then, radians; how long one takes; so many times they run on, and so far in the end; so many small pieces drop before the others
const BEGINS = 0.4; // it pushes up when so much of the shell has fallen
const HOP = 0.4; // as a share of the egg's height

const wave = (t, times) => Math.sin(t * Math.PI * 2 * times) * (1 - t), eased = (t) => t * t * (3 - 2 * t), within = (t) => Math.max(0, Math.min(1, t));

/** It lives: now and then it rocks, the warmer the more; without any warmth it sleeps and lies still. warmth: 0..1 -> radians */
export function rocking(seconds, warmth) {
    const t = (seconds % ROCK.every) / ROCK.seconds;
    return warmth > 0 && t < 1 ? wave(t, ROCK.times) * ROCK.far * (0.35 + 0.65 * warmth) : 0;
}
/** It has got an ember so many seconds ago. -> radians */
export const stirring = (seconds) => (seconds < 0 || seconds >= STIR.seconds ? 0 : wave(seconds / STIR.seconds, STIR.times) * STIR.far);
/** The light within swells a little when an ember comes in: added to the warmth. */
export const swelling = (seconds) => (seconds < 0 || seconds >= 1.6 ? 0 : Math.sin((seconds / 1.6) * Math.PI) * 0.3);

/** An ember on its way out of the crystal into the egg. -> { along: 0..1, up: how much over the straight way, as a share of the egg's height, seen: 0..1 }, or null when it is there */
export function gift(seconds) {
    const t = seconds / GIFT.seconds;
    return t < 0 || t >= 1 ? null : { along: eased(t), up: Math.sin(t * Math.PI) * GIFT.high, seen: within(t * 6) };
}
export const GIFT_SECONDS = GIFT.seconds;

const { stirs, pips, rests, cracks, falls, rises, looks, hops, all } = OPENS, HOLED = stirs + pips, RUNS = HOLED + rests, FALLS = RUNS + cracks, UP = FALLS + falls * BEGINS;

/** Seconds from the beginning until the piece falls that is the i-th of `many`: the hole first. */
export function fallsAt(i, many) {
    if (i === 0) return stirs + KNOCKS.at(-1) + KNOCK;
    if (i < FIRST) return RUNS + (cracks * i) / FIRST;
    return FALLS + falls * ((i - FIRST) / Math.max(1, many - FIRST - 1)) ** 0.8;
}

/** How far the cracks reach from the hole, radians. */
function cracked(seconds) {
    const knocked = KNOCKS.reduce((far, at, i) => far + (HOLE[i] - (HOLE[i - 1] ?? 0)) * within((seconds - stirs - at) / KNOCK), 0), run = within((seconds - RUNS) / cracks) * JERKS;
    return knocked + (FAR - HOLE.at(-1)) * ((Math.floor(run) + eased(within((run % 1) * 2.4))) / JERKS) ** 1.3;
}
/** How hard it is being pushed from within, 0..1. */
function pushed(seconds) {
    const since = [...KNOCKS.map((at) => stirs + at), ...Array.from({ length: JERKS }, (_, i) => RUNS + (cracks * i) / JERKS)].map((at) => seconds - at).filter((one) => one >= 0).at(-1);
    return since === undefined ? 0 : within(1 - since / 0.4) * within(since / 0.05);
}

/** It hatches. -> { turn: radians of the whole egg, crack: radians the cracks reach, push: 0..1, light: 0..1 through the cracks, holed: whether there is a hole, opened: 0..1 how much of the shell that falls has fallen, up: 0..1 how far the hatchling has come up, out: 0..1 how far it has hopped out, high: over the straight way, a share of the egg's height, over } */
export function opening(seconds) {
    const push = pushed(seconds), hop = within((seconds - UP - rises - looks) / hops), opened = within((seconds - FALLS) / falls);
    return {
        turn: (seconds < stirs ? Math.sin(seconds * 30) * 0.035 * within(seconds / stirs) ** 2 : 0) + Math.sin(seconds * 38) * 0.045 * push * (1 - opened),
        crack: cracked(seconds),
        push,
        light: within(0.25 + 0.55 * within((seconds - stirs) / (pips + rests + cracks))) * (1 - 0.8 * opened),
        holed: seconds >= HOLED,
        opened,
        up: eased(within((seconds - UP) / rises)),
        out: eased(hop),
        high: Math.sin(hop * Math.PI) * HOP,
        over: seconds >= all,
    };
}
