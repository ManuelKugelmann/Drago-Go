// Bones of a painted dragon: moves that turn, stretch and shift, chains of joints, and where a point goes that follows
// several bones. Pure. Points are [x, y] in the painting's pixels, y down. A move is [a, b, c, d, e, f] as in canvas.

export const STILL = [1, 0, 0, 1, 0, 0];

export const moved = ([a, b, c, d, e, f], [x, y]) => [a * x + c * y + e, b * x + d * y + f];

/** First `inner`, then `outer`. */
export const after = ([a, b, c, d, e, f], [g, h, i, j, k, l]) => [a * g + c * h, b * g + d * h, a * i + c * j, b * i + d * j, a * k + c * l + e, b * k + d * l + f];

/** Turns by `turn` (radians) and stretches by wide and tall around the point `at`, then takes that point to `to`. */
export function around([x, y], { turn = 0, wide = 1, tall = 1, to = [x, y] } = {}) {
    const cos = Math.cos(turn), sin = Math.sin(turn), a = cos * wide, b = sin * wide, c = -sin * tall, d = cos * tall;
    return [a, b, c, d, to[0] - a * x - c * y, to[1] - b * x - d * y];
}

/** A chain of joints: each bone turns a little more than the one before and hangs on its end. -> one move per bone */
export function chain(joints, turns, base = STILL) {
    let before = base;
    return turns.map((turn, i) => (before = after(before, around(joints[i], { turn }))));
}

/** Where a point goes; follow: [bone, share, bone, share, ...], the shares together 1. */
export function follows(point, follow, moves) {
    let x = 0, y = 0;
    for (let i = 0; i < follow.length; i += 2) {
        const [px, py] = moved(moves[follow[i]], point);
        x += px * follow[i + 1];
        y += py * follow[i + 1];
    }
    return [x, y];
}
