// Where one ground meets another: painted strips along the line between them, grass that hangs over a path, stones at the water
// (public/art/map/borders.webp). Pure.
import { distanceToLine, inPolygon } from '../tiles/ask.js';
import { STREAM_M } from './scale.js';
import { distinct, signedArea } from './rings.js';

/** The strips in the picture from the top down. The upper half of each lies on its own ground, the lower half reaches over the other one. */
export const STRIPS = { grass: 0, flowers: 1, crumbs: 2, pebbles: 3, leaves: 4, cobbles: 5, bank: 6, foam: 7 };
/** A strip is told as `across` in metres of a way (squares.js): so many for each strip; and along it, so many for its own width. */
export const PER_STRIP = 4, PER_WIDTH = 2;
/** At a corner a strip reaches out at most so many times its distance from the line. */
const SHARP = 2;

/**
 * Adds a strip beside a line to a builder. off: from the line to the middle of the strip, in metres to its right; wide: how wide the strip is;
 * own: 1 when its own ground lies to the right, −1 to the left. -> along (ground.js) of its vertices, two numbers each
 */
export function addBorder(builder, line, { off, wide, own, strip, color: [r, g, b] }) {
    let points = distinct(line);
    const closed = points.length > 3 && Math.hypot(points[0][0] - points.at(-1)[0], points[0][1] - points.at(-1)[1]) < 0.02;
    if (closed) points = points.slice(0, -1);
    const n = points.length, along = [];
    if (n < 2) return along;
    const way = (i) => { const a = points[(i + n) % n], b = points[(i + 1) % n], long = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / long, (b[1] - a[1]) / long]; };
    let far = 0, before = -1;
    for (let k = 0; k < (closed ? n + 1 : n); k++) {
        const i = k % n, [x, y] = points[i];
        const [ax, ay] = way(closed || i > 0 ? i - 1 : i), [bx, by] = way(closed || i < n - 1 ? i : i - 1);
        // to the right, halfway between both stretches, longer at a corner
        let nx = ay + by, ny = -ax - bx;
        const size = Math.hypot(nx, ny);
        if (size > 1e-6) { nx /= size; ny /= size; } else { nx = ay; ny = -ax; }
        const reach = Math.min(SHARP, 1 / Math.max(0.05, nx * ay - ny * ax));
        if (k) { const [px, py] = points[(k - 1) % n]; far += Math.hypot(x - px, y - py); }
        const first = builder.count;
        for (const side of [own, -own]) {
            const at = (off + (side * wide) / 2) * reach;
            builder.vertex(x + nx * at, y + ny * at, 0, 0, 0, r, g, b);
            along.push((far / wide) * PER_WIDTH, (strip + (side === own ? 0.03 : 0.97)) * PER_STRIP);
        }
        if (before >= 0) {
            // both triangles face up, whichever side comes first
            const [p, q, s, t] = own > 0 ? [before, first, first + 1, before + 1] : [before + 1, first + 1, first, before];
            builder.triangle(p, q, s);
            builder.triangle(p, s, t);
        }
        before = first;
    }
    return along;
}

/** A shore is looked at in pieces of at most so many metres, and what lies so far beyond it is asked. */
const PIECE_M = 8, BEYOND_M = 1.6;

/**
 * The real shores of areas of water: where two of them touch, and where a stream flows in, there is none. -> [{ line: with the water to its left, river }]
 * lakes, streams: things of the map (tiles/decode.js). The same for paved squares and the ways that lead onto them; wide: metres of every class of way.
 */
export function shoresOf(lakes, streams, wide = STREAM_M) {
    const shores = [], hit = ({ box }, x, y, gap) => !box || (x > box[0] - gap && x < box[2] + gap && y > box[1] - gap && y < box[3] + gap);
    const wet = (x, y) => lakes.some((one) => hit(one, x, y, 0) && one.parts.some((rings) => inPolygon(x, y, rings)))
        || streams.some((one) => { const half = (wide[one.class] ?? 2) / 2 + 0.6; return hit(one, x, y, half) && one.parts.some((line) => distanceToLine(x, y, line) < half); });
    for (const lake of lakes) {
        for (const rings of lake.parts) {
            rings.forEach((ring, hole) => {
                const outline = distinct(ring);
                if (outline.length < 4) return;
                // the water is to the left of its outer ring, and to the left of an island that runs the other way round
                const points = (signedArea(outline) > 0) === (hole === 0) ? outline : outline.slice().reverse();
                let line = null;
                const lines = [];
                for (let i = 0; i < points.length; i++) {
                    const a = points[i], b = points[(i + 1) % points.length], long = Math.hypot(b[0] - a[0], b[1] - a[1]), pieces = Math.max(1, Math.ceil(long / PIECE_M));
                    if (long < 0.02) continue;
                    for (let k = 0; k < pieces; k++) {
                        const at = (share) => [a[0] + (b[0] - a[0]) * share, a[1] + (b[1] - a[1]) * share], from = at(k / pieces), to = at((k + 1) / pieces), [mx, my] = at((k + 0.5) / pieces);
                        if (wet(mx + ((b[1] - a[1]) / long) * BEYOND_M, my - ((b[0] - a[0]) / long) * BEYOND_M)) { line = null; continue; }
                        if (!line) lines.push(line = [from]);
                        line.push(to);
                    }
                }
                // it began in the middle of a shore
                const last = lines.at(-1);
                if (lines.length > 1 && last.at(-1)[0] === lines[0][0][0] && last.at(-1)[1] === lines[0][0][1]) lines[0] = [...lines.pop(), ...lines[0].slice(1)];
                for (const one of lines) shores.push({ line: one, river: lake.class === 'river' });
            });
        }
    }
    return shores;
}
