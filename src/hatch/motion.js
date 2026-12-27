// How an egg moves, as numbers over the seconds: it rocks a little when it is warm, trembles when it gets an ember, and opens. Pure.
const ROCK = { every: 5.2, seconds: 0.9, far: 0.055, times: 2.5 }; // radians, about the point it stands on
const STIR = { seconds: 0.8, far: 0.07, times: 4 };
const GIFT = { seconds: 0.9, high: 0.55 };
// Seconds: so long it trembles, more and more; then the upper shell flies off, and who was in it comes up, looks out and hops out of the nest.
// By `fades` the upper shell is gone; until `all` the hatchling shakes itself, and is glad.
export const OPENS = { stirs: 1.5, lifts: 0.7, rises: 0.8, looks: 0.7, hops: 0.6, fades: 3.6, all: 6.6 };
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

/** It hatches. -> { turn: radians of the whole egg, light: 0..1 through the cracks, open: whether the upper shell has come off, top: { x, y: shares of the egg's height, turn, seen: 0..1 }, up: 0..1 how far the hatchling has come up, out: 0..1 how far it has hopped out of the shell, high: over the straight way, a share of the egg's height, over } */
export function opening(seconds) {
    const { stirs, lifts, rises, looks, hops, fades, all } = OPENS, t = seconds / stirs, off = (seconds - stirs) / lifts, hop = within((seconds - stirs - 0.25 - rises - looks) / hops);
    return {
        turn: t < 1 ? Math.sin(seconds * 34) * 0.05 * within(t) ** 2 : 0,
        light: within(0.4 + 0.6 * t) * (1 - 0.75 * within((seconds - stirs - 0.3) / 1.2)),
        open: seconds >= stirs,
        top: { x: 0.62 * within(off), y: off <= 0 ? 0 : 0.5 * Math.sin(within(off) * Math.PI * 0.75) - 0.46 * within(off) ** 2, turn: 1.9 * within(off), seen: 1 - within((seconds - fades + 0.8) / 0.8) },
        up: eased(within((seconds - stirs - 0.25) / rises)),
        out: eased(hop),
        high: Math.sin(hop * Math.PI) * HOP,
        over: seconds >= all,
    };
}
