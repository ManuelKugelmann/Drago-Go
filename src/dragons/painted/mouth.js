// How a painted mouth opens: when and how far (0..1), and along which line (data/dragonMouths.js). Pure.
const TAU = Math.PI * 2;
const WIDE = 0.24; // the widest gap at the front lip, as a share of the line's length
const ROOM = 34, CHIN = 65; // px of the painting: so far the jaw comes down at most, so deep it is below the line
const wave = (t, perSecond, shift) => 0.5 + 0.5 * Math.sin(TAU * (perSecond * t + shift));

/** Speaking, t seconds after it began: syllables of uneven strength, quieter and louder like words. */
export const talkAt = (t) => 0.85 * wave(t, 4.3, 0) * (0.3 + 0.7 * wave(t, 1.7, 0.1)) * (0.4 + 0.6 * wave(t, 0.6, 0.2));

/** A yawn, at: 0..1. Slowly up, held, and shut. */
export const yawnAt = (at) => Math.sin(Math.PI * Math.min(1, Math.max(0, at)) ** 0.8) ** 0.6;

/** line: [corner, front, a, b, c, d], open: 0..1 -> what the shader wants: the line's ends and the gap at the front, in the line's own px */
export const gapeOf = ([corner, front], open) => [corner, front, open * WIDE * (front - corner)];

/** Where the line lies at x. */
export function lipAt([corner, front, a, b, c, d], x) {
    const t = Math.min(1, Math.max(0, (x - corner) / (front - corner)));
    return a + t * (b + t * (c + t * d));
}

/** The net of the body with room for the jaw: its rim under the chin lies lower. eye: where the line is seen from. -> points */
export function roomForJaw(points, triangles, eye, line) {
    const uses = new Map(), rim = new Set();
    for (let i = 0; i < triangles.length; i += 3) for (let k = 0; k < 3; k++) {
        const [a, b] = [triangles[i + k], triangles[i + ((k + 1) % 3)]].sort((p, q) => p - q), key = `${a} ${b}`;
        uses.set(key, [(uses.get(key)?.[0] ?? 0) + 1, a, b]);
    }
    for (const [times, a, b] of uses.values()) if (times === 1) rim.add(a).add(b);
    const [corner, front] = line;
    return points.map(([x, y], i) => {
        const t = (x - eye[0] - corner) / (front - corner), below = y - eye[1] - lipAt(line, x - eye[0]);
        return rim.has(i) && t > -0.15 && t < 1.2 && below > 0 && below < CHIN ? [x, y + ROOM] : [x, y];
    });
}
