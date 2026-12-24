// Solids as triangles, to look at them over a scene while developing: a box as it is, a ball and a rod as eight-sided posts. Pure.
import { turned } from './solids.js';

const SIDES = 8, TINT = [0.4, 0.07, 0.32, 0.45]; // seen through, in a colour no place has: red, green, blue times its strength, and the strength

/** -> { positions, uvs, colors } for a mesh of scene3d/stage.js; the room behind a plane is not shown. */
export function shownMesh(solids, tint = TINT) {
    const positions = [];
    const four = (a, b, c, d) => positions.push(...a, ...b, ...c, ...a, ...c, ...d);
    const post = (foot, top, radius) => {
        const ring = (at) => Array.from({ length: SIDES }, (_, n) => { const turn = (n / SIDES) * 2 * Math.PI; return [at[0] + Math.cos(turn) * radius, at[1], at[2] + Math.sin(turn) * radius]; });
        const low = ring(foot), high = ring(top);
        for (let n = 0; n < SIDES; n++) { const next = (n + 1) % SIDES; four(low[n], low[next], high[next], high[n]); positions.push(...top, ...high[n], ...high[next]); }
    };
    for (const solid of solids) {
        if (solid.kind === 'ball') post([solid.at[0], solid.at[1] - solid.radius, solid.at[2]], [solid.at[0], solid.at[1] + solid.radius, solid.at[2]], solid.radius);
        if (solid.kind === 'rod') {
            const [low, high] = solid.from[1] <= solid.to[1] ? [solid.from, solid.to] : [solid.to, solid.from], lies = Math.hypot(high[0] - low[0], high[2] - low[2]);
            // a standing one is a post; a lying one a row of posts along it
            const posts = Math.max(1, Math.ceil(lies / solid.radius));
            for (let n = 0; n <= (lies ? posts : 0); n++) {
                const at = low.map((value, i) => value + ((high[i] - value) * n) / posts);
                post([at[0], (lies ? at[1] : low[1]) - solid.radius, at[2]], [at[0], (lies ? at[1] : high[1]) + solid.radius, at[2]], solid.radius);
            }
        }
        if (solid.kind === 'box') {
            const corner = (x, y, z) => turned([x * solid.half[0], y * solid.half[1], z * solid.half[2]], solid.turn).map((value, i) => value + solid.at[i]);
            for (const [axis, side] of [[0, 1], [0, -1], [1, 1], [1, -1], [2, 1], [2, -1]]) {
                const at = (a, b) => { const point = [0, 0, 0]; point[axis] = side; point[(axis + 1) % 3] = a; point[(axis + 2) % 3] = b; return corner(...point); };
                four(at(-1, -1), at(1, -1), at(1, 1), at(-1, 1));
            }
        }
    }
    const corners = positions.length / 3;
    return { positions, uvs: new Array(corners * 2).fill(0.5), colors: Array.from({ length: corners }, () => tint).flat() };
}