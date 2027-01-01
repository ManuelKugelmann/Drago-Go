// The dragon as a 3D form (src/dragons/form/), on trial: its files fit together, its bones move without tearing, and the page's numbers.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { Bone, Euler, Quaternion, Vector3 } from 'three';
import { NATURES } from '../src/data/dragonMoods.js';
import { STANCES } from '../src/data/dragonStances.js';
import { WING_TYPES } from '../src/data/dragonWingTypes.js';
import { FLYING, placeInFlight } from '../src/dragons/form/flight.js';
import { curlsOf, LONE, SMALL_CURLS, TAIL_CURLS } from '../src/data/dragonFormParts.js';
import { KIND_BUILDS, OTHER_WINGS, WINGS_OF_SORT, wingTypesOf } from '../src/data/dragonBuilds.js';
import { DRAGON_FORMS, KIND_FORMS, PAINTED } from '../src/data/dragonForms.js';
import { SORTS } from '../src/data/dragonGrowths.js';
import { NECKS } from '../src/data/dragonNecks.js';
import { STATURES } from '../src/data/dragonStatures.js';
import { SPECIES } from '../src/data/dragons.js';
import { asPainted } from '../src/dragons/kinds.js';
import { FOOTING, footingOf, spotsUnder } from '../src/dragons/form/footing.js';
import { EYEBALL } from '../src/dragons/form/eyeballs.js';
import { bonesOf, PIECE, surfaceOf } from '../src/dragons/form/rig.js';
import { limbTurns } from '../src/dragons/form/aim.js';
import { airyOf, legTurns, lidsAt, poseOf } from '../src/dragons/form/poses.js';
import { strideOf } from '../src/dragons/form/steps.js';
import { reshaped } from '../src/dragons/form/reshape.js';
import { CARD } from '../src/dragons/form/shade.js';
import { measureOf, settled, STILL, tailLiftOf } from '../src/dragons/form/settle.js';
import { eyesOf, tintOf } from '../src/dragons/form/tint.js';
import { formFor, isUnpainted } from '../src/dragons/form/which.js';
import { SIDES } from '../src/dragons/form/shade.js';
import { eyeFrom } from '../src/dragons/form/eye.js';
import { headingOf, movesOf } from '../src/dragons/form/moves.js';
import { fitted } from '../src/dragons/painted/headroom.js';
import { DRAWN } from '../src/dragons/painted/stand-in.js';
import { act, createMotion, frameOf, letLookAhead, letMorph, letTurn, step, stillFrame } from '../src/dragons/painted/motion.js';
import { seeded } from '../src/dragons/random.js';
import { firstLine, paceLine, paceOf, placeLine } from '../src/dev/pace-note.js';

const FORMS = [...DRAGON_FORMS.map((form) => form.file), ...Object.values(KIND_FORMS).map((name) => `${name}-coarse`), ...PAINTED.forms.map((name) => `${name}-painted-coarse`)], file = (name) => new URL(`../public/art/dragons/form/${name}`, import.meta.url);
const rigOf = (name) => JSON.parse(readFileSync(file(`${name}.json`)));
const restOf = (rig) => ({ at: Object.fromEntries(bonesOf(rig.bones).map(({ key, at }) => [key, at])), tip: rig.sockets.tailTip.at });

test('3D form: every bone hangs on one that comes before it, pairs mirror each other', () => {
    for (const name of FORMS) {
        const bones = bonesOf(rigOf(name).bones), seen = new Set();
        for (const { key, up } of bones) { assert.ok(up === null || seen.has(up), key); seen.add(key); }
        assert.equal(seen.size, bones.length);
        const of = (key) => bones.find((bone) => bone.key === key).at;
        assert.deepEqual(of('hind1R'), [of('hind1L')[0], of('hind1L')[1], -of('hind1L')[2]]);
    }
});

test('3D form: a raised arm points where it shall, however it was painted', () => {
    const ways = [[1, 0.1, 0.25], [1.2, 1, 0.1], [0.5, 1, 0]];
    for (const name of Object.values(KIND_FORMS)) {
        const { at } = restOf(rigOf(`${name}-coarse`)), joints = [1, 2, 3, 4].map((i) => at[`fore${i}L`]), held = new Quaternion();
        limbTurns(joints, ways).forEach((turn, i) => {
            held.multiply(new Quaternion().setFromEuler(new Euler(...turn)));
            const goes = new Vector3(...joints[i + 1]).sub(new Vector3(...joints[i])).applyQuaternion(held);
            assert.ok(goes.angleTo(new Vector3(...ways[i])) < 1e-3, `${name} ${i}`);
        });
    }
});

test('3D form: the surface is whole, both halves, and every point is held by its bones', () => {
    for (const name of FORMS) {
        const rig = rigOf(name), raw = readFileSync(file(`${name}.bin`)), surface = surfaceOf(rig, raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length)), count = bonesOf(rig.bones).length;
        assert.ok(existsSync(file(`${name}.webp`)));
        assert.equal(surface.positions.length, rig.points * 6);
        const once = (rig.fins ?? []).filter((_, i) => LONE.includes(rig.grow?.fins[i])).reduce((sum, count) => sum + count, 0);
        assert.equal(surface.index.length, rig.triangles * 6 - once * 3);
        assert.equal(surface.ends.length, 1 + (rig.fins?.length ?? 0));
        assert.equal(surface.ends.at(-1), surface.index.length);
        for (let i = 1; i < surface.ends.length; i++) for (let k = surface.ends[i - 1]; k < surface.ends[i]; k++) assert.ok(surface.rough[surface.index[k]] < 0, 'only fins can be left out');
        assert.ok(surface.index.every((corner) => corner < rig.points * 2) && surface.bones.every((bone) => bone < count));
        for (let i = 0; i < rig.points * 2; i++) assert.ok(Math.abs(surface.weights.subarray(i * 4, i * 4 + 4).reduce((sum, one) => sum + one, 0) - 1) < 0.01);
        assert.equal(surface.positions[rig.points * 3 + 2], -surface.positions[2]);
        assert.equal(surface.positions[rig.points * 3 + 1], surface.positions[1]);
    }
});

