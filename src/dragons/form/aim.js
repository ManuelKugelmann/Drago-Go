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

const after = (a, b) => a.map((row) => [0, 1, 2].map((k) => row[0] * b[0][k] + row[1] * b[1][k] + row[2] * b[2][k])), undone = (m) => [0, 1, 2].map((k) => m.map((row) => row[k]));

/**
 * joints: of a limb at rest, from its root to its end; ways: where each part shall go -> the turns of its bones, [x, y, z] each
 * sole: { trunk: turn of what the limb hangs on, round }: the next bone lies on the ground as at rest, only turned `round` to the side, radians
 */
export function limbTurns(joints, ways, sole = null) {
    const before = [], turns = ways.map((way, i) => {
        const turn = between(joints[i + 1].map((value, k) => value - joints[i][k]), before.reduce((seen, m) => back(m, seen), way));
        before.push(turn);
        return anglesOf(turn);
    });
    if (!sole) return turns;
    const [c, s, cr, sr] = [Math.cos(sole.trunk), Math.sin(sole.trunk), Math.cos(sole.round), Math.sin(sole.round)], flat = after([[c, s, 0], [-s, c, 0], [0, 0, 1]], [[cr, 0, -sr], [0, 1, 0], [sr, 0, cr]]);
    return [...turns, anglesOf(before.reduce((seen, m) => after(undone(m), seen), flat))];
}

/** The turns of a bone that gets the slope `to` and goes `round` to the side, over the ground, hung on one with the slope `before`. */
export function laid(before, round, to) {
    const c = Math.cos(before), s = -Math.sin(before), sr = Math.sin(round), cr = Math.cos(round), ct = Math.cos(to), st = Math.sin(to);
    return [Math.atan2(-s * sr, cr), Math.asin(c * sr), Math.atan2(c * cr * st + s * ct, c * cr * ct - s * st)];
}
/** One turn after the other, each [axis, radians], the last one first -> [x, y, z, order] as a bone wants it. */
export function joined(...turns) {
    let all = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
    for (const [axis, turn] of turns) {
        const c = Math.cos(turn), s = Math.sin(turn), one = { x: [[1, 0, 0], [0, c, -s], [0, s, c]], y: [[c, 0, s], [0, 1, 0], [-s, 0, c]], z: [[c, -s, 0], [s, c, 0], [0, 0, 1]] }[axis];
        all = all.map((row) => [0, 1, 2].map((k) => row[0] * one[0][k] + row[1] * one[1][k] + row[2] * one[2][k]));
    }
    return [Math.asin(Math.min(1, Math.max(-1, -all[1][2]))), Math.atan2(all[0][2], all[2][2]), Math.atan2(all[1][0], all[1][1]), 'YXZ'];
}
