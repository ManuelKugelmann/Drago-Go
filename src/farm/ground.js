// The ground of the farm: the hill with steps in it, each held by a wall of field stones that winds along it and runs out into the slope. Pure, for scene3d/hillside.js and
// stage.mesh (see scene3d/ground.js). Which steps where: data/farmFields.js.
const BANK = 0.12, LEVEL = 1.25, LEVELS_OUT = 0.9; // how deep the bank behind a wall is; so far before and behind it the ground is flatter than the hill; so long it takes a wall to run out; units
const PIECE = 0.2, LIP = 0.12; // one piece of a wall, and how far its picture looks over the ground it holds; the stones a little less
const TRODDEN = [-1, -0.5, 0, 0.5, 1], WAY = { beside: 1.22, long: 2.8 }; // across the path; its picture (scripts/tread-way.py): so much wider than the way it is, frayed and see-through at both edges, and so many units long
const RIM = 0.01; // the picture is repeated: at its very edge the lower stones would shine through over the upper ones
const TUFTS = { apart: 0.62, wide: [0.2, 0.4], shape: 0.94, out: 0.9, foot: 0.5 }; // along a path: units between them, how wide they are, their height against that, how far from the middle of the path against its half, over how much of their height they go over into the ground
export const OVER = 0.03; // units: so far over the ground lies what goes over into it, else the ground would hide the part that is see-through and leave a hard line
const LIGHT = [-0.45, 0.9]; // where the light on a wall comes from, across and towards the child

const soft = (t) => { const inside = Math.max(0, Math.min(1, t)); return inside * inside * (3 - 2 * inside); };

/** step: { z, high, sway: [how far, how often, from where], from, to: x where it runs out; without them it goes on } -> { at(x): its z, high(x), middle: z } */
export const stepOf = ({ z, high, sway: [far, often, start], from = -Infinity, to = Infinity }) => ({
    middle: z,
    at: (x) => z + far * Math.sin(x * often + start) + far * 0.4 * Math.sin(x * often * 2.3 + start * 1.7),
    high: (x) => high * soft((x - from) / LEVELS_OUT) * soft((to - x) / LEVELS_OUT),
});

/** height(x, z) of the hill, with these steps (stepOf): what is steeper at a wall is flatter before and behind it, so the crest stays where it is. */
export const stepped = (height, steps) => (x, z) => steps.reduce((y, { at, high }) => {
    const behind = at(x) - z;
    return y + (high(x) / 2) * Math.max(-1, Math.min(1, (behind / BANK) * 2 - 1)) * (1 - soft(Math.abs(behind) / LEVEL));
}, height(x, z));

/** The rows of the ground's net at x, from near to far: one runs along the foot and one along the top of every wall. */
export function rowsBetween(steps, { near, far, step }) {
    const sorted = steps.toSorted((a, b) => b.middle - a.middle), ends = [near, ...sorted.map(({ middle }) => middle), far], many = ends.slice(1).map((end, i) => Math.ceil((ends[i] - end) / step));
    return (x) => many.flatMap((count, i) => {
        const from = i ? sorted[i - 1].at(x) - BANK : near, to = i < sorted.length ? sorted[i].at(x) : far;
        return Array.from({ length: count + 1 }, (_, row) => from + ((to - from) * row) / count);
    });
}

const quads = (knots, across) => {
    const positions = [], uvs = [], colors = [];
    for (let i = 0; i + across + 1 < knots.length; i++) {
        if (i % across === across - 1) continue;
        for (const k of [i, i + across, i + 1, i + 1, i + across, i + across + 1]) { positions.push(...knots[k].at); uvs.push(...knots[k].uv); colors.push(...knots[k].colour); }
    }
    return { positions, uvs, colors };
};

/** A row of stones along a line, for a mesh with `edges`. line: [{ x, z, top: y of its upper edge }]; tall: so high is the picture, long: so long, units; what lies deeper than the ground is hidden by it; tint: what its colours are multiplied with. */
export function stonesAlong(line, { tall, long, start = 0, tint = [1, 1, 1] }) {
    let way = start;
    const knots = line.flatMap(({ x, z, top }, i) => {
        const before = line[Math.max(0, i - 1)], after = line[Math.min(line.length - 1, i + 1)], dx = after.x - before.x, dz = after.z - before.z, wide = Math.hypot(dx, dz) || 1;
        if (i) way += Math.hypot(x - before.x, z - before.z);
        const faces = (-dz * LIGHT[0] + dx * LIGHT[1]) / wide, shine = 0.74 + 0.46 * Math.max(0, faces);
        return [[top, RIM, shine], [top - tall, 1 - RIM, shine * 0.72]].map(([y, v, bright]) => ({ at: [x, y, z + v * 0.05], uv: [way / long, v], colour: [...tint.map((one) => one * bright), 1] }));
    });
    return quads(knots, 2);
}