test('3D form: what walks on the map is light', () => {
    for (const name of Object.values(KIND_FORMS)) {
        const { points, triangles, skin } = rigOf(`${name}-coarse`);
        assert.ok(points <= 1950 && triangles <= 2200, `${name}: ${points} points, ${triangles} triangles of one half`);
        assert.equal(skin.deep, 0, 'its scales are painted on: no picture of its own for them');
    }
});

test('3D form: feet go along with their own leg, not with the belly near them', () => {
    for (const name of FORMS) {
        const rig = rigOf(name), raw = readFileSync(file(`${name}.bin`)), { positions, weights, bones: held, rough } = surfaceOf(rig, raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length)), bones = bonesOf(rig.bones), { at } = restOf(rig);
        for (const leg of ['hind', 'fore']) {
            const ankle = at[`${leg}4L`];
            if (ankle[1] > 0.1) continue; // hands
            for (let i = 0; i < rig.points; i++) {
                const [x, y, z] = positions.subarray(i * 3, i * 3 + 3);
                if (rough[i] < 0 || y > ankle[1] - 0.02 || Math.hypot(x - ankle[0], z - ankle[2]) > 0.12) continue;
                for (let k = 0; k < 4; k++) assert.ok(weights[i * 4 + k] < 0.1 || bones[held[i * 4 + k]].key.startsWith(leg), `${name}: ${bones[held[i * 4 + k]].key} holds the foot of ${leg}`);
            }
        }
    }
});

test('3D form: its triangles face outwards, else the contour lies over the painting', () => {
    for (const name of FORMS) {
        const rig = rigOf(name), raw = readFileSync(file(`${name}.bin`)), { positions, normals, index, rough } = surfaceOf(rig, raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length));
        let out = 0, all = 0;
        for (let i = 0; i < index.length; i += 3) {
            const [a, b, c] = [0, 1, 2].map((k) => new Vector3().fromArray(positions, index[i + k] * 3));
            if (rough[index[i]] < 0 || rough[index[i]] > 1.5) continue; // cards, and what lies behind its lips, have no contour
            all++;
            if (b.sub(a).cross(c.sub(a)).dot(new Vector3().fromArray(normals, index[i] * 3)) > 0) out++;
        }
        assert.ok(out / all > 0.98, `${name}: ${out} of ${all}`);
    }
});

test('3D form: its mouth is cut open: the lower lip goes with the jaw, the corner and the upper one stay', () => {
    for (const name of Object.values(KIND_FORMS)) {
        const rig = rigOf(`${name}-coarse`), raw = readFileSync(file(`${name}-coarse.bin`)), { positions, weights, bones: held, rough, pieces } = surfaceOf(rig, raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length)), jaw = bonesOf(rig.bones).findIndex(({ key }) => key === 'jaw');
        const goes = (i) => [0, 1, 2, 3].reduce((sum, k) => sum + (held[i * 4 + k] === jaw ? weights[i * 4 + k] : 0), 0), spots = new Map();
        for (let i = 0; i < rig.points; i++) {
            if (pieces[i] !== PIECE.body || rough[i] > 1.5) continue;
            const key = positions.subarray(i * 3, i * 3 + 3).join(' ');
            spots.set(key, [...(spots.get(key) ?? []), goes(i)]);
        }
        const lips = [...spots.values()].filter((all) => all.length > 1 && Math.min(...all) < 0.01 && Math.max(...all) > 0.05);
        assert.ok(rig.cut && lips.length >= 5, `${name}: ${lips.length} spots where its lips meet`);
        assert.ok(lips.some((all) => Math.max(...all) > 0.95), `${name}: in front the lower lip goes all the way`);
        const [headX, headY] = rig.head, [long, deep, broad] = rig.face; // it is cut where shade.js draws the line
        for (const [key, all] of spots) {
            if (all.length < 2 || Math.min(...all) > 0.01 || Math.max(...all) < 0.05) continue;
            const [x, y, z] = key.split(' ').map(Number), round = Math.atan2(Math.abs(z) / broad, (x - headX - 0.1) / long), off = (headY - y) / deep - rig.lips.reduce((sum, one) => sum * Math.min(round, 1.2) + one, 0) - 0.0025 * Math.exp(-round * round * 9);
            assert.ok(Math.abs(off) < 0.001, `${name}: its lips part ${off} beside their line`);
        }
        for (const inside of [2, 3, 4]) assert.ok(rough.subarray(0, rig.points).includes(inside), `${name}: gums, tongue and teeth`);
    }
});

