// Turns that make a limb point somewhere, however it was painted. Pure.
const unit = (a) => { const long = Math.hypot(...a) || 1; return a.map((value) => value / long); };
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/** The shortest turn from one way to another, as three rows. */
function between(from, to) {
    const a = unit(from), b = unit(to), v = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], c = dot(a, b), k = 1 / Math.max(1 + c, 1e-4);
    return [[v[0] * v[0] * k + c, v[0] * v[1] * k - v[2], v[0] * v[2] * k + v[1]], [v[1] * v[0] * k + v[2], v[1] * v[1] * k + c, v[1] * v[2] * k - v[0]], [v[2] * v[0] * k - v[1], v[2] * v[1] * k + v[0], v[2] * v[2] * k + c]];
}
const anglesOf = (m) => [Math.atan2(-m[1][2], m[2][2]), Math.asin(Math.max(-1, Math.min(1, m[0][2]))), Math.atan2(-m[0][1], m[0][0])];

const back = (m, a) => [0, 1, 2].map((i) => m[0][i] * a[0] + m[1][i] * a[1] + m[2][i] * a[2]); // the way a, seen from what is turned by m

/** joints: of a limb at rest, from its root to its end; ways: where each part shall go -> the turns of its bones, [x, y, z] each */
export function limbTurns(joints, ways) {
    const before = [];
    return ways.map((way, i) => {
        const turn = between(joints[i + 1].map((value, k) => value - joints[i][k]), before.reduce((seen, m) => back(m, seen), way));
        before.push(turn);
        return anglesOf(turn);
    });
}
