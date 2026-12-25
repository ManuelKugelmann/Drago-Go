// Large houses with a flat roof are small castles: battlements along the edge, turrets with pointed roofs and pennants at the corners. Pure.
import { shade, shadeOf } from './light.js';
import { GABLE, HEWN } from './marks.js';
import { distanceToLine } from '../tiles/ask.js';
import { inside, signedArea, widened } from './rings.js';
import { TOWER_ROOFS, towerRoof } from './roof.js';
import { SURFACE, WINDOW_M } from './surfaces.js';

/** The wall that runs along the edge of the roof, and the merlons on it: metres. It stands out of the house a little and begins below the edge. */
const PARAPET = { out: 0.3, deep: 0.65, below: 0.7, high: 0.8 }, MERLON = { every: 4, share: 0.5, high: 1, most: 100 };
/** Every merlon has a stone on top like a little roof: how far it stands out, how high it is. No two are quite the same, and so many of them have crumbled. */
const CAP = { out: 0.1, high: 0.38 }, STONE = [0.90, 0.85, 0.75], CRUMBLED = 0.07;
/** Turrets stand at corners that point outwards, so far from each other at least; the first one is the highest. */
const TURRET = { sides: 8, least: 1.5, most: 3, share: 0.055, apart: 9, above: 2.6, first: 3.4, roof: 2.5, eaves: 1.18, from: 300 };
/** In the middle of a wide roof stands a keep: so many windows wide and high, where there is room for it and a walk around it. */
const KEEP = { least: 2, most: 5, high: 2, walk: 5, looks: 12, roof: 0.75 };
const PENNANT = { pole: 2.2, long: 2, high: 0.9 };
const POLE = [0.36, 0.26, 0.18], CLOTHS = [[0.93, 0.36, 0.27], [0.98, 0.78, 0.28], [0.36, 0.62, 0.86], [0.55, 0.40, 0.72]];

/** An upright wall of rough stone or plaster from a to b, without windows; the outside is on the right. */
function face(builder, a, b, low, high, wall, bright = 1) {
    const dx = b[0] - a[0], dy = b[1] - a[1], long = Math.hypot(dx, dy);
    if (long < 0.01) return;
    const light = shade(dy / long, -dx / long, 0) * bright, color = wall.map((part) => part * light), first = builder.count;
    builder.vertex(a[0], a[1], low, 0, low, ...color);
    builder.vertex(b[0], b[1], low, long, low, ...color);
    builder.vertex(b[0], b[1], high, long, high, ...color);
    builder.vertex(a[0], a[1], high, 0, high, ...color);
    builder.triangle(first, first + 1, first + 2);
    builder.triangle(first, first + 2, first + 3);
}

/** A level quadrilateral that faces up; its stones lie along the first edge. */
function level(builder, corners, z, wall) {
    const light = shade(0, 0, 1) * 1.04, first = builder.count, [[ax, ay], [bx, by]] = corners, long = Math.hypot(bx - ax, by - ay) || 1, along = [(bx - ax) / long, (by - ay) / long];
    for (const [x, y] of corners) builder.vertex(x, y, z, (x - ax) * along[0] + (y - ay) * along[1], (y - ay) * along[0] - (x - ax) * along[1], ...wall.map((part) => part * light));
    builder.triangle(first, first + 1, first + 2);
    builder.triangle(first, first + 2, first + 3);
}

/** A number between 0 and 1 that is always the same for the same place. */
const chance = (x, y, n) => { const v = Math.sin(x * 12.99 + y * 78.23 + n * 37.7) * 4375.85; return v - Math.floor(v); };

/** Battlements are of hewn stone, whatever the house is made of, with a touch of its colour. */
const stoneOf = (wall) => wall.map((part, n) => part * 0.35 + STONE[n] * 0.65);

/** The stone on top of a merlon: four slopes up to a short ridge. corners: outside from left to right, then back inside. */
function cap(builder, [a, b, c, d], low, high, tone) {
    const middle = (p, q, share) => [p[0] + (q[0] - p[0]) * share, p[1] + (q[1] - p[1]) * share], left = middle(a, d, 0.5), right = middle(b, c, 0.5);
    const from = [...middle(left, right, 0.22), high], to = [...middle(left, right, 0.78), high], [p, q, r, s] = [a, b, c, d].map((corner) => [...corner, low]);
    for (const slope of [[p, q, to, from], [r, s, from, to], [q, r, to], [s, p, from]]) {
        const light = shadeOf(slope), long = Math.hypot(slope[1][0] - slope[0][0], slope[1][1] - slope[0][1]), first = builder.count;
        slope.forEach(([x, y, z], i) => builder.vertex(x, y, z, i === 1 || i === 2 ? long : 0, z > low ? 0.38 : 0.06, ...tone.map((part) => part * light)));
        for (let i = 2; i < slope.length; i++) builder.triangle(first, first + i - 1, first + i);
    }
}

