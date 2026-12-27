// What stands on a flat roof, so that it is no empty table: a hut over the stairs, decks of planks, arbours of beams, planters, tables, cloth on posts and on lines, skylights; and the ends of the beams that
// carry it, sticking out of the walls below its edge. Which ones where comes from the number of the house. Pure.
import { distanceToLine } from '../tiles/ask.js';
import { box, placeAt } from './box.js';
import { HALF, WOODS, arbour, deck, hut, planters, rolls, shaded, shelter, skylight, table, washing } from './furniture.js';
import { inside } from './rings.js';
import { SURFACE } from './surfaces.js';

/** Metres: the roof is divided into fields of this side; a thing needs so much of it, and so much room to the edge; so many at most (fewer on a plain hall), and on this share of the fields. */
const FIELD = 7, EDGE = 1.1, MOST = 14, ON_HALL = 7, SHARE = 0.4, LOOKS = 400;
/** The ends of beams: so far apart, so far out, so thick, so far below the edge of the roof; so many at most. */
const BEAM = { every: 2.4, out: 0.55, thick: 0.26, below: 0.55, most: 60, wall: 5 };

/** What there is, each with (builder, place, height of the roof, chance, wood, roof, vines, look of the house). */
const THINGS = {
    hut: (builder, place, z, roll, wood, roof, vines, look) => hut(builder, place, z, roll, wood, roof, look),
    skylight: (builder, place, z, roll, wood, roof) => skylight(builder, place, z, roof),
    arbour: (builder, place, z, roll, wood, roof, vines) => arbour(builder, place, z, roll, wood, roof, vines),
    walk: (builder, place, z, roll, wood, roof, vines) => arbour(builder, place, z, roll, wood, roof, vines, { deep: 1.45, laths: 7, bare: roll() < 0.4 }), // long and narrow
    deck: (builder, place, z, roll, wood, roof) => deck(builder, place, z, roll, wood, roof),
    planters, shelter, table, washing
};
const KINDS = ['arbour', 'walk', 'planters', 'shelter', 'table', 'washing', 'deck'], HALL_KINDS = ['skylight', 'planters', 'table'];
/** How much chance there is in which of the things comes next, beside how far away its like stands (1 / metres). */
const CHANCE = 0.05;

/** The free fields of a roof, in the order in which something is put there. rings: the outline and its yards; busy: what stands there already [{ at, room }] */
function fields(rings, [ax, ay], busy, most, roll) {
    const [outline] = rings, along = outline.map(([x, y]) => x * ax + y * ay), across = outline.map(([x, y]) => y * ax - x * ay), u0 = Math.min(...along), v0 = Math.min(...across);
    const steps = [Math.floor((Math.max(...along) - u0) / FIELD), Math.floor((Math.max(...across) - v0) / FIELD)], free = [], need = HALF * Math.SQRT2 * 0.8 + EDGE;
    const start = [u0, v0].map((from, i) => from + ((i ? Math.max(...across) - v0 : Math.max(...along) - u0) - steps[i] * FIELD) / 2 + FIELD / 2);
    for (let i = 0; i < steps[0] && free.length < LOOKS; i++) {
        for (let k = 0; k < steps[1]; k++) {
            const u = start[0] + i * FIELD, v = start[1] + k * FIELD, at = [u * ax - v * ay, u * ay + v * ax];
            if (!inside(...at, outline) || rings.slice(1).some((yard) => inside(...at, yard)) || busy.some((one) => Math.hypot(one.at[0] - at[0], one.at[1] - at[1]) < one.room + need)) continue;
            if (rings.every((ring) => distanceToLine(...at, [...ring, ring[0]]) >= need)) free.push({ at, order: roll() });
        }
    }
    // well spread: always the field farthest from those already taken, with a little chance in it
    const wanted = Math.min(most, Math.ceil(free.length * SHARE)), first = [];
    const apart = ({ at, order }) => Math.min(...first.map((one) => Math.hypot(one.at[0] - at[0], one.at[1] - at[1]))) * (0.6 + order * 0.8);
    while (first.length < wanted) {
        const next = first.length ? free.reduce((a, b) => (apart(b) > apart(a) ? b : a)) : free.reduce((a, b) => (b.order > a.order ? b : a));
        free.splice(free.indexOf(next), 1);
        first.push(next);
    }
    return first;
}

/**
 * rings: the outline of the house, anticlockwise, and its yards; lid: how high its flat roof is; along: the direction of its longest wall; pick: its number;
 * look: { wall, facade, trim }, floor: { surface, color } of the roof itself, hall: a large plain one; busy: what stands on it already; vines: a list for its painted leaves (furniture.js); seen: a list for what came to stand where: { kind, at }
 */
export function furnishRoof(builder, rings, lid, along, pick, { wall, facade, trim, floor, hall = false, busy = [], vines = null, seen: stands = [] }) {
    const roll = rolls(pick), taken = fields(rings, along, busy, hall ? ON_HALL : MOST, roll), wood = WOODS[pick % WOODS.length];
    const roof = { lid, along, ...floor };
    // the same thing never stands twice side by side
    const seldom = (at) => (hall ? HALL_KINDS : KINDS).map((kind) => ({ kind, near: stands.reduce((sum, one) => sum + (one.kind === kind ? 1 / Math.hypot(one.at[0] - at[0], one.at[1] - at[1]) : 0), 0) + roll() * CHANCE })).reduce((a, b) => (b.near < a.near ? b : a)).kind;
    taken.forEach(({ at }, i) => {
        const turned = roll() < 0.5 ? along : [-along[1], along[0]], place = placeAt(at, turned), kind = !i && taken.length > 1 ? 'hut' : seldom(at);
        stands.push({ kind, at });
        builder.paint(SURFACE.plain);
        THINGS[kind](builder, place, lid, roll, wood, roof, vines, { wall, facade, trim });
    });
}

/** The ends of the beams under a flat roof. ring: the outline, anticlockwise. */
export function beamEnds(builder, ring, lid, pick) {
    const wood = shaded(WOODS[pick % WOODS.length], 0.8), { every, out, thick, below, most, wall } = BEAM;
    let left = most;
    builder.paint(SURFACE.plain);
    ring.forEach((a, i) => {
        const b = ring[(i + 1) % ring.length], long = Math.hypot(b[0] - a[0], b[1] - a[1]), many = Math.min(left, long < wall ? 0 : Math.floor((long - 1) / every));
        if (many < 1) return;
        const place = placeAt(a, [(b[0] - a[0]) / long, (b[1] - a[1]) / long]), start = (long - (many - 1) * every) / 2;
        for (let k = 0; k < many; k++) box(builder, place, [start + k * every - thick / 2, -out, start + k * every + thick / 2, 0.1], lid - below - thick, lid - below, wood);
        left -= many;
    });
}
