// The net of a 3D form that is finer where it bends most (src/dragons/form/finer.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { KIND_FORMS } from '../src/data/dragonForms.js';
import { finer } from '../src/dragons/form/finer.js';
import { PIECE, surfaceOf } from '../src/dragons/form/rig.js';

const part = (name) => readFileSync(new URL(`../public/art/dragons/form/${name}`, import.meta.url));
function netOf(kind) {
    const raw = part(`${kind}-coarse.bin`), surface = surfaceOf(JSON.parse(part(`${kind}-coarse.json`)), raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength)), { positions, normals, weights, bones: held, index, pieces, rough } = surface;
    return { net: { positions, normals, weights, held, index }, bends: (point) => pieces[point] === PIECE.body && rough[point] >= 0 && rough[point] < 1.5, uvs: surface.uvs };
}
/** How many times each edge is there, told by where its ends are: the net is of one piece where a seam of its painting runs, too. */
function edgesOf({ positions, index }) {
    const places = new Map(), idOf = (point) => { const key = [0, 1, 2].map((k) => positions[point * 3 + k].toFixed(4)).join(); if (!places.has(key)) places.set(key, places.size); return places.get(key); }, all = new Map();
    for (let i = 0; i < index.length; i += 3) for (const [a, b] of [[0, 1], [1, 2], [2, 0]]) { const [p, q] = [idOf(index[i + a]), idOf(index[i + b])]; if (p !== q) { const key = p < q ? `${p} ${q}` : `${q} ${p}`; all.set(key, (all.get(key) ?? 0) + 1); } }
    return [...all.values()].filter((many) => many === 1).length;
}

test('finer: no gap opens, the points that were there stay, the new ones hang on the same bones', () => {
    for (const kind of ['kaktuskralle', 'felsenpurzel', 'plitschling'].filter((name) => Object.hasOwn(KIND_FORMS, name))) {
        const { net, bends, uvs } = netOf(kind), count = net.positions.length / 3, out = finer(net, { uv: [uvs, 2] }, bends), all = out.positions.length / 3;
        assert.ok(all > count * 1.1 && all < count * 2 && out.index.length < net.index.length * 2, `${kind}: ${count} -> ${all}`);
        assert.deepEqual(out.positions.subarray(0, count * 3), net.positions);
        assert.equal(out.more.uv.length, all * 2);
        assert.ok(edgesOf(out) <= edgesOf(net), `${kind}: ${edgesOf(net)} -> ${edgesOf(out)} open edges`);
        for (let i = count; i < all; i++) {
            const sum = [0, 1, 2, 3].reduce((total, k) => total + out.weights[i * 4 + k], 0);
            assert.ok(Math.abs(sum - 1) < 1e-3 && Math.abs(Math.hypot(...out.normals.subarray(i * 3, i * 3 + 3)) - 1) < 1e-3, `${kind}, ${i}`);
        }
    }
});

test('finer: a corner of a ball gets rounder, what is flat stays as it is', () => {
    const net = (normals) => ({ positions: Float32Array.of(1, 0, 0, 0, 1, 0, 0, 0, 1), normals, weights: Float32Array.of(1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0), held: new Uint16Array(12), index: Uint16Array.of(0, 1, 2) });
    const ball = finer(net(Float32Array.of(1, 0, 0, 0, 1, 0, 0, 0, 1)), {}, () => true);
    assert.equal(ball.index.length, 12);
    for (let i = 3; i < 6; i++) { const far = Math.hypot(...ball.positions.subarray(i * 3, i * 3 + 3)); assert.ok(far > 0.85 && far <= 1.0, `${far}`); }
    const s = Math.sqrt(1 / 3), flat = finer(net(Float32Array.of(s, s, s, s, s, s, s, s, s)), {}, () => true);
    assert.deepEqual([...flat.index], [0, 1, 2]);
    assert.equal(finer(net(Float32Array.of(1, 0, 0, 0, 1, 0, 0, 0, 1)), {}, (point) => point > 0).index.length, 6);
});