/** wall: the colour of its stones. */
function battlements(builder, ring, lid, wall, step) {
    const outer = widened(ring, PARAPET.out), inner = widened(ring, PARAPET.out - PARAPET.deep), top = lid + PARAPET.high, stone = wall.map((part) => part * 1.12);
    ring.forEach((_, i) => {
        const k = (i + 1) % ring.length, [a, b, c, d] = [outer[i], outer[k], inner[k], inner[i]], long = Math.hypot(b[0] - a[0], b[1] - a[1]);
        if (long < 0.3) return;
        face(builder, a, b, lid - PARAPET.below, top, wall, 1.05);
        face(builder, c, d, lid, top, wall, 0.86);
        // the top is worn pale
        level(builder, [a, b, c, d], top, stone);
        const count = Math.floor((long - 1) / step), at = (from, to, t) => [from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t];
        for (let n = 0; n < count; n++) {
            const own = (what) => chance(a[0] + n, a[1], what), crumbled = own(1) < CRUMBLED, high = top + MERLON.high * (crumbled ? 0.4 : 0.9 + 0.24 * own(2));
            const middle = (n + 0.5) / count, half = ((step * MERLON.share) / 2 / long) * (0.86 + 0.26 * own(3)), point = (along, across) => at(at(a, b, along), at(d, c, along), across);
            const block = (out) => { const wide = half + out / long, deep = out / PARAPET.deep; return [point(middle - wide, -deep), point(middle + wide, -deep), point(middle + wide, 1 + deep), point(middle - wide, 1 + deep)]; };
            const corners = block(0);
            for (let side = 0; side < 4; side++) face(builder, corners[side], corners[(side + 1) % 4], top, high, wall, side === 2 ? 0.86 : 1.05);
            if (crumbled) level(builder, corners, high, stone);
            else cap(builder, block(CAP.out), high, high + CAP.high, stone);
        }
    });
}

/** Corners that point outwards, the sharpest and farthest from each other first. */
function corners(ring, many) {
    const sharp = ring.filter((p, i) => {
        const a = ring[(i + ring.length - 1) % ring.length], b = ring[(i + 1) % ring.length], turn = (p[0] - a[0]) * (b[1] - p[1]) - (p[1] - a[1]) * (b[0] - p[0]);
        return turn > 0.6 * Math.hypot(p[0] - a[0], p[1] - a[1]) * Math.hypot(b[0] - p[0], b[1] - p[1]);
    });
    const chosen = [];
    while (sharp.length && chosen.length < many) {
        const room = (p) => (chosen.length ? Math.min(...chosen.map((q) => Math.hypot(p[0] - q[0], p[1] - q[1]))) : p[1] * 0.6 - p[0]);
        const next = sharp.reduce((a, b) => (room(b) > room(a) ? b : a));
        if (chosen.length && room(next) < TURRET.apart) break;
        chosen.push(next);
        sharp.splice(sharp.indexOf(next), 1);
    }
    return chosen;
}

function turret(builder, [x, y], radius, high, { wall, facade, roof, trim }, tall) {
    const ring = (r) => Array.from({ length: TURRET.sides }, (_, i) => { const turn = ((i + 0.5) / TURRET.sides) * Math.PI * 2; return [x + Math.cos(turn) * r, y + Math.sin(turn) * r]; });
    const foot = ring(radius), wide = ring(radius * TURRET.eaves), top = high + TURRET.above + (tall ? TURRET.first : 0), rise = radius * TURRET.roof;
    builder.paint(facade);
    builder.mark(trim, 0, GABLE, 0);
    // from the ground up, and a wider band of stone under the roof
    foot.forEach((p, i) => face(builder, p, foot[(i + 1) % foot.length], 0, top, wall));
    builder.mark(trim, HEWN, GABLE, 0);
    wide.forEach((p, i) => face(builder, p, wide[(i + 1) % wide.length], top - 0.9, top, stoneOf(wall), 1.06));
    towerRoof(builder, wide, TOWER_ROOFS.spire, top, rise, roof, SURFACE.shingles);
    pennant(builder, [x, y], top + rise, trim);
}