test('3D form: its tail gets thinner all the way, without a lump', () => {
    for (const name of Object.values(KIND_FORMS)) {
        if (name === 'moosruecken') continue; // the moss lies thick on it
        const rig = rigOf(`${name}-coarse`), raw = readFileSync(file(`${name}-coarse.bin`)), { positions, weights, bones: held, pieces } = surfaceOf(rig, raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length)), bones = bonesOf(rig.bones), { at, tip } = restOf(rig);
        const line = [1, 2, 3, 4, 5, 6].map((i) => at[`tail${i}`]).concat([tip]), tails = new Set(bones.map(({ key }, i) => (key.startsWith('tail') ? i : -1))), thick = Array.from({ length: 12 }, () => []);
        for (let i = 0; i < rig.points; i++) {
            if (pieces[i] !== PIECE.body || [0, 1, 2, 3].reduce((sum, k) => sum + (tails.has(held[i * 4 + k]) ? weights[i * 4 + k] : 0), 0) < 0.95) continue;
            let best = [Infinity, 0];
            for (let j = 0; j < 6; j++) {
                const [a, b] = [line[j], line[j + 1]], way = [b[0] - a[0], b[1] - a[1]], off = [positions[i * 3] - a[0], positions[i * 3 + 1] - a[1]], t = Math.min(1, Math.max(0, (off[0] * way[0] + off[1] * way[1]) / (way[0] ** 2 + way[1] ** 2)));
                const far = Math.hypot(off[0] - way[0] * t, off[1] - way[1] * t, positions[i * 3 + 2]);
                if (far < best[0]) best = [far, (j + t) / 6];
            }
            thick[Math.min(11, Math.floor(best[1] * 12))].push(best[0]);
        }
        let least = Infinity;
        thick.filter((all) => all.length > 5).forEach((all, k) => {
            const mean = all.reduce((sum, one) => sum + one, 0) / all.length;
            assert.ok(mean < least * 1.12 + 0.003, `${name}: ${mean} at ${k}, ${least} before it`);
            least = Math.min(least, mean);
        });
    }
});

test('3D form: its knees stay bent ahead at every step, and no leg is stretched', () => {
    for (const name of Object.values(KIND_FORMS)) {
        const rest = restOf(rigOf(`${name}-coarse`)), { at } = rest, slope = (a, b) => Math.atan2(at[b][1] - at[a][1], at[b][0] - at[a][0]), knee = slope('hind2L', 'hind3L') - slope('hind1L', 'hind2L');
        for (const action of ['stand', 'walk', 'sit', 'lie']) for (let i = 0; i < 60; i++) {
            const bend = -Math.sin(knee + (poseOf(rest, action, i / 60).turns.hind2L?.[2] ?? 0));
            assert.ok(bend > 0.15, `${name} ${action} ${i}: ${bend}`);
        }
    }
});

test('3D form: a leg reaches the place it wants to', () => {
    const joints = [[0, 1], [0.2, 0.5], [0, 0]], hip = [0.1, 0.9], goal = [0.3, 0.1], [first, second, third] = legTurns(joints, hip, goal, 0.2, 0.05);
    const slope = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]), long = Math.hypot(0.2, 0.5), one = slope(joints[0], joints[1]) + first + 0.05, two = slope(joints[1], joints[2]) + first + 0.05 + second;
    const end = [hip[0] + long * (Math.cos(one) + Math.cos(two)), hip[1] + long * (Math.sin(one) + Math.sin(two))];
    assert.ok(Math.hypot(end[0] - goal[0], end[1] - goal[1]) < 0.001, String(end));
    assert.ok(Math.abs(first + second + third + 0.2 + 0.05) < 1e-9, 'the foot rolls as told, whatever the trunk does');
});

test('3D form: every pose names only bones that exist, is made of numbers, and nothing jumps from picture to picture', () => {
    for (const name of FORMS) {
        const rest = restOf(rigOf(name));
        for (const action of ['stand', 'walk', 'fly']) {
            let before = null;
            for (let i = 0; i <= 240; i++) {
                const { hip, turns } = poseOf(rest, action, i / 120, { look: 0.5 });
                for (const [key, turn] of Object.entries(turns)) {
                    assert.ok(key in rest.at, key);
                    assert.ok(turn.slice(0, 3).every(Number.isFinite), `${name} ${action} ${key}`);
                    if (before) assert.ok(turn.slice(0, 3).every((value, k) => Math.abs(Math.sin((value - before.turns[key][k]) / 2)) < 0.12), `${name} ${action} ${key} at ${i}`);
                }
                assert.ok(hip.every(Number.isFinite));
                before = { hip, turns };
            }
        }
    }
});

test('3D form: it blinks now and then, and its eyes are open else', () => {
    const lids = Array.from({ length: 1000 }, (_, i) => lidsAt(i / 100));
    assert.ok(Math.max(...lids) > 0.9 && lids.every((lid) => lid >= 0 && lid <= 1));
    assert.ok(lids.filter((lid) => lid === 0).length > 900);
});

