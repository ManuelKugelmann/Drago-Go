// What breaks the straight edges of a house: tiles that hang over the eaves and the gables, a row of them on the ridge, the gutters, boards and pipes under them (gutters.js),
// moss, grass at its foot and ivy on a wall. Painted strips (public/art/map/edges.webp), a mesh of their own that is drawn near the child only. Pure.
import { EDGINGS, ROWS, strips } from './edge-strips.js';
import { addGutter, addPipe, addValley, addVergeBoard } from './gutters.js';
import { shade } from './light.js';

/** How far, in metres on the ground, tiles hang over the wall and reach up the roof; the same at a gable; half the width of a ridge. */
const EAVES = { over: 0.55, on: 0.3 }, VERGE = { over: 0.32, on: 0.22 }, RIDGE_M = 0.34;
const MOSS = { from: 1.15, to: 0.42 }, GRASS = { high: 0.75, off: 0.25, lean: 0.12 }, IVY = { high: 3.4, wide: 5.5, off: 0.09 };
/** So flat an angle between two parts of a roof is none; so low is the edge of a roof. */
const SAME = 0.985, LOW_M = 0.02;
/** A shorter gutter has no pipe. */
const PIPE_FROM_M = 3.5;
/** A shorter line gets no strip. */
const SHORT_M = 0.4;

const key = ([x, y, z]) => `${Math.round(x * 50)}:${Math.round(y * 50)}:${Math.round(z * 50)}`;
const minus = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a) => { const long = Math.hypot(...a) || 1; return a.map((part) => part / long); };

/**
 * The lines of a roof (skeletonRoof.js). -> { eaves: [{ a, b, up }], verges: [{ a, b, up, out }], ridges: [{ a, b, up: [of both sides], down: [the way down each side] }], valleys: the same, there the way goes up };
 * up: the direction a side of the roof faces, out: away from the gable. Lines within a side are left out.
 */
export function roofLines(triangles) {
    const edges = new Map();
    for (const { kind, points } of triangles) {
        let up = unit(cross(minus(points[1], points[0]), minus(points[2], points[0])));
        if (up[2] < 0) up = up.map((part) => -part);
        points.forEach((a, i) => {
            const b = points[(i + 1) % 3], third = points[(i + 2) % 3], [ka, kb] = [key(a), key(b)], name = ka < kb ? `${ka}|${kb}` : `${kb}|${ka}`;
            if (ka === kb) return;
            if (!edges.has(name)) edges.set(name, []);
            edges.get(name).push({ kind, a, b, third, up });
        });
    }
    const lines = { eaves: [], verges: [], ridges: [], valleys: [] };
    for (const sides of edges.values()) {
        if (Math.hypot(...minus(sides[0].b, sides[0].a)) < SHORT_M) continue;
        const slopes = sides.filter((one) => one.kind === 'slope');
        if (!slopes.length) continue;
        const [{ a, b, up, third }, other] = slopes, low = a[2] < LOW_M && b[2] < LOW_M;
        if (sides.length === 1 && low) lines.eaves.push({ a, b, up });
        else if (sides.length === 2 && !other && sides.some((one) => one.kind === 'gable') && !low) {
            const [dx, dy] = unit([b[0] - a[0], b[1] - a[1], 0]), side = Math.sign((third[0] - a[0]) * dy - (third[1] - a[1]) * dx) || 1;
            lines.verges.push({ a, b, up, out: [-dy * side, dx * side] });
        } else if (other && dot(up, other.up) < SAME && Math.abs(dot(up, minus(other.third, a))) > LOW_M) {
            const along = unit(minus(b, a)), down = slopes.map((one) => { const way = minus(one.third, a), on = dot(way, along); return unit(way.map((part, i) => part - along[i] * on)); });
            (dot(up, minus(other.third, a)) < 0 ? lines.ridges : lines.valleys).push({ a, b, up: slopes.map((one) => one.up), down });
        }
    }
    return lines;
}

/**
 * Adds the strips of one house. outline: its walls, the outside to the right of the way round; roof: { triangles, lid: how high the walls are }, or null when it
 * is flat; tone: the colour of its tiles; wall: how high its walls are, 0 when it stands on another part; floor: [x, y] the place it stands at; pick: its number; tight(a, b, out): whether there is no room for a gutter before a wall.
 */
