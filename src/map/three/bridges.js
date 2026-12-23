// Bridges over water: a stone arch with a parapet on either side, a little higher than it would be, so its arches are seen. Pure.
import { distanceToLine, inPolygon } from '../tiles/ask.js';
import { curved } from './bends.js';
import { shade } from './light.js';
import { GABLE } from './marks.js';
import { STREAM_M, WAY_M } from './scale.js';
import { SURFACE } from './surfaces.js';

/** So long is a bridge that is built, in metres; railways and the longest ones stay flat. */
const LONG = [5, 170];
/** It rises by so much of its length and a little more, up to the last number; it is made of stretches so long. */
const RISE = { share: 0.11, more: 0.9, most: 4.6 }, STEP_M = 3;
/** Within so many metres a bridge that was cut by the edge of the map piece is at its full height. */
const RAMP_M = 24;
const PARAPET = { wide: 0.55, high: 1.05, over: 0.5 }, DECK_M = 0.1;
/** An arch is about so wide with the pillar beside it, so much of that is open; so much stone is left above it. */
const ARCH = { every: 9, open: 0.7, above: 0.55, ring: 0.5, steps: 8, out: 0.05 };
const STONE = [0.86, 0.80, 0.70], RING = [0.97, 0.92, 0.82], DARK = [0.13, 0.22, 0.28], ROAD = [0.85, 0.78, 0.61], EARTH = [0.73, 0.54, 0.33];
const EARTHY = new Set(['path', 'track', 'pier']);

const lengthOf = (line) => line.reduce((sum, p, i) => (i ? sum + Math.hypot(p[0] - line[i - 1][0], p[1] - line[i - 1][1]) : 0), 0);
/** The point after so many metres, and the direction there: [x, y, dx, dy]. */
function pointAt(line, metres) {
    for (let i = 1, rest = metres; i < line.length; i++) {
        const [ax, ay] = line[i - 1], dx = line[i][0] - ax, dy = line[i][1] - ay, long = Math.hypot(dx, dy);
        if ((rest <= long || i === line.length - 1) && long > 0) return [ax + (dx / long) * rest, ay + (dy / long) * rest, dx / long, dy / long];
        rest -= long;
    }
    return [...line[0], 1, 0];
}

/** The part of a line within the piece of the map, and whether it was cut at its beginning and at its end. */
function within(line, [x0, y0, x1, y1]) {
    const inside = ([x, y]) => x >= x0 && y >= y0 && x < x1 && y < y1;
    const out = [], cut = [false, false];
    for (let i = 0; i < line.length; i++) {
        if (inside(line[i])) { out.push(line[i]); continue; }
        // where the stretch to the neighbour inside meets the edge
        const other = [line[i + 1], line[i - 1]].findIndex((p) => p && inside(p));
        if (other < 0) continue;
        const [px, py] = line[i], [qx, qy] = other ? line[i - 1] : line[i + 1];
        const share = Math.min(1, ...[[px, qx, x0, x1], [py, qy, y0, y1]].map(([p, q, low, high]) => (p < low ? (low - q) / (p - q) : p > high ? (high - q) / (p - q) : 1)));
        out.push([qx + (px - qx) * share, qy + (py - qy) * share]);
        cut[other ? 1 : 0] = true;
        if (other) break;
    }
    return { line: out, cut };
}

