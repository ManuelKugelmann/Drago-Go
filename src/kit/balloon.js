// The shape of a comic balloon: a soft, slightly uneven box as a hand draws it, whose line swells towards the lower right, and a bent tail that ends in a point
// near the mouth of whoever speaks. Pure: numbers in, SVG out. src/kit/speaks.js lays it behind the words of a screen.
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

const WIDE = 22, BEND = 0.14; // the tail: px where it leaves the balloon; how far it bends, as a share of its length
/** The tail from [x, y] inside the balloon to its point. */
export function tail([rx, ry], [x, y]) {
    const dx = x - rx, dy = y - ry, far = Math.hypot(dx, dy) || 1, nx = -dy / far, ny = dx / far;
    const mx = rx + dx * 0.55 + nx * far * BEND, my = ry + dy * 0.55 + ny * far * BEND, beside = (cx, cy, by) => `${px(cx + nx * by)} ${px(cy + ny * by)}`;
    return `M${beside(rx, ry, WIDE / 2)}Q${beside(mx, my, WIDE * 0.28)} ${px(x)} ${px(y)}Q${beside(mx, my, -WIDE * 0.28)} ${beside(rx, ry, -WIDE / 2)}Z`;
}

/** Where the tail leaves a balloon for a mouth at [x, y] (measured from the balloon's upper left corner), and how far it reaches: a part of the way, never onto the face. */
const REACH = 0.62, LONGEST = 52, INSET = 34;
export function towards(wide, high, [x, y]) {
    const within = (v, size) => Math.max(Math.min(INSET, size / 2), Math.min(size - Math.min(INSET, size / 2), v)), root = [within(x + (x > wide / 2 ? -18 : 18), wide), within(y, high)];
    const edge = [Math.max(0, Math.min(wide, x)), Math.max(0, Math.min(high, y))], gap = Math.hypot(x - edge[0], y - edge[1]);
    if (gap < 12) return null; // the mouth is beside or behind it: no room for a tail
    const go = Math.min(gap * REACH, LONGEST) / gap;
    return { root, tip: [edge[0] + (x - edge[0]) * go, edge[1] + (y - edge[1]) * go] };
}

/** The whole balloon as SVG, drawn a little beyond its box. mouth: [x, y] from its upper left corner, or null for words that nobody says. line: px at the thin side; full: as in outline(). */
export function balloon(wide, high, { mouth = null, seed = 1, line = 1.7, full } = {}) {
    const way = mouth && towards(wide, high, mouth), shapes = [softly(outline(wide, high, seed, full)), ...(way ? [tail(way.root, way.tip)] : [])];
    const drawn = (fill, stroke) => shapes.map((d) => `<path d="${d}" fill="${fill}"${stroke ? ` stroke="${fill}" stroke-width="${stroke}" stroke-linejoin="round"` : ''}/>`).join('');
    return `<svg class="balloon" xmlns="http://www.w3.org/2000/svg" width="${wide}" height="${high}" aria-hidden="true"><g transform="translate(0.7 0.9)">${drawn(INK, (line + 0.7) * 2)}</g>${drawn(INK, line * 2)}${drawn(PAPER, 0)}</svg>`;
}
