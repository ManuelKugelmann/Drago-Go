// The arms of dragons as 3D forms hang free beside a narrow breast, whatever their kind and mood (data/dragonStances.js, data/dragonBreasts.js, form/reshape.js).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { Euler, Matrix4, Quaternion, Vector3 } from 'three';
import { BREASTS, breastOf } from '../src/data/dragonBreasts.js';
import { KIND_FORMS } from '../src/data/dragonForms.js';
import { STANCES } from '../src/data/dragonStances.js';
import { poseOf } from '../src/dragons/form/poses.js';
import { reshaped } from '../src/dragons/form/reshape.js';
import { PIECE, surfaceOf } from '../src/dragons/form/rig.js';
import { tintOf } from '../src/dragons/form/tint.js';

const file = (name) => new URL(`../public/art/dragons/form/${name}`, import.meta.url), ONE = new Vector3(1, 1, 1);
function formOf(species, name, look = null) {
    const rig = JSON.parse(readFileSync(file(`${name}-coarse.json`))), raw = readFileSync(file(`${name}-coarse.bin`)), surface = surfaceOf(rig, raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length)), dragon = { species, seed: 7, look };
    return { rig, surface, net: reshaped(rig, surface, dragon, { growth: 0.6, colours: tintOf(dragon) }) };
}
/** Where the points of its left side are while it stands: { arm, trunk, joint(key) } */
function standing({ rig, surface, net }, arms) {
    const { bones } = net, at = Object.fromEntries(bones.map((bone) => [bone.key, bone.at])), { hip, turns } = poseOf({ at, tip: rig.sockets.tailTip.at, wings: rig.wings }, 'stand', 0, { arms }), world = {}, moved = {};
    for (const { key, up, at: here } of bones) {
        const [x, y, z, order = 'XYZ'] = turns[key] ?? [0, 0, 0], step = new Matrix4().compose(new Vector3(...(up ? here.map((value, k) => value - at[up][k]) : hip)), new Quaternion().setFromEuler(new Euler(x, y, z, order)), ONE);
        world[key] = up ? world[up].clone().multiply(step) : step;
        moved[key] = world[key].clone().multiply(new Matrix4().makeTranslation(...here.map((value) => -value)));
    }
    const arm = [], trunk = [];
    for (let i = 0; i < surface.positions.length / 6; i++) {
        if (surface.pieces[i] !== PIECE.body || surface.rough[i] < 0 || surface.rough[i] > 1.5) continue;
        const was = new Vector3().fromArray(net.positions, i * 3), now = new Vector3();
        let share = 0;
        for (let k = i * 4; k < i * 4 + 4; k++) { const { key } = bones[surface.bones[k]], weight = surface.weights[k]; now.addScaledVector(was.clone().applyMatrix4(moved[key]), weight); if (key.startsWith('fore')) share += weight; }
        if (share > 0.75) arm.push(now); else if (share < 0.25) trunk.push(now);
    }
    return { arm, trunk, joint: (key) => new Vector3(...at[key]).applyMatrix4(moved[key]) };
}
const widest = (points, joint) => points.reduce((most, { x, y, z }) => (Math.abs(y - joint.y) < 0.03 && x > joint.x - 0.03 ? Math.max(most, z) : most), 0);

test('in every mood the elbows are off the breast and the wrists beside the body', () => {
    for (const [species, name] of Object.entries(KIND_FORMS)) {
        const form = formOf(species, name);
        for (const [mood, { arms }] of Object.entries(STANCES)) {
            const { arm, trunk, joint } = standing(form, arms), elbow = joint('fore2L'), wrist = joint('fore3L'), inner = Math.min(...arm.filter(({ y }) => Math.abs(y - elbow.y) < 0.025).map(({ z }) => z));
            assert.ok(inner > widest(trunk, elbow) - 0.024 && elbow.z > widest(trunk, elbow) + 0.03, `${species}, ${mood}: an arm in its breast`); // the skin under its arm may touch
            assert.ok(wrist.z > widest(trunk, wrist) + 0.02, `${species}, ${mood}: a hand in its body`);
        }
    }
});

test('a breast gets narrower in front, its back stays, and what faces outwards still does', () => {
    const { rig, surface, net } = formOf('frostling', 'frostling'), bird = formOf('frostling', 'frostling', { breast: 'bird' }).net, broad = formOf('frostling', 'frostling', { breast: 'broad' }).net, count = surface.positions.length / 3;
    const chest = rig.bones.find(({ name }) => name === 'chest').at[1], key = net.bones.findIndex((bone) => bone.key === 'chest');
    const wide = ({ positions }) => { let most = 0; for (let i = 0; i < count; i++) for (let k = i * 4; k < i * 4 + 4; k++) if (surface.bones[k] === key && surface.weights[k] > 0.7 && Math.abs(surface.positions[i * 3 + 1] - chest) < 0.08) most = Math.max(most, positions[i * 3 + 2]); return most; };
    assert.ok(wide(bird) < wide(net) - 0.004 && wide(net) < wide(broad) - 0.002, [bird, net, broad].map(wide).join());
    for (let i = 0; i < count; i++) if (surface.pieces[i] === PIECE.body) assert.ok(Math.abs(Math.hypot(...net.normals.subarray(i * 3, i * 3 + 3)) - 1) < 0.02 && net.normals[i * 3 + 2] * surface.normals[i * 3 + 2] >= 0);
    assert.equal(breastOf({ species: 'frostling', look: { breast: 'toString' } }), BREASTS.lean);
    assert.equal(breastOf({ species: 'kohlebauch' }), BREASTS.broad);
});
