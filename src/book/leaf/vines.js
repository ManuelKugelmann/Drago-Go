// The painted border of a page, after old handwritten books: stems that go from circle to circle and roll in at each of them, and slim ones that wind along an edge. Pure.
import { seeded } from '../../dragons/random.js';

const TAU = Math.PI * 2;
const GOLD = 0.7; // how many of the places beside a vine get a drop, if there is room
const TURNS = 1.5, HEART = 0.34; // how often a shoot rolls in, and how small it is then, as a share of its circle
const mix = (a, b, t) => a + (b - a) * t;

/** Circles along a line, each touching the one before, by turns on its left and its right side. */
function chainOn({ from, to, half, fill = 0.7, side = 1 }, chance) {
    const circles = [], long = Math.hypot(to[0] - from[0], to[1] - from[1]), [ux, uy] = [(to[0] - from[0]) / long, (to[1] - from[1]) / long];
    let r = half * fill;
    for (let at = r; at <= long - r; at += 0.5) {
        const off = (half - r) * side, x = from[0] + ux * at - uy * off, y = from[1] + uy * at + ux * off, before = circles.at(-1);
        if (before && Math.hypot(x - before.x, y - before.y) < before.r + r) continue;
        circles.push({ x, y, r, side });
        side = -side;
        r = half * fill * mix(0.82, 1.14, chance());
    }
    return circles;
}

/**
 * chains: [{ from, to: [x, y], half: how far it reaches to each side }], waves: [{ from, to, swing, beat: px from one bend to the next, long: of its leaves }];
 * keep: [{ left, top, right, bottom }] what stays free of leaves and drops.
 * -> { stems: [[[x, y, width]]], shoots: [{ points, x, y, r, whole }], leaves: [{ x, y, turn, long, kind, small }], blooms: [{ x, y, r }], drops: [{ x, y, r, turn }] }
 */
