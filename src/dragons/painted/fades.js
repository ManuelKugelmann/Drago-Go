// What is left of the pose a dragon was in when something else begins: that fades into the new one, instead of being gone with the next picture. Pure, a part of motion.js.
const SHARES = ['bow', 'joy', 'wave', 'draws', 'puff', 'walk', 'lid'], KEYS = [...SHARES, 'hop', 'squash', 'lean', 'swing'], FADES = 0.22; // SHARES: 0..1; FADES: seconds
const ROUNDS = { waved: 2 * Math.PI, stride: 1 }; // what goes round and round: its arm while it waves, its steps
const LEAST = 1e-3, smooth = (t) => t * t * (3 - 2 * t);

export const createFades = () => ({ left: 0, rest: null });

/** was: what was shown last, is: what would be shown now. */
export function fadeFrom(fades, was, is) {
    const rest = Object.fromEntries(KEYS.map((key) => [key, (was[key] ?? 0) - (is[key] ?? 0)])), gaze = ['eye', 'head'].map((part) => was.gaze[part].map((value, i) => value - is.gaze[part][i]));
    if (![...Object.values(rest), ...gaze.flat()].some((much) => Math.abs(much) > LEAST)) return;
    const rounds = Object.fromEntries(Object.entries(ROUNDS).map(([key, once]) => { const far = (was[key] ?? 0) - (is[key] ?? 0); return [key, far - once * Math.round(far / once)]; })); // the short way round
    Object.assign(fades, { left: FADES, rest: { ...rest, gaze, rounds } });
}

export function stepFades(fades, dt) { fades.left = Math.max(0, fades.left - dt); }

/** The frame with what is still left of the pose before it. */
export function fadedInto(frame, { left, rest }) {
    if (!left) return frame;
    const much = smooth(left / FADES);
    for (const key of KEYS) if (rest[key]) frame[key] = (frame[key] ?? 0) + rest[key] * much;
    for (const key of SHARES) if (rest[key]) frame[key] = Math.max(0, Math.min(1, frame[key]));
    frame.gaze = { eye: frame.gaze.eye.map((value, i) => value + rest.gaze[0][i] * much), head: frame.gaze.head.map((value, i) => value + rest.gaze[1][i] * much) };
    for (const [key, far] of Object.entries(rest.rounds)) frame[key] = (frame[key] ?? 0) + far * much; // the arm comes down from where it was, and so do its legs
    return frame;
}
