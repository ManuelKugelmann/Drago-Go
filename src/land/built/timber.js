// The timber of a building, worked out from everything that stands together, not from single cells: a post where a wall of boards ends, a beam along its upper and
// its lower edge, a brace in a corner that has room for one, a lintel over every opening in a wall and a sill under a window. Pure.
// In cells of the land; what runs on over many cells is one piece of wood.
import { chance } from '../ground.js';

const WIDE = { post: 0.23, beam: 0.19, lintel: 0.22, brace: 0.15, sill: 0.12 }, UNEVEN = 0.16, WAVY = 0.022; // of a cell; so much a piece differs from that; so far its hewn edges go in and out
const OPENING = 3, REST = 0.3; // cells an opening may be wide for one lintel; so far that lies on the wall beside it
const OUT = 0.07, FAR = 48; // so far a beam stands out where the wall ends; cells a piece is followed at most
const PEG = 0.034; // half as wide as a peg
const WALLS = ['stone', 'plank'];

/** cells: [x, y] of everything built that is in sight; kindAt(x, y): what is built there, or null. -> [{ what, from: [x, y], to: [x, y], wide, pegs: [[x, y]] }], in the order they are laid */
export function timberOf(cells, kindAt) {
    const is = (x, y, kind) => kindAt(x, y) === kind, wall = (x, y) => WALLS.includes(kindAt(x, y)), found = new Map();
    /** All that follow one another from a cell on, one way and back, as long as they are like it. -> [first, last] */
    const run = (x, y, dx, dy, like) => [-1, 1].map((way) => { let n = 0; while (Math.abs(n) < FAR && like(x + dx * (n + way), y + dy * (n + way))) n += way; return n; });
    const lay = (what, from, to, pegs = []) => { const key = `${what} ${from} ${to}`; if (!found.has(key)) found.set(key, { what, from, to, wide: WIDE[what], pegs }); };
    const half = { post: WIDE.post / 2, beam: WIDE.beam / 2 };
    for (const [x, y] of cells) {
        if (is(x, y, 'plank')) {
            for (const side of [-1, 1]) {
                const ends = (u, v) => is(u, v, 'plank') && !is(u + side, v, 'plank'), at = side < 0 ? x + half.post : x + 1 - half.post;
                if (ends(x, y)) { const [up, down] = run(x, y, 0, 1, ends); lay('post', [at, y + up], [at, y + down + 1]); }
                const edge = (u, v) => is(u, v, 'plank') && !is(u, v + side, 'plank'), on = side < 0 ? y + half.beam : y + 1 - half.beam;
                if (!edge(x, y)) continue;
                const [left, right] = run(x, y, 1, 0, edge), free = (u) => (kindAt(u, y) ? 0 : OUT);
                lay('beam', [x + left - free(x + left - 1), on], [x + right + 1 + free(x + right + 1), on], [x + left + half.post, x + right + 1 - half.post].map((u) => [u, on]));
            }
            for (const side of [-1, 1]) if (!is(x - side, y, 'plank') && !is(x, y - 1, 'plank') && [[side, 0], [2 * side, 0], [0, 1]].every(([dx, dy]) => is(x + dx, y + dy, 'plank'))) {
                const from = side > 0 ? x : x + 1; lay('brace', [from + side * 0.16, y + 1.12], [from + side * 1.06, y + 0.16]);
            }
        }
        if (wall(x, y) && !wall(x, y + 1)) { // over an opening
            const open = (u, v) => !wall(u, v) && wall(u, v - 1), [left, right] = run(x, y + 1, 1, 0, open), first = x + left, last = x + right;
            if (open(x, y + 1) && last - first < OPENING && wall(first - 1, y + 1) && wall(last + 1, y + 1)) {
                const across = Array.from({ length: last - first + 1 }, (_, n) => first + n), at = y + 1 - WIDE.lintel / 2;
                if (!across.every((u) => is(u, y, 'plank'))) lay('lintel', [first - REST, at], [last + 1 + REST, at]);
                if (across.every((u) => wall(u, y + 2))) lay('sill', [first - REST / 3, y + 2 + WIDE.sill / 3], [last + 1 + REST / 3, y + 2 + WIDE.sill / 3]);
            }
        }
    }
    const order = ['brace', 'post', 'beam', 'lintel', 'sill'];
    return [...found.values()].sort((a, b) => order.indexOf(a.what) - order.indexOf(b.what));
}

/**
 * How such a piece is hewn: { body, shade, light: outlines, pegs: outlines, upright }. Points in cells of the land; seed: of the land.
 * Its edges are followed at every half cell, so that it goes along with the uneven land.
 */
export function hewnTimber({ what, from, to, wide, pegs }, seed) {
    const long = Math.hypot(to[0] - from[0], to[1] - from[1]), [tx, ty] = [(to[0] - from[0]) / long, (to[1] - from[1]) / long], steps = Math.max(1, Math.round(long * 2)), upright = Math.abs(ty) > Math.abs(tx);
    const own = (n, side) => chance(seed, 471 + side, Math.round((from[0] + tx * long * n / steps) * 4), Math.round((from[1] + ty * long * n / steps) * 4)), broad = wide * (1 + UNEVEN * (chance(seed, 473, Math.floor(from[0]), Math.floor(from[1])) - 0.5));
    // from its left end to its right one, or from above to below: side -1 is the upper or the right edge
    const edge = (side, off = 0) => Array.from({ length: steps + 1 }, (_, n) => { const at = long * n / steps, out = side * (broad / 2 + WAVY * (2 * own(n, side > 0 ? 1 : 0) - 1) - off); return [from[0] + tx * at - ty * out, from[1] + ty * at + tx * out]; });
    const lit = upright ? 1 : -1, strip = (side, thick) => [...edge(side), ...edge(side, thick).reverse()]; // light comes from the upper left
    return {
        what, upright,
        body: [...edge(-1), ...edge(1).reverse()],
        light: strip(lit, broad * 0.16),
        shade: strip(-lit, broad * 0.26),
        cast: [...edge(-lit, broad * 0.3), ...edge(-lit, -0.07).reverse()], // on the wall beside it
        pegs: pegs.map(([x, y]) => [[x - PEG, y], [x, y - PEG], [x + PEG, y], [x, y + PEG]]),
    };
}
