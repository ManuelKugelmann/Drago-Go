// Where trails part and meet, as feet have worn it: everybody cuts the corner between two ways that part sharply, one side farther than the other. Pure, and without
// chance: a fork looks the same every time its piece of the map is built, by where it lies.

const WIDE = 2.1, NARROW = 0.2;   // radians: ways that part wider than this leave no corner to cut, closer ones run side by side
const REACH = [0.7, 1.9];         // so many widths of the way past the spot where both edges meet the corner is worn, between the widest and the sharpest
const UNEVEN = 0.35;              // of that one side reaches farther or less far, at most
const HOLLOW = 0.6;               // 0: the corner is cut straight across .. 1: not at all
const BENT = 5;                   // stretches of a corner's edge
const SHARE = 0.45;               // of a stretch between two forks a corner takes at most

/** A number from 0 to 1 that belongs to a place. */
const ownOf = (x, y, nth) => { const wild = Math.sin(x * 12.71 + y * 31.17 + nth * 74.7) * 43758.5453; return wild - Math.floor(wild); };
const longOf = (points) => points.slice(1).reduce((sum, [x, y], i) => sum + Math.hypot(x - points[i][0], y - points[i][1]), 0);

/** The spot so far along a line, and which way it goes there. -> [x, y, dx, dy] */
function along(points, far) {
    let rest = far;
    for (let i = 1; i < points.length; i++) {
        const [ax, ay] = points[i - 1], [bx, by] = points[i], long = Math.hypot(bx - ax, by - ay);
        if (long > 0 && (rest <= long || i === points.length - 1)) { const t = Math.min(1, rest / long); return [ax + (bx - ax) * t, ay + (by - ay) * t, (bx - ax) / long, (by - ay) / long]; }
        rest -= long;
    }
    return null;
}

/**
 * ways: [{ line, width, trail: whether it is one of earth }]. -> the corners between two arms of which one at least is a trail:
 * [{ middle: [x, y], edge: [[x, y]] from one way's edge to the other's, counter-clockwise round the middle }]
 */
export function forksOf(ways) {
    const spots = new Map();
    for (const { line, width, trail } of ways) line.forEach(([x, y], i) => {
        const key = `${Math.round(x * 5)}:${Math.round(y * 5)}`, spot = spots.get(key) ?? { x, y, arms: [] };
        if (i > 0) spot.arms.push({ points: line.slice(0, i + 1).reverse(), width, trail });
        if (i + 1 < line.length) spot.arms.push({ points: line.slice(i), width, trail });
        spots.set(key, spot);
    });
    const forks = [];
    for (const { x, y, arms } of spots.values()) {
        if (arms.length < 3 || !arms.some(({ trail }) => trail)) continue;
        const round = arms.map((arm) => ({ ...arm, at: along(arm.points, arm.width * 1.5), long: longOf(arm.points) })).filter(({ at, long, width }) => at && long > width).map((arm) => ({ ...arm, turn: Math.atan2(arm.at[1] - y, arm.at[0] - x) })).sort((a, b) => a.turn - b.turn);
        round.forEach((one, i) => {
            const other = round[(i + 1) % round.length], apart = (other.turn - one.turn + 2 * Math.PI) % (2 * Math.PI);
            if (other === one || apart > WIDE || apart < NARROW || !(one.trail || other.trail)) return;
            const wide = Math.max(one.width, other.width), meet = wide / 2 / Math.tan(apart / 2), reach = wide * (REACH[0] + ((REACH[1] - REACH[0]) * (WIDE - apart)) / (WIDE - NARROW)), more = (ownOf(x, y, i) * 2 - 1) * UNEVEN;
            const ends = [[one, 1 + more, 1], [other, 1 - more, -1]].map(([arm, share, side]) => { const [px, py, dx, dy] = along(arm.points, Math.min(meet + reach * share, arm.long * SHARE)); return [px - (dy * side * arm.width) / 2, py + (dx * side * arm.width) / 2]; });
            const [a, b] = ends, half = (one.turn + apart / 2), deep = wide / 2 / Math.sin(apart / 2), corner = [x + Math.cos(half) * deep, y + Math.sin(half) * deep];
            const pull = [0, 1].map((k) => (a[k] + b[k]) / 2 + (corner[k] - (a[k] + b[k]) / 2) * HOLLOW);
            forks.push({ middle: [x, y], edge: Array.from({ length: BENT + 1 }, (_, n) => { const t = n / BENT, s = 1 - t; return [0, 1].map((k) => s * s * a[k] + 2 * s * t * pull[k] + t * t * b[k]); }) });
        });
    }
    return forks;
}
