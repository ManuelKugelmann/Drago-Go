// Bones for a painted puppet: turning and moving points, reaching with a leg, and which bone a point of the picture
// follows. Pure. Points are [x, y] in the painting's pixels, y down. A move is { a, b, x, y }: turn (cos, sin), then shift.

export const still = { a: 1, b: 0, x: 0, y: 0 };
export const moved = ({ a, b, x, y }, [px, py]) => [a * px - b * py + x, b * px + a * py + y];
const angle = ([ax, ay], [bx, by]) => Math.atan2(by - ay, bx - ax);
const distance = ([ax, ay], [bx, by]) => Math.hypot(bx - ax, by - ay);

/** Turns by `turn` (radians) around `at`, and takes `at` to `to`. */
export function turnedAt(at, turn, to = at) {
    const a = Math.cos(turn), b = Math.sin(turn);
    return { a, b, x: to[0] - (a * at[0] - b * at[1]), y: to[1] - (b * at[0] + a * at[1]) };
}

/** The move that lays the bone from -> to (at rest) onto from2 -> to2. */
export const laid = (from, to, from2, to2) => turnedAt(from, angle(from2, to2) - angle(from, to), from2);

/** A chain of joints, each turned a little more than the one before. turns: radians, one per bone. base: what moves the first joint. -> moves */
export function chain(joints, turns, base = still) {
    let at = moved(base, joints[0]), turn = Math.atan2(base.b, base.a);
    return turns.map((more, i) => {
        turn += more;
        const move = turnedAt(joints[i], turn, at);
        at = moved(move, joints[i + 1]);
        return move;
    });
}

/** Two bones from `root` to `goal`: where the joint between them goes, bending to the same side as at rest. */
export function bend([hip, knee, ankle], root, goal) {
    const upper = distance(hip, knee), lower = distance(knee, ankle);
    const side = Math.sign((knee[0] - hip[0]) * (ankle[1] - hip[1]) - (knee[1] - hip[1]) * (ankle[0] - hip[0])) || 1;
    const reach = Math.min(upper + lower - 0.5, Math.max(Math.abs(upper - lower) + 0.5, distance(root, goal))), way = angle(root, goal);
    const open = Math.acos(Math.min(1, Math.max(-1, (upper * upper + reach * reach - lower * lower) / (2 * upper * reach))));
    return {
        knee: [root[0] + Math.cos(way - side * open) * upper, root[1] + Math.sin(way - side * open) * upper],
        ankle: [root[0] + Math.cos(way) * reach, root[1] + Math.sin(way) * reach],
    };
}

function toLine([px, py], [ax, ay], [bx, by]) {
    const dx = bx - ax, dy = by - ay, t = Math.min(1, Math.max(0, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1)));
    return Math.hypot(px - ax - dx * t, py - ay - dy * t);
}

/** How much a point follows each bone. lines: for every bone the line of points it lies along. -> shares, together 1 */
export function shares(point, lines) {
    const pulls = lines.map((line) => {
        let near = Infinity;
        for (let i = 1; i < line.length; i++) near = Math.min(near, toLine(point, line[i - 1], line[i]));
        return 1 / (near + 4) ** 4;
    });
    const all = pulls.reduce((sum, one) => sum + one, 0);
    return pulls.map((one) => one / all);
}