test('dev pages: how smoothly something ran', () => {
    assert.equal(paceOf([], []), null);
    const found = paceOf([...Array(19).fill(10), 30], Array(20).fill(2));
    assert.equal(found.late, 0.05);
    assert.equal(found.work, 2);
    assert.equal(paceLine('1 Drache', found), '1 Drache: 91 Bilder/s, 5 % zu spät, 2,0 bis 2,0 ms');
    assert.equal(paceLine('1 Drache', paceOf([20, 20], [])), '1 Drache: 50 Bilder/s, 0 % zu spät');
    assert.equal(placeLine('Karte', 1234, paceOf([20, 20], []), 1), 'Karte: nach 1,2 s da, 50 Bilder/s, 0 % zu spät, längstes 20 ms, Stufe 1');
    assert.equal(placeLine('Küche', 800, paceOf([100, 100], []), 0, { after: 14100, found: paceOf([25, 25], []), step: '2' }), 'Küche: nach 0,8 s da, 10 Bilder/s, 0 % zu spät, längstes 100 ms, Stufe 0; 14 s später Stufe 2: 40 Bilder/s');
    assert.equal(firstLine(240.4), 'Als er kam, stand das Bild höchstens 240 ms');
    assert.equal(firstLine(0), 'Er kam nicht');
    assert.equal(placeLine('Karte', 1234, null, 0), 'Karte: nach 1,2 s da, kein Bild, Stufe 0');
    assert.equal(placeLine('Karte', 1234, null, 0, null, { each: 3.42, share: 0.206 }), 'Karte: nach 1,2 s da, kein Bild, Stufe 0; 3D: Chip 3,4 ms je Bild, 21 % der Zeit');
});

test('a paw that stands goes back as far as the dragon goes ahead', () => {
    for (const name of FORMS) {
        const list = bonesOf(rigOf(name).bones), at = Object.fromEntries(list.map((bone) => [bone.key, bone.at])), rest = { at, tip: rigOf(name).sockets.tailTip.at }, stride = strideOf(at);
        assert.ok(stride > 0.1 && stride < 0.4, `${name}: ${stride}`);
        const ankle = (time) => {
            const { hip, turns } = poseOf(rest, 'walk', time), [a, b, c] = [1, 2, 3].map((i) => at[`hind${i}L`]), lean = turns.hip[2], away = [a[0] - at.hip[0], a[1] - at.hip[1]];
            let [x, y, turn] = [hip[0] + Math.cos(lean) * away[0] - Math.sin(lean) * away[1], hip[1] + Math.sin(lean) * away[0] + Math.cos(lean) * away[1], lean];
            for (const [i, from, to] of [[1, a, b], [2, b, c]]) { turn += turns[`hind${i}L`][2]; const [dx, dy] = [to[0] - from[0], to[1] - from[1]]; x += Math.cos(turn) * dx - Math.sin(turn) * dy; y += Math.sin(turn) * dx + Math.cos(turn) * dy; }
            return x;
        };
        assert.ok(Math.abs(ankle(0.1) - ankle(0.4) - stride * 0.3) < 0.02, `${name}: ${ankle(0.1) - ankle(0.4)} instead of ${stride * 0.3}`);
    }
});

test('a dragon of a kind with a form stands as a form, unless it wears a thing no form has', () => {
    const forms = { frostling: 'frostling' };
    assert.equal(formFor({ species: 'frostling' }, forms), 'frostling');
    assert.equal(formFor({ species: 'frostling', look: {} }, forms), 'frostling');
    assert.equal(formFor({ species: 'frostling', look: { horns: 'ram', eyes: 'bold' } }, forms), 'frostling');
    assert.equal(formFor({ species: 'frostling', look: { wears: 'cap' } }, forms), null);
    assert.equal(formFor({ species: 'glutnase' }, forms), null);
    assert.equal(formFor({ species: 'toString' }, forms), null);
});

test('a form that is painted over fits the one it was painted over, and is only shown when it is asked for', () => {
    const [name] = PAINTED.forms, plain = rigOf(`${name}-coarse`), over = rigOf(`${name}-painted-coarse`);
    assert.deepEqual(over.bones, plain.bones);
    assert.deepEqual(over.sockets, plain.sockets);
    assert.equal(over.over.turns.length, SIDES);
    assert.ok(existsSync(file(`${name}-painted-head-coarse.webp`)));
    assert.equal(formFor({ species: 'frostling' }), 'frostling');
    PAINTED.shown = true;
    assert.equal(formFor({ species: 'frostling' }), 'frostling-painted');
    assert.equal(formFor({ species: 'glutnase' }), 'glutnase');
    PAINTED.shown = false;
});

test('3D form: horns and snout grow with the dragon', () => {
    for (const name of Object.values(KIND_FORMS)) {
        const rig = rigOf(`${name}-coarse`), raw = readFileSync(file(`${name}-coarse.bin`)), surface = surfaceOf(rig, raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length)), dragon = { species: name, seed: 7, look: {} };
        const [young, grown] = [0, 1].map((growth) => reshaped(rig, surface, dragon, { growth, colours: tintOf(dragon) }));
        const reach = ({ positions }, own, axis, sign) => { let most = -Infinity; for (let i = 0; i < surface.pieces.length; i++) if (surface.pieces[i] === own && surface.positions[i * 3 + 1] > 0.6) most = Math.max(most, sign * positions[i * 3 + axis]); return most; };
        const high = (net) => reach(net, PIECE.horns, 1, 1) - net.bones.find(({ key }) => key === 'head').at[1], ahead = (net) => reach(net, PIECE.body, 0, 1) - net.bones.find(({ key }) => key === 'head').at[0];
        assert.ok(high(grown) > high(young) + 0.05, `${name}: ${high(young)} ${high(grown)}`);
        assert.ok(ahead(grown) > ahead(young) + 0.03, `${name}: ${ahead(young)} ${ahead(grown)}`);
    }
});

