// A dragon as a 3D form: its bones and the numbers of its surface, out of what the workshop made (one half, the other is its mirror image). Pure.

import { LONE } from '../../data/dragonFormParts.js';

/** Forepaws higher than this at rest are hands: hind paws lie at 0.04, no hand lower than 0.17 and its claws begin above 0.1, however short the legs of a young one. Heights. */
export const HANDS_FROM = 0.1;

/** The bones that go along when it stretches its neck. */
export const NECK = ['neck2', 'head'];

/** What a point of the net belongs to. */
export const PIECE = { body: 0, horns: 1, claws: 2, fins: 3, wing: 4 };

const paired = (name) => /^(hind|fore|wing)/.test(name);

/** bones: [{ name, up, at }], those of legs and wings once -> all of them, each after the one it hangs on: [{ key, up, at }], left ones end in L, right ones in R. */
export function bonesOf(bones) {
    const single = bones.filter(({ name }) => !paired(name)).map(({ name, up, at }) => ({ key: name, up, at }));
    const sides = [['L', 1], ['R', -1]].flatMap(([side, sign]) => bones.filter(({ name }) => paired(name))
        .map(({ name, up, at: [x, y, z] }) => ({ key: name + side, up: paired(up) ? up + side : up, at: [x, y, z * sign] })));
    return [...single, ...sides];
}

/** The same numbers twice, the second time with every third one (z) turned round if it is `mirrored`. */
function twice(values, mirrored = false) {
    const out = new values.constructor(values.length * 2);
    out.set(values);
    for (let i = 0; i < values.length; i++) out[values.length + i] = mirrored && i % 3 === 2 ? -values[i] : values[i];
    return out;
}

/**
 * rig: { points, triangles, bones, fins?: [how many of the last triangles belong to each kind of fin, the most important first] }, raw: ArrayBuffer with, one after the other, place, direction, place in the painting, weights, roughness, bones, triangles and, if it can be dressed (`grow`), what each point belongs to (PIECE).
 * -> { positions, normals, uvs, weights, rough, bones: four for each point, places in the list of bonesOf(), pieces, index: both halves of the body, then of one kind of fin after the other, ends: where the body and each of the fins end in it }
 */
export const WING = -2; // how rough a wing is said to be: -1 are fins
export function surfaceOf({ points, triangles, bones, fins = [], grow }, raw) {
    let from = 0;
    const take = (Kind, count) => { const part = new Kind(raw, from, count); from += part.byteLength; return part; };
    const positions = take(Float32Array, points * 3), normals = take(Float32Array, points * 3), uvs = take(Float32Array, points * 2), weights = take(Float32Array, points * 4);
    const rough = take(Float32Array, points), held = take(Uint16Array, points * 4), corners = take(Uint16Array, triangles * 3), pieces = grow ? take(Uint8Array, points) : new Uint8Array(points);
    const order = Object.fromEntries(bonesOf(bones).map(({ key }, i) => [key, i])), of = (side) => bones.map(({ name }) => order[paired(name) ? name + side : name]);
    const left = of('L'), right = of('R'), index = [], ends = [];
    let done = 0;
    [triangles - fins.reduce((sum, one) => sum + one, 0), ...fins].forEach((count, part) => {
        const lone = LONE.includes(grow?.fins?.[part - 1]), other = [];
        for (let i = 0; i < count; i++) {
            const [a, b, c] = corners.subarray((done + i) * 3);
            index.push(a, b, c);
            if (!lone) other.push(a + points, c + points, b + points); // a mirror image runs the other way round
        }
        for (const corner of other) index.push(corner);
        done += count;
        ends.push(index.length);
    });
    return { positions: twice(positions, true), normals: twice(normals, true), uvs: twice(uvs), weights: twice(weights), rough: twice(Float32Array.from(rough, (value, i) => (grow && pieces[i] === PIECE.wing ? WING : value))), pieces: twice(pieces), bones: Uint16Array.from([...held].map((bone) => left[bone]).concat([...held].map((bone) => right[bone]))), index: Uint16Array.from(index), ends };
}