/** The wall of a step between two places across. -> the line for stonesAlong */
export function wallLine(height, { at, high }, left, right) {
    const many = Math.ceil((right - left) / PIECE);
    return Array.from({ length: many + 1 }, (_, i) => { const x = left + ((right - left) * i) / many, z = at(x); return { x, z: z + 0.02, top: height(x, z - BANK) + LIP - (high(x) < 0.06 ? 0.3 : 0) }; });
}

/** The trodden path along a line of [x, z], for a soft mesh with farm/way. half: units; colour: [r, g, b] */
export function pathMesh(height, line, { half, colour }) {
    let way = 0;
    return quads(line.flatMap(([x, z], i) => {
        const [ax, az] = line[Math.max(0, i - 1)], [bx, bz] = line[Math.min(line.length - 1, i + 1)], long = Math.hypot(bx - ax, bz - az) || 1;
        if (i) way += Math.hypot(x - ax, z - az);
        return TRODDEN.map((k) => {
            const reach = k * half * WAY.beside * (1 + 0.16 * Math.sin(way * 2.3 + k * 2) + 0.1 * Math.sin(way * 5.9 + k)), px = x - ((bz - az) / long) * reach, pz = z + ((bx - ax) / long) * reach;
            return { at: [px, height(px, pz) + OVER, pz], uv: [way / WAY.long, 0.5 + k * (0.5 - RIM)], colour: [...colour, 1] };
        });
    }), TRODDEN.length);
}

/** Tufts of grass at both edges of such a path or along the foot of a wall, all as one mesh with `edges` of a picture of one tuft; every one stands upright towards the child. tint: as for stonesAlong; apart: units between them */
export function tuftsAlong(height, line, half, tint, apart = TUFTS.apart) {
    const positions = [], uvs = [], colors = [], chance = (n) => { const far = Math.sin(n * 127.1 + 9.7) * 43758.5453; return far - Math.floor(far); };
    let way = 0, next = 0, n = 0;
    for (let i = 1; i < line.length; i++) {
        const [ax, az] = line[i - 1], [bx, bz] = line[i], long = Math.hypot(bx - ax, bz - az) || 1;
        for (way += long; next < way; next += apart * (0.5 + chance(n)), n++) {
            const share = 1 - (way - next) / long, side = n % 2 ? 1 : -1, reach = side * half * (TUFTS.out + 0.25 * chance(n + 50)), x = ax + (bx - ax) * share - ((bz - az) / long) * reach, z = az + (bz - az) * share + ((bx - ax) / long) * reach;
            const wide = TUFTS.wide[0] + (TUFTS.wide[1] - TUFTS.wide[0]) * chance(n + 90), y = height(x, z) + OVER, [from, to] = chance(n + 30) < 0.5 ? [0, 1] : [1, 0];
            const corner = (u, v) => ({ at: [x + (u - 0.5) * wide, y + v * wide * TUFTS.shape, z], uv: [from + (to - from) * u, 1 - v], colour: v ? [...tint, 1] : [0, 0, 0, 0] });
            const [a, b, c, d, e, f] = [0, TUFTS.foot, 1].flatMap((v) => [corner(0, v), corner(1, v)]);
            for (const knot of [a, b, c, b, d, c, c, d, e, d, f, e]) { positions.push(...knot.at); uvs.push(...knot.uv); colors.push(...knot.colour); }
        }
    }
    return { positions, uvs, colors };
}

/** The shade at the foot of a line of stones, for a soft mesh. height(x, z): the ground; wide: units */
export function shadeAlong(height, line, wide, dark) {
    return quads(line.flatMap(({ x, z }) => [[0, dark], [wide, 0]].map(([out, alpha]) => ({ at: [x, height(x, z + out) + 0.025, z + out], uv: [x, z + out], colour: [0, 0, 0, alpha] }))), 2);
}