/** things: of one piece; piece: its edges. -> [{ line, width, kind, cut: [at its beginning, at its end] the bridge goes on in the next piece }], each only once and only over water */
export function bridgesOf(things, piece) {
    const lakes = things.filter((one) => one.layer === 'water' && one.kind === 'area'), streams = things.filter((one) => one.layer === 'waterway' && one.kind === 'line' && one.props.brunnel !== 'tunnel');
    const wet = (x, y) => lakes.some((one) => one.parts.some((rings) => inPolygon(x, y, rings))) || streams.some((one) => one.parts.some((line) => distanceToLine(x, y, line) < (STREAM_M[one.class] ?? 2) / 2));
    const found = [];
    for (const { layer, kind, class: type, props, parts } of things) {
        if (layer !== 'transportation' || kind !== 'line' || props.brunnel !== 'bridge' || !WAY_M[type] || type === 'rail' || type === 'transit') continue;
        for (const whole of parts) {
            const { line: part, cut } = within(whole, piece), long = lengthOf(part);
            if (part.length < 2 || long < (cut[0] || cut[1] ? 1 : LONG[0]) || long > LONG[1]) continue;
            // of a bridge that goes on in the next piece the water may lie there
            const all = lengthOf(whole);
            if (!Array.from({ length: Math.ceil(all / 2) + 1 }, (_, i) => pointAt(whole, Math.min(all, i * 2))).some(([px, py]) => wet(px, py))) continue;
            found.push({ line: part, width: WAY_M[type] + 0.7, kind: type, long, cut });
        }
    }
    // a footway beside a road is part of the bridge of the road
    found.sort((a, b) => b.width - a.width || b.long - a.long);
    const kept = [];
    for (const one of found) {
        const [mx, my] = pointAt(one.line, one.long / 2);
        if (!kept.some((other) => distanceToLine(mx, my, other.line) < (one.width + other.width) / 2 + 0.4)) kept.push(one);
    }
    return kept.map(({ line, width, kind, cut }) => ({ line, width, kind, cut }));
}

/** How a bridge runs and rises. -> { middle: its line, long, half: of its width, box: [x0, y0, x1, y1] around it, high(share of its length): the deck over the land there } */
export function shapeOf({ line, width, cut = [false, false] }) {
    const middle = curved(line, width), long = lengthOf(middle);
    // where it goes on in the next piece it has its full height, so both parts meet
    const parted = cut[0] || cut[1], rise = parted ? RISE.most : Math.min(RISE.most, long * RISE.share + RISE.more), ramp = parted ? Math.min(long, RAMP_M) : long / 2;
    const climbed = (metres) => 1 - Math.max(0, 1 - metres / ramp) ** 2.4;
    const high = (share) => DECK_M + rise * Math.min(cut[0] ? 1 : climbed(share * long), cut[1] ? 1 : climbed((1 - share) * long));
    const half = width / 2, xs = middle.map(([x]) => x), ys = middle.map(([, y]) => y);
    return { middle, long, half, box: [Math.min(...xs) - half, Math.min(...ys) - half, Math.max(...xs) + half, Math.max(...ys) + half], high };
}

/** How high over the land one stands at a place: on the deck of one of these bridges (shapeOf), or 0. */
export function deckAt(shapes, x, y) {
    for (const { middle, long, half, box, high } of shapes) {
        if (x < box[0] || y < box[1] || x > box[2] || y > box[3]) continue;
        for (let i = 1, before = 0; i < middle.length; i++) {
            const [ax, ay] = middle[i - 1], dx = middle[i][0] - ax, dy = middle[i][1] - ay, part = Math.hypot(dx, dy), on = part && ((x - ax) * dx + (y - ay) * dy) / part;
            if (on >= 0 && on <= part && Math.abs((x - ax) * dy - (y - ay) * dx) <= half * part) return high((before + on) / long);
            before += part;
        }
    }
    return 0;
}

