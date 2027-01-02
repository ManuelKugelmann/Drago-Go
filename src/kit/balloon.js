// The shape of a comic balloon: a soft, slightly uneven box as a hand draws it, whose line swells towards the lower right, and a bent tail that ends in a point
// near the mouth of whoever speaks; what somebody only thinks of stands in a small cloud with bubbles under it. Pure: numbers in, SVG out. src/kit/speaks.js lays it behind the words of a screen.
const TAU = Math.PI * 2, STEPS = 64, FULL = 3.6; // FULL: how much of its box a balloon fills, 2 would be an ellipse, 8 is nearly the box
const UNEVEN = 1.6; // px the hand strays at most
const INK = '#33211a', PAPER = '#fffaf0';
const px = (v) => Math.round(v * 10) / 10;
const stray = (t, seed) => Math.sin(t * 2 + seed) * 0.5 + Math.sin(t * 3 + seed * 2.7) * 0.32 + Math.sin(t * 5 + seed * 1.3) * 0.18;

/** Points round a balloon of the size wide x high. */
export function outline(wide, high, seed = 1, full = FULL) {
    const a = wide / 2, b = high / 2, bow = (v) => Math.sign(v) * Math.abs(v) ** (2 / full);
    return Array.from({ length: STEPS }, (_, i) => {
        const t = (i / STEPS) * TAU, far = stray(t, seed) * UNEVEN;
        return [a + bow(Math.cos(t)) * (a + far), b + bow(Math.sin(t)) * (b + far)];
    });
}

/** A closed soft line through the middles between the points. */
function softly(points) {
    const middle = ([x, y], [u, v]) => `${px((x + u) / 2)} ${px((y + v) / 2)}`;
    return `M${middle(points.at(-1), points[0])}${points.map((point, i) => `Q${px(point[0])} ${px(point[1])} ${middle(point, points[(i + 1) % points.length])}`).join('')}Z`;
}

/** The air between the words and the ink, px: beside them, over and under them. ROUND: as round as it can be, as full as it has to be; INSIDE: how near to the ink the corner of a line may come, 1 is on it; OVER: px it may stand out of its box. */
const AIR = [16, 11], ROUND = [2.6, 3.2, 4, 5.5, 8], INSIDE = 0.9, OVER = 3;
/**
 * The balloon round words: they stand in its middle, with the same air on all sides, whatever room their box has around them.
 * lines: [left, top, right, bottom] of every line and every thing between them, px from the upper left corner of the box; wide, high: of the box. -> { x, y, wide, high, full }: from that corner, and as in outline()
 */
export function around(lines, wide, high) {
    if (!lines.length) return { x: 0, y: 0, wide, high, full: FULL };
    const [left, top, right, bottom] = [Math.min, Math.min, Math.max, Math.max].map((edge, i) => edge(...lines.map((line) => line[i]))), x = (left + right) / 2, y = (top + bottom) / 2;
    const corners = lines.flatMap(([l, t, r, b]) => [[l, t], [r, t], [l, b], [r, b]].map(([u, v]) => [Math.abs(u - x), Math.abs(v - y)]));
    // half of the room there is beside and over that middle
    const most = [Math.max(Math.min(x, wide - x) + OVER, right - x + OVER), Math.max(Math.min(y, high - y) + OVER, bottom - y + OVER)];
    for (const full of ROUND) {
        let a = right - x + AIR[0], b = bottom - y + AIR[1];
        while (Math.max(...corners.map(([u, v]) => (u / a) ** full + (v / b) ** full)) > INSIDE) { a += 1.5; b += 1; }
        if (full !== ROUND.at(-1) && (a > most[0] || b > most[1])) continue; // no room for one so round
        a = Math.min(a, most[0]);
        b = Math.min(b, most[1]);
        return { x: x - a, y: y - b, wide: a * 2, high: b * 2, full };
    }
}

const WIDE = 22, BEND = 0.14; // the tail: px where it leaves the balloon; how far it bends, as a share of its length
/** The tail from [x, y] inside the balloon to its point. */
export function tail([rx, ry], [x, y]) {
    const dx = x - rx, dy = y - ry, far = Math.hypot(dx, dy) || 1, nx = -dy / far, ny = dx / far;
    const mx = rx + dx * 0.55 + nx * far * BEND, my = ry + dy * 0.55 + ny * far * BEND, beside = (cx, cy, by) => `${px(cx + nx * by)} ${px(cy + ny * by)}`;
    return `M${beside(rx, ry, WIDE / 2)}Q${beside(mx, my, WIDE * 0.28)} ${px(x)} ${px(y)}Q${beside(mx, my, -WIDE * 0.28)} ${beside(rx, ry, -WIDE / 2)}Z`;
}