test('3D form: other wings stand on both sides, reach out as far as they should and are light enough', () => {
    const small = ['stubs'];
    for (const name of Object.values(KIND_FORMS)) {
        const rig = rigOf(`${name}-coarse`), raw = readFileSync(file(`${name}-coarse.bin`)), surface = surfaceOf(rig, raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length));
        for (const wingType of Object.keys(WING_TYPES)) {
            const dragon = { species: name, seed: 7, look: { wingType } }, told = `${name} ${wingType}`, net = reshaped(rig, surface, dragon, { growth: 0.6, colours: tintOf(dragon) });
            assert.equal(formFor(dragon), name);
            const { at } = net.bones.find(({ key }) => key === 'wing1L'), winged = net.bones.map(({ key }, i) => (key.startsWith('wing') ? i : -1)).filter((i) => i >= 0), reach = { L: 0, R: 0 };
            for (let i = 0; i < net.positions.length / 3; i++) {
                if (!winged.includes(net.held[i * 4]) || !net.weights[i * 4]) continue;
                const [x, y, z] = net.positions.slice(i * 3, i * 3 + 3), side = z < 0 ? 'R' : 'L';
                reach[side] = Math.max(reach[side], Math.hypot(x - at[0], y - at[1]));
            }
            assert.ok(Math.abs(reach.L - reach.R) < 1e-3 && reach.L > (small.includes(wingType) ? 0.12 : 0.3) && reach.L < 1.2, `${told}: ${reach.L} ${reach.R}`);
            assert.ok(net.positions.every(Number.isFinite) && net.normals.every(Number.isFinite) && net.uvs.every(Number.isFinite), told);
            assert.ok(net.index.length / 3 < 6000, `${told}: ${net.index.length / 3} triangles`);
            const all = net.rough.subarray(net.folds.from, net.sewn.from).filter((rough) => rough !== EYEBALL).filter((rough, i) => rough !== CARD || net.uvs[(net.folds.from + i) * 2 + 1] > 109).length; // feathers on one sheet are cards too
            assert.equal(net.folds.at.length, all * 3, `${told}: all of the wing folds`);
            const [open, shut] = [net.positions.slice(net.folds.from * 3, net.folds.from * 3 + net.folds.at.length), net.folds.at].map((list) => Math.max(...Array.from({ length: list.length / 3 }, (_, i) => Math.hypot(list[i * 3] - at[0], list[i * 3 + 1] - at[1]))));
            assert.ok(shut < open, `${told}: ${shut} folded, ${open} spread`);
        }
    }
});

test('a paw on the ground throws a shade, a lifted one hardly any, and hands none', () => {
    const rest = { hind4L: [0, 0.04, 0.15], hind4R: [0, 0.04, -0.15], fore4L: [0.1, 0.3, 0.2], fore4R: [0.1, 0.3, -0.2], hip: [0, 0.3, 0], tail2: [-0.3, 0.25, 0], tail4: [-0.6, 0.4, 0], head: [0.2, 0.7, 0] };
    const lifted = { ...rest, hind4R: [0.1, 0.18, -0.15] }, [stands, up] = spotsUnder(rest, (bone) => lifted[bone]);
    assert.ok(stands[3] > 0.5 && up[3] < 0.05 && up[2] > stands[2]);
    assert.equal(footingOf(rest).some((bone) => bone.startsWith('fore')), false);
    assert.equal(footingOf({ ...rest, fore4L: [0.1, 0.04, 0.2] }).length, FOOTING);
    assert.ok(spotsUnder(rest, (bone) => lifted[bone], -2).every(([, , , much]) => much === 0));
    const four = { ...rest, fore1L: [0.1, 0.3, 0.1], fore4L: [0.1, 0.04, 0.2], fore4R: [0.1, 0.04, -0.2] }, lain = { ...four, fore1L: [0.1, 0.13, 0.1], hip: [0, 0.12, 0], head: [0.4, 0.1, 0] }, under = (now, bone) => spotsUnder(four, (one) => now[one], 0, true)[footingOf(four, true).indexOf(bone)][3], fore = (now) => under(now, 'fore4L');
    assert.ok(fore(four) > 0.5 && fore(lain) === 0); // where its breast lies on the ground its paws have no shade of their own
    assert.ok(under(four, 'head') === 0 && under(lain, 'head') > 0.3);
});

test('3D form: sitting and lying it stays on the ground, its tail goes round to the side it is told', () => {
    for (const name of Object.values(KIND_FORMS)) {
        const rig = rigOf(`${name}-coarse`), rest = restOf(rig), list = bonesOf(rig.bones);
        for (const action of ['sit', 'lie']) {
            const tips = [1, -1].map((side) => {
                const { hip, turns } = poseOf(rest, action, 0, { breath: 0, wag: 0, swing: 0, side }), bones = Object.fromEntries(list.map(({ key }) => [key, new Bone()]));
                for (const { key, up, at } of list) {
                    bones[key].position.set(...at.map((value, i) => value - (up ? rest.at[up][i] : 0)));
                    bones[key].rotation.set(...(turns[key] ?? [0, 0, 0]));
                    if (up) bones[up].add(bones[key]);
                }
                bones.hip.position.set(...hip);
                bones.hip.updateMatrixWorld(true);
                const where = (key) => bones[key].getWorldPosition(new Vector3());
                for (const { key } of list) if (/hip|hind4|tail/.test(key)) assert.ok(where(key).y > 0 && where(key).y < 0.23, `${name} ${action} ${key}: ${where(key).y}`);
                return where('tail6');
            });
            assert.ok(tips[0].z > 0.05 && tips[1].z < -0.05, `${name} ${action}`);
        }
    }
});

