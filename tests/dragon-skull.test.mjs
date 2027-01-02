// The back of the head of a dragon as a 3D form (src/dragons/form/skull.js): round, and running down into its nape; its face stays as it is.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { KIND_FORMS } from '../src/data/dragonForms.js';
import { EYE_SIZE } from '../src/dragons/form/eyeballs.js';
import { bonesOf, PIECE, surfaceOf } from '../src/dragons/form/rig.js';
import { evened } from '../src/dragons/form/skull.js';

const file = (name) => readFileSync(new URL(`../public/art/dragons/form/${name}`, import.meta.url));
const KINDS = [...new Set(Object.values(KIND_FORMS))].map((name) => {
    const rig = JSON.parse(file(`${name}-coarse.json`)), raw = file(`${name}-coarse.bin`), surface = surfaceOf(rig, raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength));
    const order = Object.fromEntries(bonesOf(rig.bones).map(({ key }, i) => [key, i])), eye = { at: rig.sockets.eyeL.at, half: EYE_SIZE }, positions = surface.positions.slice();
    return { name, surface, order, eye, positions, ...evened(surface, positions, order, eye) };
});
const at = (list, i) => [list[i * 3], list[i * 3 + 1], list[i * 3 + 2]], far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

test('the face, the horns and all below the neck stay where they are', () => {
    for (const { name, surface, order, eye, positions, normals } of KINDS) for (let i = 0; i < surface.pieces.length; i++) {
        const held = [0, 1, 2, 3].reduce((sum, k) => sum + ([order.head, order.jaw, order.neck2].includes(surface.bones[i * 4 + k]) ? surface.weights[i * 4 + k] : 0), 0);
        if (surface.pieces[i] === PIECE.body && held && surface.positions[i * 3] < eye.at[0]) continue;
        assert.deepEqual(at(positions, i), at(surface.positions, i), name);
        assert.deepEqual(at(normals, i), at(surface.normals, i), name);
    }
});

test('nothing tears: what lay in one place still does, both halves are alike, and the head keeps its size', () => {
    for (const { name, surface, positions } of KINDS) {
        const places = new Map(), half = surface.pieces.length / 2;
        let most = 0;
        for (let i = 0; i < surface.pieces.length; i++) {
            if (surface.pieces[i] !== PIECE.body || surface.rough[i] < 0 || surface.rough[i] > 1.5) continue;
            const key = at(surface.positions, i).map((value) => Math.round(value * 1e5)).join(' '), here = at(positions, i);
            if (!places.has(key)) places.set(key, here);
            assert.ok(far(places.get(key), here) < 2e-5, name);
            most = Math.max(most, far(here, at(surface.positions, i)));
            if (i < half) { const [x, y, z] = at(positions, i + half); assert.ok(far([x, y, -z], here) < 2e-3, `${name}: ${far([x, y, -z], here)}`); }
        }
        assert.ok(most > 0.002 && most < 0.04, `${name}: ${most}`);
    }
});

test('no hole in the crown: every edge of the skin there belongs to two triangles', () => {
    for (const { name, surface: { positions, pieces, index, ends }, eye } of KINDS) {
        const edges = new Map(), onCrown = (i) => pieces[i] === PIECE.body && positions[i * 3 + 1] > eye.at[1] + 0.06 && Math.abs(positions[i * 3 + 2]) < 0.06; // farther aside its ears begin, which are open at their rims
        const key = (i) => at(positions, i).map((value) => Math.round(value * 1e4)).join(' ');
        for (let i = 0; i < ends[0]; i++) {
            const [a, b] = [index[i], index[i % 3 === 2 ? i - 2 : i + 1]], edge = [key(a), key(b)].sort().join(' | ');
            if (onCrown(a) && onCrown(b) && key(a) !== key(b)) edges.set(edge, (edges.get(edge) ?? 0) + 1);
        }
        assert.ok(edges.size > 20, name);
        assert.deepEqual([...edges].filter(([, many]) => many < 2), [], name);
    }
});

test('it is rounder than before: neighbours look more nearly the same way', () => {
    for (const { name, surface, positions, order, eye } of KINDS) {
        const bend = (points) => { // how far the triangles behind its eyes lean against each other
            const sides = new Map();
            let sum = 0, many = 0;
            for (let k = 0; k < surface.ends[0]; k += 3) {
                const three = [0, 1, 2].map((n) => surface.index[k + n]);
                if (!three.every((i) => surface.pieces[i] === PIECE.body && surface.bones[i * 4] === order.head && surface.rough[i] >= 0 && surface.rough[i] < 1.5 && surface.positions[i * 3] < eye.at[0] - 0.06)) continue;
                const [a, b, c] = three.map((i) => at(points, i)), u = b.map((value, i) => value - a[i]), v = c.map((value, i) => value - a[i]), out = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], long = Math.hypot(...out) || 1;
                three.forEach((i, n) => {
                    const key = [i, three[(n + 1) % 3]].sort((p, q) => p - q).join(' '), other = sides.get(key);
                    if (other) { sum += Math.acos(Math.min(1, Math.max(-1, out.reduce((all, value, j) => all + (value / long) * other[j], 0)))); many++; } else sides.set(key, out.map((value) => value / long));
                });
            }
            return sum / many;
        };
        assert.ok(bend(positions) < bend(surface.positions) * 0.97, `${name}: ${bend(surface.positions)} -> ${bend(positions)}`);
    }
});

test('what is rooted in the head goes along with the skin there, and far from it nothing does', () => {
    const { along, surface, positions, eye } = KINDS[0];
    let best = 0;
    for (let i = 0; i < surface.pieces.length; i++) if (far(at(positions, i), at(surface.positions, i)) > far(at(positions, best), at(surface.positions, best))) best = i;
    assert.ok(Math.hypot(...along(at(surface.positions, best))) > 0.001);
    assert.ok(Math.hypot(...along(eye.at)) < 0.0015);
    assert.deepEqual(along([9, 9, 9]), [0, 0, 0]);
});
