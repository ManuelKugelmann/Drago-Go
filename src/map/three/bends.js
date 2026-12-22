// Where streets bend and meet: a bend becomes an arc, so the paving runs round it, and a junction gets a round of stones. Pure.

/** A bend slighter than this stays a corner (way.js joins the two stretches there without a seam); the arc is made of turns this small. */
const PLAIN = Math.PI / 12;
/** An arc takes at most this share of the stretches it joins, and is no tighter than this many metres. */
const SHARE = 0.45, TIGHT_M = 0.5;

/** The line with an arc of this radius in place of every bend; a smaller one where the stretches are short. */
export function curved(line, radius) {
    if (line.length < 3) return line;
    const out = [line[0]];
    for (let i = 1; i + 1 < line.length; i++) {
        const [x, y] = line[i], ax = x - line[i - 1][0], ay = y - line[i - 1][1], bx = line[i + 1][0] - x, by = line[i + 1][1] - y, a = Math.hypot(ax, ay), b = Math.hypot(bx, by);
        const turn = Math.atan2(ax * by - ay * bx, ax * bx + ay * by), half = Math.tan(Math.abs(turn) / 2), back = Math.min(radius * half, a * SHARE, b * SHARE), r = back / half;
        if (Math.abs(turn) < PLAIN || !(a > 0 && b > 0) || r < TIGHT_M) { out.push(line[i]); continue; }
        // the middle of the arc lies on the inner side, beside the point where it begins
        const side = Math.sign(turn), sx = x - (ax / a) * back, sy = y - (ay / a) * back, mx = sx - (ay / a) * r * side, my = sy + (ax / a) * r * side;
        const from = Math.atan2(sy - my, sx - mx), steps = Math.ceil(Math.abs(turn) / PLAIN);
        for (let k = 0; k <= steps; k++) out.push([mx + Math.cos(from + (turn * k) / steps) * r, my + Math.sin(from + (turn * k) / steps) * r]);
    }
    out.push(line.at(-1));
    return out;
}

/** ways: [{ line, width }]. -> the points where three or more arms meet, [{ x, y, width: of the widest }] */
export function junctionsOf(ways) {
    const points = new Map();
    for (const { line, width } of ways) {
        line.forEach(([x, y], i) => {
            const key = `${Math.round(x * 5)}:${Math.round(y * 5)}`, one = points.get(key) ?? { x, y, width: 0, arms: 0 };
            one.arms += i === 0 || i === line.length - 1 ? 1 : 2;
            one.width = Math.max(one.width, width);
            points.set(key, one);
        });
    }
    return [...points.values()].filter((one) => one.arms >= 3).map(({ x, y, width }) => ({ x, y, width }));
}

const SECTORS = 14;

/**
 * Adds a round of stones to a builder: rows around the middle. repeat: metres after which the painting comes again, so it closes.
 * -> along (ground.js) of its vertices, two numbers each: the way outwards, the way around
 */
export function addRound(builder, { x, y }, radius, repeat, [r, g, b]) {
    const along = [], round = Math.max(1, Math.round((2 * Math.PI * radius) / repeat)) * repeat;
    for (let k = 0; k < SECTORS; k++) {
        const at = (share) => { const turn = (2 * Math.PI * share) / SECTORS; return builder.vertex(x + Math.cos(turn) * radius, y + Math.sin(turn) * radius, 0, 0, 0, r, g, b); };
        const middle = builder.vertex(x, y, 0, 0, 0, r, g, b);
        builder.triangle(middle, at(k), at(k + 1));
        along.push(0, (round * (k + 0.5)) / SECTORS, radius, (round * k) / SECTORS, radius, (round * (k + 1)) / SECTORS);
    }
    return along;
}