/** Adds a bridge to a builder with colours, surfaces and marks. stand(x, y) is called for every vertex: the land there is its floor. */
export function addBridge(builder, bridge, stand) {
    const { width, kind } = bridge, { middle, long, half, high } = shapeOf(bridge), count = Math.max(4, Math.ceil(long / STEP_M));
    const at = (metres, off) => { const [x, y, dx, dy] = pointAt(middle, metres); return [x + dy * off, y - dx * off, x, y]; }; // off: to the right
    const point = ([x, y, sx, sy], z, u, v, color) => { stand(sx, sy); return builder.vertex(x, y, z, u, v, ...color); };
    const quad = (corners) => { const [a, b, c, d] = corners.map((one) => point(...one)); builder.triangle(a, b, c); builder.triangle(a, c, d); };
    const lit = (color, light) => color.map((part) => part * light), up = shade(0, 0, 1);

    builder.mark(0, 0, GABLE, 0);
    for (let i = 0; i < count; i++) {
        const s = i / count, t = (i + 1) / count, a = s * long, b = t * long, za = high(s), zb = high(t);
        builder.paint(EARTHY.has(kind) ? SURFACE.gravel : SURFACE.paving);
        const road = lit(EARTHY.has(kind) ? EARTH : ROAD, up);
        quad([[at(a, half), za, a, width, road], [at(b, half), zb, b, width, road], [at(b, -half), zb, b, 0, road], [at(a, -half), za, a, 0, road]]);
        for (const side of [1, -1]) {
            const [, , dx, dy] = pointAt(middle, (a + b) / 2), out = side * (half + PARAPET.wide), inner = side * half, wall = lit(STONE, shade(dy * side, -dx * side, 0)), back = lit(STONE, shade(-dy * side, dx * side, 0) * 0.92);
            const face = (corners) => quad(side > 0 ? corners : corners.reverse()), top = PARAPET.high;
            builder.paint(SURFACE.masonry);
            face([[at(a, out), 0, a, 0, wall], [at(b, out), 0, b, 0, wall], [at(b, out), zb + top, b, zb + top, wall], [at(a, out), za + top, a, za + top, wall]]);
            face([[at(b, inner), zb, b, 0, back], [at(a, inner), za, a, 0, back], [at(a, inner), za + top, a, top, back], [at(b, inner), zb + top, b, top, back]]);
            builder.paint(SURFACE.plain);
            const cap = lit(RING, up);
            face([[at(a, out + side * 0.08), za + top, a, 0, cap], [at(b, out + side * 0.08), zb + top, b, 0, cap], [at(b, inner), zb + top, b, 1, cap], [at(a, inner), za + top, a, 1, cap]]);
        }
    }
    // the arches: dark openings with a ring of light stones, a hair in front of the wall
    const arches = Math.max(1, Math.round(long / ARCH.every));
    builder.paint(SURFACE.plain);
    for (let k = 0; k < arches; k++) {
        const share = (k + 0.5) / arches, tall = high(share) - ARCH.above, wide = Math.min((long / arches) * ARCH.open, tall * 3.2) / 2, centre = share * long;
        if (tall < 0.7) continue;
        for (const side of [1, -1]) {
            const [, , dx, dy] = pointAt(middle, centre), light = shade(dy * side, -dx * side, 0), ring = lit(RING, light);
            const rim = (turn, more, off) => [at(centre - Math.cos(turn) * (wide + more), side * (half + PARAPET.wide + off)), Math.max(0, Math.sin(turn)) * (tall + more)];
            for (let n = 0; n < ARCH.steps; n++) {
                const a = (n / ARCH.steps) * Math.PI, b = ((n + 1) / ARCH.steps) * Math.PI;
                const [pa, za] = rim(a, 0, ARCH.out), [pb, zb] = rim(b, 0, ARCH.out), [qa, ya] = rim(a, ARCH.ring, ARCH.out), [qb, yb] = rim(b, ARCH.ring, ARCH.out);
                const face = (corners) => quad(side > 0 ? corners : corners.reverse());
                const [fa, fb] = [a, b].map((turn) => at(centre - Math.cos(turn) * wide, side * (half + PARAPET.wide + ARCH.out)));
                face([[fa, 0, 0, 0, DARK], [fb, 0, 0, 0, DARK], [pb, zb, 0, 0, DARK], [pa, za, 0, 0, DARK]]);
                const stone = lit(ring, n % 2 ? 0.93 : 1);
                face([[pa, za, 0, 0, stone], [pb, zb, 0, 0, stone], [qb, yb, 0, 0, stone], [qa, ya, 0, 0, stone]]);
            }
        }
    }
}