/** Where the tail leaves a balloon for a mouth at [x, y] (measured from the balloon's upper left corner), and how far it reaches: a part of the way, never onto the face. */
export const REACH = 0.62;
const LONGEST = 100, INSET = 34; // LONGEST: px, else a tail across a large window ends in thin air, and nobody knows whose it is
export function towards(wide, high, [x, y]) {
    const within = (v, size) => Math.max(Math.min(INSET, size / 2), Math.min(size - Math.min(INSET, size / 2), v)), root = [within(x + (x > wide / 2 ? -18 : 18), wide), within(y, high)];
    const edge = [Math.max(0, Math.min(wide, x)), Math.max(0, Math.min(high, y))], gap = Math.hypot(x - edge[0], y - edge[1]);
    if (gap < 12) return null; // the mouth is beside or behind it: no room for a tail
    const go = Math.min(gap * REACH, LONGEST) / gap;
    return { root, tip: [edge[0] + (x - edge[0]) * go, edge[1] + (y - edge[1]) * go] };
}

/** Closed shapes on paper, drawn with ink: the line swells towards the lower right. line: px at its thin side. */
function inked(shapes, line, name, wide, high) {
    const drawn = (fill, stroke) => shapes.map((d) => `<path d="${d}"${stroke ? '' : ' class="paper"'} fill="${fill}"${stroke ? ` stroke="${fill}" stroke-width="${stroke}" stroke-linejoin="round"` : ''}/>`).join('');
    return `<svg class="${name}" xmlns="http://www.w3.org/2000/svg" width="${wide}" height="${high}" aria-hidden="true"><g transform="translate(0.7 0.9)">${drawn(INK, (line + 0.7) * 2)}</g>${drawn(INK, line * 2)}${drawn(PAPER, 0)}</svg>`;
}

/** The whole balloon as SVG, drawn a little beyond its box. mouth: [x, y] from its upper left corner, or null for words that nobody says. line: px at the thin side; full: as in outline(). */
export function balloon(wide, high, { mouth = null, seed = 1, line = 1.7, full } = {}) {
    const way = mouth && towards(wide, high, mouth), shapes = [softly(outline(wide, high, seed, full)), ...(way ? [tail(way.root, way.tip)] : [])];
    return inked(shapes, line, 'balloon', wide, high);
}

const BULGE = 15, FEWEST = 7, DEEP = 0.62, SHIFTED = 0.3; // the cloud of a thought: px from notch to notch, how round it is there (radius to chord), how far a notch strays, as a share of the way to the next one
const BUBBLES = [[-1.5, 7, 3.3], [2.5, 14.5, 1.9]]; // under the middle of its lower edge: to the right, down, radius; px
/** The notches of a cloud of the size wide x high; between them it bulges a little out of that box. */
export function notches(wide, high, seed = 1) {
    const round = outline(wide, high, seed, 2.6), ways = round.map(([x, y], i) => { const [u, v] = round[(i + 1) % STEPS]; return Math.hypot(u - x, v - y); }), all = ways.reduce((sum, way) => sum + way, 0);
    const many = Math.max(FEWEST, Math.round(all / BULGE));
    return Array.from({ length: many }, (_, k) => {
        let left = ((k + SHIFTED * stray((k / many) * TAU, seed)) / many) * all, i = 0;
        if (left < 0) left += all;
        while (left > ways[i]) { left -= ways[i]; i += 1; }
        const [x, y] = round[i], [u, v] = round[(i + 1) % STEPS], share = left / ways[i];
        return [x + (u - x) * share, y + (v - y) * share];
    });
}

/** What somebody thinks of, as SVG: a cloud of that size, and the bubbles that rise to it. */
export function thought(wide, high, { seed = 1, line = 0.9 } = {}) {
    const at = notches(wide, high, seed), ball = ([right, down, r]) => `M${px(wide / 2 + right - r)} ${px(high + down)}a${r} ${r} 0 1 1 ${2 * r} 0a${r} ${r} 0 1 1 ${-2 * r} 0Z`;
    const cloud = at.map(([x, y], k) => { const [u, v] = at[(k + 1) % at.length], r = px(Math.hypot(u - x, v - y) * DEEP); return `${k ? '' : `M${px(x)} ${px(y)}`}A${r} ${r} 0 0 1 ${px(u)} ${px(v)}`; }).join('');
    return inked([`${cloud}Z`, ...BUBBLES.map(ball)], line, 'thought', wide, high);
}

/** Where the mouth of a live dragon is, shares of its picture. tall: how tall it is beside a grown one; its feet stay where they are. faces: 1 it looks to the right, -1 to the left, 0 out of the picture. */
export const mouthAt = (tall = 1, faces = 1) => [0.5 + 0.12 * tall * faces, 0.91 - 0.49 * tall];
