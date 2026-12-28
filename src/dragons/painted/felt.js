// How a dragon holds itself while it is stroked (data/dragonTouches.js): it gives in to that gently and lets go of it gently. Pure, a part of motion.js.
import { STROKES } from '../../data/dragonTouches.js';

const TAU = Math.PI * 2, KEYS = ['lid', 'laugh', 'tilt', 'up', 'wriggles', 'joy', 'wags'];
const GLIDE = 0.2, HOLDS = 0.6, ENJOYED = 2.5; // seconds: so gently, so long after the finger's last move, and stroked for so long it is glad afterwards
const WRIGGLE = 4.5, LAUGHS = 3, SWAY = 0.4; // times a second
const SMILE = 0.55, MOUTH = 0.4, LEANS = 1.3, RIPPLE = 0.012, SHUT = 0.6;

export const createFelt = () => ({ part: null, left: 0, long: 0, much: 0, age: 0, how: Object.fromEntries(KEYS.map((key) => [key, 0])) });

/** A finger goes over this part of it. */
export function strokeAt(felt, part) {
    felt.part = part;
    felt.left = HOLDS;
}

/** -> whether the finger has just gone and it was good */
export function stepFelt(felt, dt) {
    const is = felt.left > 0, glide = 1 - Math.exp(-dt / GLIDE);
    if (!is && !felt.much) return false;
    felt.age += dt;
    for (const key of KEYS) felt.how[key] += ((is ? STROKES[felt.part][key] ?? 0 : 0) - felt.how[key]) * glide;
    felt.much += ((is ? 1 : 0) - felt.much) * glide;
    if (!is) { if (felt.much < 0.01) felt.much = 0; return false; }
    felt.long += dt;
    felt.left = Math.max(0, felt.left - dt);
    if (felt.left) return false;
    const enjoyed = felt.long >= ENJOYED;
    felt.long = 0;
    return enjoyed;
}

/** quiet: it does not wriggle (for who wants little movement). */
export function feltInto(frame, { how, much, age }, quiet) {
    if (!much) return;
    const wriggle = quiet ? 0 : how.wriggles * Math.sin(TAU * WRIGGLE * age);
    frame.lid = Math.max(frame.lid, how.lid);
    if (frame.cell === 'stand' && frame.lid > SHUT) frame.cell = 'blink'; // the same picture with closed eyes
    frame.tilt = (frame.tilt ?? 0) + how.tilt * (0.85 + 0.15 * Math.sin(TAU * SWAY * age));
    frame.squash += RIPPLE * wriggle - how.up;
    frame.lean += LEANS * wriggle;
    frame.joy = Math.max(frame.joy, how.joy);
    frame.swing *= 1 + how.wags;
    frame.mood = { ...frame.mood, smile: Math.min(1, frame.mood.smile + SMILE * much) };
    frame.mouth = Math.max(frame.mouth, quiet ? 0 : MOUTH * how.laugh * (0.75 + 0.25 * Math.sin(TAU * LAUGHS * age)));
}