test('3D form: whatever its build and age, it rests on the ground and not in it', () => {
    for (const [species, name] of Object.entries(KIND_FORMS)) {
        const rig = rigOf(`${name}-coarse`), raw = readFileSync(file(`${name}-coarse.bin`)), surface = surfaceOf(rig, raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length));
        for (const [growth, look] of [[0.05, {}], [0.5, { stature: 'stocky' }], [1, {}], [1, { shape: 'roundCheeked' }]]) {
            const dragon = { species, seed: 3, look }, net = reshaped(rig, surface, dragon, { growth, fed: 1, colours: tintOf(dragon) }), lowest = measureOf(net.bones, net, 1 + net.body.head);
            const rest = { at: Object.fromEntries(net.bones.map(({ key, at }) => [key, at])), tip: rig.sockets.tailTip.at, wings: rig.wings };
            for (const action of ['sit', 'lie']) {
                rest.settle = { [action]: settled(rest, action, lowest) };
                const low = lowest(poseOf(rest, action, 0, STILL)), told = `${name} ${action} ${growth} ${JSON.stringify(look)} ${JSON.stringify(low)}`;
                assert.ok(Math.abs(low.trunk) < 0.02 && Math.abs(low.tail) < 0.03, told);
                assert.ok(low.head > -0.03 && low.arms > -0.03 && low.feet > -0.03, told);
                if (action === 'lie') { // in the middle of its place, or a large head would reach out of it
                    const { left, right } = lowest.room(poseOf(rest, action, 0, STILL), 0);
                    assert.ok(right < 0.75 && left < 0.85 && rest.settle.lie.back >= 0 && rest.settle.lie.back < 0.2, `${told} ${left} ${right}`);
                }
                if (action === 'lie') assert.ok(low.head < 0.01 && low.chin < 0.045 && low.wings > 0.08, told); // its head lies on the ground, too, with its chin, and its wings do not hang down through its tail
            }
        }
    }
});

test('3D form: small wings open farther in flight, large ones do not, and none of them without end', () => {
    assert.equal(airyOf(1), 1);
    assert.equal(airyOf(1.3), 1);
    assert.ok(airyOf(0.6) > 1.6 && airyOf(0.1) < 2.5);
    const rest = restOf(rigOf('frostling-coarse')), wide = (airy) => poseOf({ ...rest, airy }, 'fly', 0).wide;
    assert.ok(wide(1.5) > wide(1) * 1.49 && wide(undefined) === wide(1));
    assert.equal(poseOf({ ...rest, airy: 2 }, 'stand', 0).wide, poseOf(rest, 'stand', 0).wide, 'on foot they are as small as they are');
});

test('3D form: only what is seen of a body is measured, not the wing another one took the place of', () => {
    const list = [{ key: 'hip', up: null, at: [0, 0, 0] }, { key: 'neck2', up: 'hip', at: [0.2, 0.3, 0] }, { key: 'head', up: 'neck2', at: [0.3, 0.5, 0] }], corners = 12, positions = new Float32Array(corners * 3), held = new Uint8Array(corners * 4), weights = new Float32Array(corners * 4), rough = new Float32Array(corners).fill(0.5);
    for (let i = 0; i < corners; i++) { positions.set([0, i < 9 ? 0.1 : -5, 0], i * 3); weights[i * 4] = 1; }
    const deep = (index) => measureOf(list, { positions, held, weights, rough, index })({ hip: [0, 0, 0], turns: {} }).rump;
    assert.ok(deep([0, 3, 6]) > 0 && deep([0, 3, 6, 9]) < -4);
});

test('3D form: in flight a long neck, a long tail or large wings are not cut off by the edge of the picture', () => {
    const there = { aside: 1.1, up: 1.9 }, narrow = { left: 0.9, right: 0.9 }, inside = ({ left, right, top }) => { const { fit, ahead } = placeInFlight({ left, right, top }, narrow, there); return { fit, ahead, front: (ahead + right) * fit, back: (left - ahead) * fit, high: (top - FLYING.lower) * fit }; };
    const usual = { left: 1, right: 0.75, top: 1.6 }, wide = placeInFlight(usual, { left: 1.2, right: 1.4 }, there);
    assert.deepEqual(placeInFlight(usual, narrow, there), { fit: 1, spread: 1, ahead: FLYING.ahead }, 'most of them are where they were');
    assert.ok(wide.fit === 1 && wide.spread * 1.4 <= there.aside + 1e-9, 'wide wings make it smaller only from behind');
    for (const room of [{ left: 1.05, right: 1.05, top: 1.6 }, { left: 1.48, right: 0.7, top: 1.6 }, { left: 1.5, right: 1.05, top: 1.6 }, { left: 1, right: 0.8, top: 2.6 }]) {
        const { front, back, high } = inside(room);
        assert.ok(front <= there.aside + 1e-9 && back <= there.aside + 1e-9 && high <= there.up + 1e-9, JSON.stringify(room));
    }
    assert.equal(inside({ left: 1.05, right: 1.05, top: 1.6 }).fit, 1, 'it is moved before it is made smaller');
});