export function addEdging(builder, { outline, roof, tone, wall, floor, pick, tight = () => false }, stand) {
    const strip = strips(builder, stand), at = (i) => ((pick >>> 3) % 7) * 1.3 + i * 2.7;
    const lit = (color, light) => color.map((part) => part * light), own = (light) => [0.5 * light, 0.5 * light, 0.5 * light];
    if (roof) {
        const { lid } = roof, { eaves, verges, ridges, valleys } = roofLines(roof.triangles), corners = new Map();
        // which way the tiles hang over at a corner: over both walls, or at the end of a gable a little beyond it
        for (const { a, b, up } of eaves) {
            const [ox, oy] = unit([up[0], up[1], 0]), long = Math.hypot(b[0] - a[0], b[1] - a[1]);
            for (const [p, q] of [[a, b], [b, a]]) {
                const all = corners.get(key(p)) ?? [];
                all.push({ out: [ox, oy], away: [(p[0] - q[0]) / long, (p[1] - q[1]) / long] });
                corners.set(key(p), all);
            }
        }
        const over = (p, out, by = EAVES.over) => {
            const [one, two] = corners.get(key(p));
            if (!two) return [out[0] * by + one.away[0] * VERGE.over, out[1] * by + one.away[1] * VERGE.over];
            const wide = Math.max(0.5, 1 + one.out[0] * two.out[0] + one.out[1] * two.out[1]);
            return [0, 1].map((k) => ((one.out[k] + two.out[k]) / wide) * by);
        };
        const mossy = pick % 7 === 0;
        eaves.forEach(({ a, b, up }, i) => {
            const out = unit([up[0], up[1], 0]), steep = Math.hypot(up[0], up[1]) / Math.max(0.05, up[2]), long = Math.hypot(b[0] - a[0], b[1] - a[1]);
            const inner = (p, on) => [p[0] - out[0] * on, p[1] - out[1] * on, lid + on * steep], outer = (p) => { const [x, y] = over(p, out); return [p[0] + x, p[1] + y, lid - (x * out[0] + y * out[1]) * steep]; };
            strip('eaves', [inner(a, EAVES.on), inner(b, EAVES.on)], [outer(a), outer(b)], long, at(i), lit(tone, shade(...up)), floor);
            const low = lid - EAVES.over * steep, beside = (p, by, z) => { const [x, y] = over(p, out, by); return [p[0] + x, p[1] + y, z]; };
            const open = !tight(a, b, out);
            if (open) addGutter(strip, [a, b], out, { low, long, at: at(i), pick, floor }, beside);
            if (open && wall && long > PIPE_FROM_M && (i === 0 || ((pick >>> (i % 11)) & 1))) addPipe(strip, a, unit([b[0] - a[0], b[1] - a[1], 0]), out, { low, at: at(i), pick, floor });
            if (mossy && long > 4 && i % 2 === 0) strip('moss', [inner(a, MOSS.from), inner(b, MOSS.from)], [inner(a, MOSS.to), inner(b, MOSS.to)], long, at(i), own(0.92 * shade(...up)), floor);
        });
        verges.forEach(({ a, b, up, out }, i) => {
            const beside = (p, by) => [p[0] + out[0] * by, p[1] + out[1] * by, lid + p[2] + 0.03];
            addVergeBoard(strip, a[2] < b[2] ? [a, b] : [b, a], out, { lid, at: at(i), pick, tone, floor });
            strip('gable', [beside(a, -VERGE.on), beside(b, -VERGE.on)], [beside(a, VERGE.over), beside(b, VERGE.over)], Math.hypot(...minus(b, a)), at(i), lit(tone, 1.04 * shade(...up)), floor);
        });
        valleys.forEach(({ a, b, up, down }, i) => addValley(strip, [a, b], up, down, { lid, at: at(i), pick, floor }));
        ridges.forEach(({ a, b, up, down }, i) => {
            const long = Math.hypot(...minus(b, a)), { row, from, to, metres } = EDGINGS.ridge, middle = (from + to) / 2;
            down.forEach((way, side) => {
                const first = builder.count, color = lit(tone, 1.08 * shade(...up[side])), low = (p) => [p[0] + way[0] * RIDGE_M, p[1] + way[1] * RIDGE_M, lid + p[2] + way[2] * RIDGE_M + 0.05], high = (p) => [p[0], p[1], lid + p[2] + 0.12];
                [[high(a), 0, middle], [high(b), long, middle], [low(b), long, side ? to : from], [low(a), 0, side ? to : from]].forEach(([p, far, share]) => { stand(...floor); builder.vertex(...p, (at(i) + far) / metres, 1 - (row + share) / ROWS, ...color); });
                builder.triangle(first, first + 1, first + 2);
                builder.triangle(first, first + 2, first + 3);
            });
        });
    }
    if (!wall) return;
    const climbs = pick % 6 === 0 && wall > 4 ? (pick >>> 6) % outline.length : -1;
    outline.forEach((a, i) => {
        const b = outline[(i + 1) % outline.length], long = Math.hypot(b[0] - a[0], b[1] - a[1]);
        if (long < 1.5) return;
        const [dx, dy] = [(b[0] - a[0]) / long, (b[1] - a[1]) / long], point = (along, off, z) => [a[0] + dx * along + dy * off, a[1] + dy * along - dx * off, z], light = shade(dy, -dx, 0);
        if (((pick >>> (i % 12)) & 3) !== 0) strip('grass', [point(0, GRASS.off + GRASS.lean, GRASS.high), point(long, GRASS.off + GRASS.lean, GRASS.high)], [point(0, GRASS.off, 0), point(long, GRASS.off, 0)], long, at(i), own(1.65 * Math.max(0.9, light)));
        if (i === climbs) {
            const wide = Math.min(long, IVY.wide), high = Math.min(IVY.high, wall * 0.75);
            strip('ivy', [point(0, IVY.off, high), point(wide, IVY.off, high)], [point(0, IVY.off, 0), point(wide, IVY.off, 0)], wide, at(i) * 3, own(1.25 * light), floor);
        }
    });
}
