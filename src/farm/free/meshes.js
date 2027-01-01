// What lies and stands in the free field as triangles for stage.mesh (see scene3d/ground.js): all plants of a bed in one piece, the string that is drawn round a new bed. Pure.
import { cornersOf } from '../../care/plots.js';

const ROOTS = 0.1, SHADE = [0.62, 0.3]; // over this share of its height a plant runs out into the earth; its shade: wide and deep, by its width
const STRING = { high: 0.34, thick: 0.035, piece: 0.25 }, LINES = { wide: 0.05, over: 0.05 }; // metres

const quad = (into, corners, uvs, colours) => { for (const i of [0, 1, 2, 1, 3, 2]) { into.positions.push(...corners[i]); into.uvs.push(...uvs[i]); into.colors.push(...colours[i]); } };
const empty = () => ({ positions: [], uvs: [], colors: [] });

/** spots: [{ x, y, z, high, turned }]; shape: width by height of the picture; lean: how far they lean back, radians: seen from above they would be too low. -> { plants: a mesh with `edges`, shade: a soft one } */
export function plantMeshes(spots, { shape, lean, foot = 0, tint = [1, 1, 1] }) {
    const plants = empty(), shade = empty(), up = [Math.cos(lean), -Math.sin(lean)];
    for (const { x, y, z, high, turned } of spots) {
        const half = (high * shape) / 2, [left, right] = turned ? [1, 0] : [0, 1], row = (v) => [-half, half].map((aside) => [x + aside, y + (v + foot) * high * up[0], z + (v + foot) * high * up[1]]);
        for (const [low, top, alpha] of [[0, ROOTS, 0], [ROOTS, 1, 1]]) {
            const [a, b] = row(low), [c, d] = row(top), dim = [...tint.map((one) => one * alpha), alpha], full = [...tint, 1];
            quad(plants, [a, b, c, d], [[left, 1 - low], [right, 1 - low], [left, 1 - top], [right, 1 - top]], [dim, dim, full, full]);
        }
        const [wide, deep] = SHADE.map((share) => share * Math.max(half * 2, high * 0.5)), at = (u, v) => [x + 0.06 + u * wide, y + 0.015, z + v * deep];
        quad(shade, [at(-1, 1), at(1, 1), at(-1, -1), at(1, -1)], [[0, 1], [1, 1], [0, 0], [1, 0]], [0, 1, 2, 3].map(() => [0.8, 0.8, 0.8, 0.8]));
    }
    return { plants, shade };
}

const along = ([ax, az], [bx, bz], many) => Array.from({ length: many + 1 }, (_, i) => [ax + ((bx - ax) * i) / many, az + ((bz - az) * i) / many]);

/** The string from peg to peg, and the metres drawn into the ground between them. height(x, z). -> { string, lines }, two soft meshes without a picture */
export function stringMeshes(plot, height, colour) {
    const string = empty(), lines = empty(), corners = cornersOf(plot), full = [...colour, 1], drawn = [0.92, 0.88, 0.74].map((one) => one * 0.5), pale = [...drawn, 0.5];
    corners.forEach((from, i) => {
        const to = corners[(i + 1) % 4], many = Math.ceil(Math.hypot(to[0] - from[0], to[1] - from[1]) / STRING.piece), points = along(from, to, many).map(([x, z], n) => [x, height(x, z) + STRING.high - 0.05 * Math.sin((n / many) * Math.PI), z]);
        for (let n = 1; n < points.length; n++) {
            const [a, b] = [points[n - 1], points[n]], [dx, dz] = [b[0] - a[0], b[2] - a[2]], far = Math.hypot(dx, dz) || 1, [aside, up] = [(dz / far) * STRING.thick, (Math.abs(dx) / far) * STRING.thick], lift = ([x, y, z]) => [x + aside, y + up, z]; // as thick on the screen whichever way it runs
            quad(string, [a, b, lift(a), lift(b)], [[0, 0], [0, 0], [0, 0], [0, 0]], [full, full, full, full]);
        }
    });
    const [back, right, front, left] = corners, mark = (from, to) => {
        const long = Math.hypot(to[0] - from[0], to[1] - from[1]), [dx, dz] = [((to[1] - from[1]) / long) * LINES.wide, (-(to[0] - from[0]) / long) * LINES.wide], points = along(from, to, Math.ceil(long / STRING.piece));
        for (let n = 1; n < points.length; n++) {
            const [a, b] = [points[n - 1], points[n]], at = ([x, z], side) => [x + dx * side, height(x, z) + LINES.over, z + dz * side];
            quad(lines, [at(a, -0.5), at(b, -0.5), at(a, 0.5), at(b, 0.5)], [[0, 0], [0, 0], [0, 0], [0, 0]], [pale, pale, pale, pale]);
        }
    };
    const between = (a, b, share) => [a[0] + (b[0] - a[0]) * share, a[1] + (b[1] - a[1]) * share];
    for (let i = 1; i < plot.wide; i++) mark(between(back, right, i / plot.wide), between(left, front, i / plot.wide));
    for (let i = 1; i < plot.deep; i++) mark(between(back, left, i / plot.deep), between(right, front, i / plot.deep));
    return { string, lines };
}

/** Where the little flag stands that the bed is turned by: beside the middle of its right end. -> [x, z] */
export function flagOf({ x, z, wide, turn }) { const angle = (turn * Math.PI) / 180, far = wide / 2 + 0.8; return [x + far * Math.cos(angle), z + far * Math.sin(angle)]; }

/** The top of a wall, seen from above: the stones of its picture once more, lying. line: as for stonesAlong of ground.js; wide: metres; long: metres of one picture */
export function crestAlong(line, { wide, long }) {
    const crest = empty(), LIT = 1.08;
    let way = 0;
    const edges = line.map(({ x, z, top }, i) => {
        const before = line[Math.max(0, i - 1)], after = line[Math.min(line.length - 1, i + 1)], [dx, dz] = [after.x - before.x, after.z - before.z], far = Math.hypot(dx, dz) || 1;
        if (i) way += Math.hypot(x - before.x, z - before.z);
        return [0, 1].map((side) => ({ at: [x + (dz / far) * side * wide, top - 0.13 - 0.05 * side, z - (dx / far) * side * wide], uv: [way / long + 0.37, 0.3 + side * 0.34] }));
    });
    for (let i = 1; i < edges.length; i++) { const all = [...edges[i - 1], ...edges[i]]; quad(crest, all.map(({ at }) => at), all.map(({ uv }) => uv), all.map((_, n) => [...[LIT, LIT, LIT].map((one) => one * (n % 2 ? 0.86 : 1)), 1])); }
    return crest;
}

/** A way runs out into the grass at its end, over so many metres. mesh: of pathMesh; end: [x, z] */
export function runsOut({ positions, uvs, colors }, [x, z], over) {
    for (let i = 0; i * 3 < positions.length; i++) { const share = Math.min(1, Math.hypot(positions[i * 3] - x, positions[i * 3 + 2] - z) / over); for (let n = 0; n < 4; n++) colors[i * 4 + n] *= share * share * (3 - 2 * share); }
    return { positions, uvs, colors };
}