test('3D form: a hatchling with a cap rolls its tail in under it, a larger one does not', () => {
    const { grown: [from, to], curls } = SMALL_CURLS.pilzhuetchen;
    assert.deepEqual(curlsOf('pilzhuetchen', 0), curls);
    assert.deepEqual(curlsOf('pilzhuetchen', from), curls);
    assert.ok(Math.abs(curlsOf('pilzhuetchen', (from + to) / 2)[5]) < Math.abs(curls[5]));
    for (const growth of [to, 1, 2, undefined]) assert.equal(curlsOf('pilzhuetchen', growth), undefined);
    assert.equal(curlsOf('flackerschweif', 0), TAIL_CURLS.flackerschweif);
    assert.equal(curlsOf(undefined, 0), undefined);
});

test('3D form: a long tail is carried up instead of far back, so no picture cuts it off', () => {
    let lifted = 0;
    for (const [species, name] of Object.entries(KIND_FORMS)) {
        const rig = rigOf(`${name}-coarse`), raw = readFileSync(file(`${name}-coarse.bin`)), surface = surfaceOf(rig, raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length));
        for (const growth of [0, 1]) {
            const dragon = { species, seed: 3, look: {} }, net = reshaped(rig, surface, dragon, { growth, fed: 1, colours: tintOf(dragon) }), lowest = measureOf(net.bones, net, 1 + net.body.head);
            const rest = { at: Object.fromEntries(net.bones.map(({ key, at }) => [key, at])), tip: rig.sockets.tailTip.at, wings: rig.wings }, { drawn = 1 } = net.body, lift = tailLiftOf(rest, lowest, drawn);
            const standing = (lift) => lowest(poseOf({ ...rest, lift }, 'stand', 0, STILL), [1, 0, 0], 0, 'tail').tail * drawn, back = -standing(lift);
            assert.ok(back < 0.68, `${name} ${growth}: ${back.toFixed(3)} back, lifted ${lift.toFixed(2)}`);
            assert.ok(back <= -standing(0) + 1e-6 && lift >= 0 && lift < 1);
            if (lift) lifted++;
        }
    }
    assert.ok(lifted > 5);
});

test('3D form: turned to who looks at it, no tail is higher than the picture, not even that of an old one', () => {
    const { up } = eyeFrom(), room = DRAWN.floor / DRAWN.height; // as a live one stands (LIVE in painted/canvas.js)
    let high = 0;
    for (const [species, name] of Object.entries(KIND_FORMS)) {
        const rig = rigOf(`${name}-coarse`), raw = readFileSync(file(`${name}-coarse.bin`)), surface = surfaceOf(rig, raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length));
        for (const growth of [1, 2]) {
            const dragon = { species, seed: 3, look: {} }, net = reshaped(rig, surface, dragon, { growth, fed: 1, colours: tintOf(dragon) }), lowest = measureOf(net.bones, net, 1 + net.body.head);
            const rest = { at: Object.fromEntries(net.bones.map(({ key, at }) => [key, at])), tip: rig.sockets.tailTip.at, wings: rig.wings }, { drawn = 1 } = net.body;
            rest.lift = tailLiftOf(rest, lowest, drawn);
            const topAt = (heading) => lowest.tailTop(movesOf(rest, stillFrame({ pose: 'stand' }), Math.cos(heading)).pose, heading, up), tail = 0.86 * drawn * topAt(-Math.PI / 2);
            for (const heading of [0, -0.5, -1, 0.5]) assert.ok(topAt(heading) <= topAt(-Math.PI / 2) + 0.01, `${name} ${growth} ${heading}`); // seen from there it is highest
            const { figure: size } = fitted((height) => ({ reaches: [() => height * tail * 0.98], height }), 1, room);
            assert.ok(size.height * tail < room, `${name} ${growth}: ${(size.height * tail).toFixed(3)}`);
            assert.ok(size.height > 0.9, `${name} ${growth} is hardly smaller: ${size.height.toFixed(3)}`);
            if (tail > room) high++;
        }
    }
    assert.ok(high > 2);
});

test('3D form: every nature stands its own way, on the same ground, and walks like the others', () => {
    assert.deepEqual(Object.keys(STANCES).sort(), [...NATURES].sort());
    const rig = rigOf('frostling-coarse'), rest = { ...restOf(rig), wings: rig.wings }, motion = createMotion({}, seeded(3)), frame = frameOf(motion);
    const stood = NATURES.map((nature) => movesOf(rest, frame, 1, nature).pose), seen = new Set(stood.map(({ turns }) => turns.fore2L.map((value) => value.toFixed(2)).join()));
    assert.equal(seen.size, NATURES.length);
    for (const { hip, turns } of stood) {
        assert.ok(hip.every((value, i) => Math.abs(value - stood[0].hip[i]) < 0.02));
        assert.ok(Object.values(turns).every((turn) => turn.slice(0, 3).every(Number.isFinite)));
    }
    const [proud, shy] = ['proud', 'shy'].map((nature) => movesOf(rest, { ...frame, walk: 1, stride: 0.3 }, 1, nature).pose.turns.hind2L);
    assert.ok(proud.every((value, i) => Math.abs(Math.sin(value - shy[i])) < 1e-6));
});

