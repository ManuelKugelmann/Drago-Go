// Bones of a painted dragon: moves that turn, stretch and shift, chains of joints, and where a point goes that follows
// several bones. Pure. Points are [x, y] in the painting's pixels, y down. A move is [a, b, c, d, e, f] as in canvas.

export const STILL = [1, 0, 0, 1, 0, 0];

export const moved = (move, point) => [move[0] * point[0] + move[2] * point[1] + move[4], move[1] * point[0] + move[3] * point[1] + move[5]]; // for every point of every picture: unpacking both takes longer than the sum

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

/** Points -> the numbers of all of them in one row, each sent through `place` first. (flatMap makes an array for every point.) */
export function inRow(points, place) {
    const row = new Float32Array(points.length * 2);
    for (let i = 0; i < points.length; i++) {
        const at = place(points[i], i);
        row[i * 2] = at[0];
        row[i * 2 + 1] = at[1];
    }
    return row;
}

/** Places beside a net -> the bones they follow: as the nearest point of the net does. */
export const followOf = (places, { points, follow }) => places.map(([x, y]) => follow[points.reduce((best, at, i) => { const far = (at[0] - x) ** 2 + (at[1] - y) ** 2; return far < best[1] ? [i, far] : best; }, [0, Infinity])[0]]);

/** Where a point goes; follow: [bone, share, bone, share, ...], the shares together 1. */
export function follows(point, follow, moves) {
    let x = 0, y = 0;
    for (let i = 0; i < follow.length; i += 2) {
        const move = moves[follow[i]], share = follow[i + 1];
        x += (move[0] * point[0] + move[2] * point[1] + move[4]) * share;
        y += (move[1] * point[0] + move[3] * point[1] + move[5]) * share;
    }
    return [x, y];
}