export function borderOf(width, height, { chains = [], waves = [], keep = [] }, seed) {
    const chance = seeded(seed), stems = [], shoots = [], leaves = [], blooms = [], drops = [], taken = [], along = [];
    const outside = (x, y, r) => x < r + 1 || y < r + 1 || x > width - r - 1 || y > height - r - 1 || keep.some((k) => x > k.left - r && x < k.right + r && y > k.top - r && y < k.bottom + r);
    const free = (x, y, r) => !outside(x, y, r) && taken.every((o) => Math.hypot(o.x - x, o.y - y) > o.r + r) && along.every(([px, py]) => Math.hypot(px - x, py - y) > r + 1.5);

    for (const chain of chains) {
        const circles = chainOn(chain, chance), joints = circles.slice(1).map((c, n) => { const a = circles[n], t = a.r / (a.r + c.r); return [mix(a.x, c.x, t), mix(a.y, c.y, t)]; });
        circles.forEach((c) => taken.push({ x: c.x, y: c.y, r: c.r + 0.5 }));
        circles.forEach((c, n) => {
            const way = c.side, angle = ([x, y]) => Math.atan2(y - c.y, x - c.x), end0 = joints[n], from0 = joints[n - 1];
            const start = from0 ? angle(from0) : angle(end0) - way * Math.PI, end = end0 ? angle(end0) : start + way * Math.PI;
            const turn = (((end - start) * way) % TAU + TAU) % TAU, at = (a, r = c.r) => [c.x + Math.cos(a) * r, c.y + Math.sin(a) * r];
            stems.push(Array.from({ length: 27 }, (_, k) => at(start + way * turn * k / 26)));
            const points = Array.from({ length: 71 }, (_, k) => { const t = k / 70; return [...at(end + way * TAU * TURNS * t, c.r * mix(1, HEART, t ** 0.62)), 1 - t * 0.55]; });
            shoots.push({ points, x: c.x, y: c.y, r: c.r * HEART * 1.3, whole: c.r });
            for (const share of [0.1, 0.28, 0.46, 0.64, 0.82]) {
                const a = start + way * turn * share, long = Math.min(c.r * 0.74, 19) * mix(0.8, 1.15, chance()), [x, y] = at(a), lean = a + way * 0.55, mid = [x + Math.cos(lean) * long * 0.72, y + Math.sin(lean) * long * 0.72];
                if (!free(...mid, long * 0.34)) continue;
                leaves.push({ x, y, turn: lean, long, kind: Math.floor(chance() * 8) });
                taken.push({ x: mid[0], y: mid[1], r: long * 0.42 });
            }
            for (const share of [0.2, 0.36, 0.52]) {
                const p = points[Math.round(share * 70)], a = Math.atan2(p[1] - c.y, p[0] - c.x);
                leaves.push({ x: p[0], y: p[1], turn: a + way * 0.8, long: c.r * 0.34, kind: Math.floor(chance() * 8), small: true });
            }
        });
    }

    for (const { from, to, swing, beat, long, blossom = 4, leafless = false } of waves) {
        const far = Math.hypot(to[0] - from[0], to[1] - from[1]), turn = Math.atan2(to[1] - from[1], to[0] - from[0]), bends = Math.max(1, Math.round(far / beat)), k = Math.PI * bends / far;
        const at = (s) => { const off = Math.sin(s * k) * swing * Math.min(1, s / beat, (far - s) / beat + 0.2); return [from[0] + Math.cos(turn) * s - Math.sin(turn) * off, from[1] + Math.sin(turn) * s + Math.cos(turn) * off]; };
        const points = Array.from({ length: Math.ceil(far / 3) + 1 }, (_, n) => at(Math.min(far, n * 3)));
        stems.push(points);
        along.push(...points);
        if (leafless) continue;
        for (let n = 0; n < bends; n++) {
            const s = (n + 0.5) * far / bends, side = n % 2 ? 1 : -1; // where it bends: a twig goes to the hollow side
            const p = at(s), out = turn - side * Math.PI / 2, tip = [p[0] + Math.cos(out) * long * 0.62, p[1] + Math.sin(out) * long * 0.62];
            if (n % blossom === 2 && free(...tip, long * 0.4)) {
                stems.push([[...p, 0.6], [(p[0] + tip[0]) / 2 + Math.cos(turn) * 2, (p[1] + tip[1]) / 2 + Math.sin(turn) * 2, 0.6], [...tip, 0.5]]);
                blooms.push({ x: tip[0], y: tip[1], r: long * 0.42 });
                taken.push({ x: tip[0], y: tip[1], r: long * 0.46 });
            }
            for (const [ahead, lean, much] of [[-0.3, 0.75, 1], [0.12, 0.6, 0.9], [0.34, -0.7, 0.72]]) {
                const [x, y] = at(s + ahead * far / bends), a = turn - side * lean, size = long * much * mix(0.85, 1.1, chance()), mid = [x + Math.cos(a) * size * 0.72, y + Math.sin(a) * size * 0.72];
                if (outside(...mid, size * 0.3) || taken.some((o) => Math.hypot(o.x - mid[0], o.y - mid[1]) < o.r + size * 0.28)) continue;
                leaves.push({ x, y, turn: a, long: size, kind: Math.floor(chance() * 8) });
                taken.push({ x: mid[0], y: mid[1], r: size * 0.36 });
            }
        }
    }
    // drops of gold beside the vines, not all over the page
    const beside = [...along.filter((_, n) => n % 5 === 0), ...taken.map(({ x, y, r }) => [x, y, r])];
    for (const [px, py, r = 0] of beside) {
        if (chance() > GOLD) continue;
        const a = chance() * TAU, own = mix(1.4, 2.3, chance()), far = r + own + 5 + chance() * 5, x = px + Math.cos(a) * far, y = py + Math.sin(a) * far;
        if (free(x, y, own + 3.4)) { drops.push({ x, y, r: own, turn: chance() * TAU }); taken.push({ x, y, r: own + 14 }); }
    }
    return { stems, shoots, leaves, blooms, drops };
}