test('3D form: does what the painted dragon does, and nothing jumps while it does it', () => {
    const rest = { ...restOf(rigOf('frostling-coarse')), wings: rigOf('frostling-coarse').wings }, chance = seeded(3);
    for (const [look, name] of [[{}, 'happy'], [{ look: 'child' }, 'talk'], [{}, 'spin'], [{}, 'pounce'], [{}, 'wave'], [{ facing: 'left' }, 'eat'], [{ mood: 'sleepy' }, 'nod'], [{ pose: 'sit' }, 'walk']]) {
        const motion = createMotion(look, chance);
        letMorph(motion, true);
        letTurn(motion);
        letLookAhead(motion);
        act(motion, name);
        let before = null;
        for (let i = 0; i < 300; i++) {
            step(motion, 1 / 30);
            const frame = frameOf(motion), moves = movesOf(rest, frame), { turns, hip } = moves.pose;
            for (const [key, turn] of Object.entries(turns)) assert.ok(key in rest.at && turn.slice(0, 3).every(Number.isFinite), `${name} ${key}`);
            assert.ok([...hip, moves.heading, moves.talk, moves.shut, moves.smile, ...moves.gaze].every(Number.isFinite), name);
            if (before) assert.ok(Math.hypot(...hip.map((value, k) => value - before[k])) < 0.06, `${name} at ${i}`);
            before = hip;
        }
    }
    assert.equal(headingOf({ view: 'back' }), Math.PI / 2);
    assert.ok(Math.cos(headingOf({ flip: 1 })) > 0.9 && Math.cos(headingOf({ flip: -1 })) < -0.9);
});

test('the younger it is the fewer lines are in its face, and a grown one keeps all of them', () => {
    const [young, half, grown] = [0, 0.5, 1].map((growth) => eyesOf({ size: 1, lid: 0.2 }, {}, growth));
    for (const line of ['browLong', 'hollows', 'skin']) assert.ok(young[line] < half[line] && half[line] < grown[line] && grown[line] === 1, line);
});

test('only who is ready for sleep has hanging lids; a shy one smiles, looks down and now and then up at the child', () => {
    const rig = rigOf('frostling-coarse'), rest = { ...restOf(rig), wings: rig.wings };
    for (const nature of NATURES) {
        const motion = createMotion({ mood: nature, facing: 'front', look: 'child' }, seeded(5)), up = [];
        letTurn(motion, true);
        for (let i = 0; i < 1800; i++) {
            step(motion, 1 / 60);
            const frame = frameOf(motion), { shut, smile, gaze } = movesOf(rest, frame);
            if (frame.cell === 'stand') assert.ok(shut < 0.1, nature);
            if (nature !== 'calm') assert.ok(smile >= -0.01, nature);
            if (i > 120 && frame.cell === 'stand' && frame.averted % 1 === 0) up.push(gaze[1]);
        }
        if (nature === 'shy') { const down = up.filter((y) => y < -0.1).length / up.length; assert.ok(down > 0.5 && down < 0.95, `${down}`); }
    }
});

test('some kinds may be born with other wings, all others keep theirs', () => {
    const ids = SPECIES.map(({ id }) => id);
    for (const [name, kinds] of Object.entries(OTHER_WINGS)) {
        assert.ok(Object.hasOwn(WING_TYPES, name), name);
        for (const id of kinds) {
            const born = asPainted({ species: id, seed: 5, look: { wingType: name } });
            assert.ok(ids.includes(id), id);
            assert.ok(wingTypesOf(id).includes(name) && wingTypesOf(id).length <= 4, id);
            assert.equal(born.look.wingType, name, `${id} keeps it under the name of its painting`);
            assert.ok(formFor(born), `${id} has a form to show it`);
        }
    }
    assert.deepEqual(wingTypesOf('wellenwusel'), ['fins']);
    for (const [sort, name] of Object.entries(WINGS_OF_SORT)) assert.ok(SORTS.includes(sort) && WING_TYPES[name].grows, sort);
});

test('every kind has a build of its own, and no two of one land have the same', () => {
    const built = SPECIES.filter(({ maned }) => !maned); // those with a mane have the build of their look
    assert.deepEqual(Object.keys(KIND_BUILDS).sort(), built.map(({ id }) => id).sort());
    for (const [id, { gait, neck, stature, wingType, ...rest }] of Object.entries(KIND_BUILDS)) {
        assert.deepEqual(rest, {}, id);
        assert.ok((!gait || gait === 'four') && (!neck || NECKS[neck]) && (!stature || STATURES[stature]) && (!wingType || WING_TYPES[wingType]), id);
        assert.ok(!(gait && neck === 'raptor'), `${id}: its face would be in the grass`);
    }
    for (const [land, kinds] of Object.entries(Object.groupBy(built, ({ category }) => category))) assert.equal(new Set(kinds.map(({ id }) => JSON.stringify(KIND_BUILDS[id]))).size, kinds.length, land);
});

test('no painting stands in for a dragon with another type of wings or on four legs', () => {
    assert.deepEqual([{ wingType: 'feathers' }, { gait: 'four' }, undefined, { wings: 'large' }].map((look) => isUnpainted({ look })), [true, true, false, false]);
});

test('3D form: a painted wing has its claws at its wrist, for every kind', () => {
    for (const [kind, name] of Object.entries(KIND_FORMS)) {
        const net = `${name}-coarse`, rig = rigOf(net), raw = readFileSync(file(`${net}.bin`)), surface = surfaceOf(rig, raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length)), made = (wingClaws) => { const dragon = { species: name, look: { ...(wingClaws && { wingClaws }) } }; return reshaped(rig, surface, dragon, { growth: 1, colours: tintOf(dragon) }); };
        const bare = made().positions.length / 3, with1 = made('thumb'), more = with1.positions.length / 3 - bare;
        assert.ok(more > 0 && more < 60, `${kind} ${net}: ${more} points of claws`); // none: its place lies beside the sheet
    }
});
