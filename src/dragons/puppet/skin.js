// A dragon's body as plain arrays for a graphics card. Pure.
// Its own room: x ahead, y up, z towards its left side; the paws stand on y = 0, x = 0 is the middle of its trunk,
// and 1 is its height from the ground to the top of its head.
import { shares } from './bones.js';

const pairs = (joints) => joints.slice(1).map((point, i) => [joints[i], point]);
const SWEEP = 0.12; // how much a resting wing leans away from the body

/** Which bones a dragon has, in the order of skeleton.js: name -> number of its first bone. */
export function bonesOf(rig) {
    const order = {};
    let next = 0;
    const add = (name, count) => { order[name] = next; next += count; };
    add('body', 1 + (rig.neck.length - 1) + 1 + (rig.tail.length - 1));
    for (const name of ['nearHind', 'nearFront']) for (const side of ['near', 'far']) add(side + name.slice(4), rig.legs[name].length - 1);
    add('nearWing', 2);
    add('farWing', 2);
    return { order, count: next };
}

/** px of the painting -> the dragon's own room. */
export function roomOf(rig) {
    const { nearHind, nearFront } = rig.legs, sole = Math.max(nearHind.at(-1)[1], nearFront.at(-1)[1]) + 12;
    return { middle: (nearHind[0][0] + nearFront[0][0]) / 2, sole, unit: sole - Math.min(...rig.parts.body.points.map((point) => point[1])) };
}

const four = (list) => {
    const best = list.map((share, bone) => [share, bone]).sort((a, b) => b[0] - a[0]).slice(0, 4), all = best.reduce((sum, [share]) => sum + share, 0);
    while (best.length < 4) best.push([0, 0]);
    return { bones: best.map(([, bone]) => bone), weights: best.map(([share]) => share / all) };
};

/**
 * rig: one stage of data/puppets/<species>-skin.json. light: fewer points, for a dragon seen small; bones and uvs mean the same.
 * -> { positions, uvs, bones, weights, indices, count (of bones) }
 */
export function skinOf(rig, { light = false } = {}) {
    const { order, count } = bonesOf(rig), { middle, sole, unit } = roomOf(rig), positions = [], uvs = [], bones = [], weights = [], indices = [];
    const lines = {
        body: [[rig.legs.nearHind[0], rig.legs.nearFront[0]], ...pairs(rig.neck), rig.crown, ...pairs(rig.tail)],
        nearHind: pairs(rig.legs.nearHind),
        nearFront: pairs(rig.legs.nearFront),
    };
    const { root, wrist } = rig.wing, arm = Math.hypot(wrist[0] - root[0], wrist[1] - root[1]);

    function add(name, first, faces, across, followed) {
        const { on } = rig.parts[name], { points, triangles } = light ? rig.parts[name].light : rig.parts[name];
        for (const face of faces) {
            const from = positions.length / 3;
            for (const [x, y, thick] of points) {
                const { bones: which, weights: share } = followed([x, y]);
                positions.push((x - middle) / unit, (sole - y) / unit, across([x, y], thick * face) / unit);
                uvs.push((x * rig.scale + on[0]) / rig.sheet, (y * rig.scale + on[1]) / rig.sheet);
                bones.push(...which.map((bone, i) => (share[i] ? bone + first : 0)));
                weights.push(...share);
            }
            for (let i = 0; i < triangles.length; i += 3) indices.push(from + triangles[i], from + triangles[i + (face > 0 ? 2 : 1)], from + triangles[i + (face > 0 ? 1 : 2)]);
        }
    }

    add('body', order.body, [1, -1], (_, thick) => thick, (point) => four(shares(point, lines.body)));
    for (const [side, sign] of [['near', 1], ['far', -1]]) {
        for (const part of ['Hind', 'Front']) add(`near${part}`, order[side + part], [1, -1], (_, thick) => sign * rig.apart[part.toLowerCase()] + thick, (point) => four(shares(point, lines[`near${part}`])));
        const out = ([x, y]) => Math.min(1, Math.max(0, Math.hypot(x - root[0], y - root[1]) / arm - 0.5));
        add('wing', order[`${side}Wing`], [sign], ([x]) => sign * (rig.apart.front * 0.7 + Math.abs(x - root[0]) * SWEEP), (point) => { const share = out(point); return four([1 - share, share]); });
    }
    return { positions: new Float32Array(positions), uvs: new Float32Array(uvs), bones: new Uint8Array(bones), weights: new Float32Array(weights), indices: new Uint16Array(indices), count };
}
