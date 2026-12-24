// A dragon as a 3D form: its bones and the numbers of its surface, out of what the workshop made (one half, the other is its mirror image). Pure.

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
 * rig: { points, triangles, bones }, raw: ArrayBuffer with, one after the other, place, direction, place in the painting, weights, roughness, bones and triangles.
 * -> { positions, normals, uvs, weights, rough, bones: four for each point, places in the list of bonesOf(), index }
 */
export function surfaceOf({ points, triangles, bones }, raw) {
    let from = 0;
    const take = (Kind, count) => { const part = new Kind(raw, from, count); from += part.byteLength; return part; };
    const positions = take(Float32Array, points * 3), normals = take(Float32Array, points * 3), uvs = take(Float32Array, points * 2), weights = take(Float32Array, points * 4);
    const rough = take(Float32Array, points), held = take(Uint16Array, points * 4), corners = take(Uint16Array, triangles * 3);
    const order = Object.fromEntries(bonesOf(bones).map(({ key }, i) => [key, i])), of = (side) => bones.map(({ name }) => order[paired(name) ? name + side : name]);
    const left = of('L'), right = of('R'), index = new Uint16Array(triangles * 6);
    for (let i = 0; i < triangles; i++) {
        const [a, b, c] = corners.subarray(i * 3);
        index.set([a, b, c], i * 3);
        index.set([a + points, c + points, b + points], (triangles + i) * 3); // a mirror image runs the other way round
    }
    return { positions: twice(positions, true), normals: twice(normals, true), uvs: twice(uvs), weights: twice(weights), rough: twice(rough), bones: Uint16Array.from([...held].map((bone) => left[bone]).concat([...held].map((bone) => right[bone]))), index };
}
