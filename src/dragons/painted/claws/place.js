// Where other claws lie over the painted ones in every picture of a dragon: they follow its feet. Pure.
import { CLAW_PLACES } from '../../../data/dragonClawPlaces.js';
import { CLAWS } from '../../../data/dragonClaws.js';

const SIDE = 0.75; // so far a web and a hoof go beyond the outermost claws, times the width of a claw
export const EDGE = 0.12; // room round the drawing, share of its picture
export const TILES = { across: 5, down: 2 }; // the sheet of drawings: one for so many claws on a foot, below them darker ones for the foot behind

/** The claws a dragon of this species can have. */
export const clawsFor = (species) => (Object.hasOwn(CLAW_PLACES, species) ? Object.keys(CLAWS) : []);

/** The claws this dragon has instead of the painted ones, null: the painted ones. */
export const clawsOf = ({ species, look }) => (clawsFor(species).includes(look?.claws) ? look.claws : null);

const lerp = (a, b, t) => a.map((v, k) => v + (b[k] - v) * t);

/** One claw: a square along it; in its picture the root is at the left and the tip bends down. */
function alongClaw([rootX, rootY, tipX, tipY, wide], { over, back }) {
    const dx = tipX - rootX, dy = tipY - rootY, long = Math.hypot(dx, dy), down = dx < 0 ? -1 : 1, nx = (-dy / long) * wide * down, ny = (dx / long) * wide * down, whole = 1 + over + back;
    return (t, side) => { const at = -back + (t * (1 + 2 * EDGE) - EDGE) * whole, out = (2 * side - 1) * 1.1; return [rootX + dx * at + nx * out, rootY + dy * at + ny * out]; };
}

/** All claws of a foot: a band from the toes to beyond their tips, one column for every claw and one more at each end. */
function acrossFoot(foot, { over, back }) {
    const ends = foot.map(([rootX, rootY, tipX, tipY]) => { const dx = tipX - rootX, dy = tipY - rootY; return [[rootX - dx * back, rootY - dy * back], [tipX + dx * over, tipY + dy * over]]; });
    const beyond = (at, next, wide) => ends[at].map((place, row) => { // away from the next claw; one claw alone: to its side
        const [x, y] = place, [ox, oy] = next === null ? [x - (ends[at][1][1] - ends[at][0][1]) * (at ? -1 : 1), y + (ends[at][1][0] - ends[at][0][0]) * (at ? -1 : 1)] : ends[next][row], far = Math.hypot(ox - x, oy - y) || 1;
        return [x - ((ox - x) / far) * wide * SIDE, y - ((oy - y) / far) * wide * SIDE];
    });
    const last = foot.length - 1;
    if (!last) { const [[a, b]] = ends, long = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = (-(b[1] - a[1]) / long) * foot[0][4], ny = ((b[0] - a[0]) / long) * foot[0][4]; return [[-1, a, b], [0, a, b], [1, a, b]].map(([s, p, q]) => [p, q].map(([x, y]) => [x - s * nx, y - s * ny])); }
    return [beyond(0, 1, foot[0][4]), ...ends, beyond(last, last - 1, foot[last][4])];
}

/** The net of other claws in one picture, all of it in one: { points: shares of the picture, uv: in the sheet of layers.js, triangles, roots: where each point is held }, null where none are seen. */
export function netOnFeet(species, name, picture) {
    const feet = CLAW_PLACES[species]?.[picture];
    if (!feet) return null;
    const kind = CLAWS[name], points = [], uv = [], triangles = [], roots = [];
    const put = (columns, rows, tile, held, place) => {
        const from = points.length;
        for (let c = 0; c <= columns; c++) for (let r = 0; r <= rows; r++) {
            points.push(place(c / columns, r / rows));
            uv.push((tile[0] + c / columns) / TILES.across, (tile[1] + r / rows) / TILES.down);
            roots.push(held(c));
            if (c < columns && r < rows) { const i = from + c * (rows + 1) + r, next = i + rows + 1; triangles.push(i, next, i + 1, next, next + 1, i + 1); }
        }
    };
    feet.forEach((foot, at) => {
        const row = picture !== 'front' && at > 0 && at === feet.length - 1 ? 1 : 0; // the foot behind, seen from the side
        if (name === 'long') for (const claw of foot) put(1, 1, [0, row], () => [claw[0], claw[1]], alongClaw(claw, kind));
        else { const columns = acrossFoot(foot, kind); put(foot.length + 1, 3, [foot.length - 1, row], (c) => foot[Math.max(0, Math.min(foot.length - 1, c - 1))].slice(0, 2), (t, down) => lerp(...columns[Math.round(t * (foot.length + 1))], down * (1 + 2 * EDGE) - EDGE)); }
    });
    return { points, uv: Float32Array.from(uv), triangles, roots };
}