/** A pole with a pennant, seen from both sides. */
function pennant(builder, [x, y], tip, trim) {
    const cloth = CLOTHS[trim % CLOTHS.length], first = builder.count;
    builder.paint(SURFACE.plain);
    for (const [px, pz] of [[-0.07, tip - 0.3], [0.07, tip - 0.3], [0.07, tip + PENNANT.pole], [-0.07, tip + PENNANT.pole]]) builder.vertex(x + px, y, pz, 0, 0, ...POLE);
    const seen = (a, b, c) => { builder.triangle(a, b, c); builder.triangle(a, c, b); };
    seen(first, first + 1, first + 2);
    seen(first, first + 2, first + 3);
    const at = builder.count;
    for (const [px, pz] of [[0, tip + PENNANT.pole - PENNANT.high], [PENNANT.long, tip + PENNANT.pole - PENNANT.high / 2], [0, tip + PENNANT.pole]]) builder.vertex(x + px, y + px * 0.25, pz, 0, 0, ...cloth);
    seen(at, at + 1, at + 2);
}

/** The place on the roof farthest from its edges. -> { at, room: metres to the nearest edge } */
function middleOf(rings) {
    const xs = rings[0].map((p) => p[0]), ys = rings[0].map((p) => p[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), wide = Math.max(...xs) - x0, deep = Math.max(...ys) - y0;
    let best = { at: null, room: 0 };
    for (let i = 1; i < KEEP.looks; i++) {
        for (let k = 1; k < KEEP.looks; k++) {
            const at = [x0 + (wide * i) / KEEP.looks, y0 + (deep * k) / KEEP.looks];
            if (!inside(...at, rings[0]) || rings.slice(1).some((yard) => inside(...at, yard))) continue;
            const room = Math.min(...rings.map((ring) => distanceToLine(...at, [...ring, ring[0]])));
            if (room > best.room) best = { at, room };
        }
    }
    return best;
}

/** along: the direction of the longest wall. */
function keep(builder, rings, lid, { wall, facade, trim, roof }, [ax, ay]) {
    const { at, room } = middleOf(rings), windows = Math.min(KEEP.most, Math.floor(((room - KEEP.walk) * 1.4) / WINDOW_M));
    if (windows < KEEP.least) return null;
    const half = (windows * WINDOW_M) / 2, top = lid + KEEP.high * WINDOW_M, square = (r) => [[-r, -r], [r, -r], [r, r], [-r, r]].map(([u, v]) => [at[0] + u * ax - v * ay, at[1] + u * ay + v * ax]);
    const ring = square(half);
    builder.paint(facade);
    ring.forEach((a, i) => {
        const b = ring[(i + 1) % 4], light = shade((b[1] - a[1]) / (half * 2), (a[0] - b[0]) / (half * 2), 0), color = wall.map((part) => part * light), first = builder.count;
        for (const [p, u, v] of [[a, 0, 1], [b, windows, 1], [b, windows, 1 + KEEP.high], [a, 0, 1 + KEEP.high]]) {
            builder.mark(trim, u, windows, 1 + KEEP.high);
            builder.vertex(p[0], p[1], lid + (v - 1) * WINDOW_M, u * WINDOW_M, v * WINDOW_M, ...color);
        }
        builder.triangle(first, first + 1, first + 2);
        builder.triangle(first, first + 2, first + 3);
    });
    towerRoof(builder, square(half + 0.8), TOWER_ROOFS.spire, top, half * 2 * KEEP.roof, roof, SURFACE.shingles);
    pennant(builder, at, top + half * 2 * KEEP.roof, trim);
    return { at, room: half * 1.3 };
}

/**
 * rings: the outline of the house, anticlockwise, and its yards, clockwise; lid: how high its flat roof is; look: { wall, facade, trim, roof: the colour of the pointed ones }; along: the direction
 * of its longest wall. -> what stands on the roof now: [{ at: [x, y], room: metres around it }]
 */
export function fortify(builder, rings, lid, look, along) {
    const [outline] = rings, area = signedArea(outline), round = rings.reduce((sum, ring) => sum + ring.reduce((part, p, i) => part + Math.hypot(ring[(i + 1) % ring.length][0] - p[0], ring[(i + 1) % ring.length][1] - p[1]), 0), 0);
    builder.paint(look.facade);
    builder.mark(look.trim, HEWN, GABLE, 0);
    // a very long wall has wider ones
    const step = Math.max(MERLON.every, round / MERLON.most);
    for (const ring of rings) battlements(builder, ring, lid, stoneOf(look.wall), step);
    if (area < TURRET.from) return [];
    const radius = Math.min(TURRET.most, Math.max(TURRET.least, Math.sqrt(area) * TURRET.share));
    const angles = corners(outline, area > 1500 ? 6 : 4);
    angles.forEach((corner, i) => turret(builder, corner, radius * (i ? 1 : 1.2), lid, look, !i));
    const middle = keep(builder, rings, lid, look, along);
    return [...angles.map((corner) => ({ at: corner, room: radius * 1.5 })), ...(middle ? [middle] : [])];
}
