// How a dragon eats (src/dragons/painted/eating.js) and how its 3D form holds what it eats (src/dragons/form/grasp.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { FOODS } from '../src/data/foods.js';
import { KIND_FORMS } from '../src/data/dragonForms.js';
import { graspOf, lipsOf, reachFood } from '../src/dragons/form/grasp.js';
import { poseOf } from '../src/dragons/form/poses.js';
import { bonesOf, surfaceOf } from '../src/dragons/form/rig.js';
import { EAT_SECONDS, eatingAt } from '../src/dragons/painted/eating.js';
import { stirs } from '../src/dragons/painted/stir.js';
import { act, createMotion, frameOf, step } from '../src/dragons/painted/motion.js';

const MOMENTS = Array.from({ length: Math.round(EAT_SECONDS * 60) + 1 }, (_, i) => i / 60), RADIUS = 0.08;

test('it takes three bites: each time its mouth is wide open and its head down, then a piece is gone and crumbs fly', () => {
    let left = 1, bites = 0;
    for (const t of MOMENTS) {
        const now = eatingAt(t);
        if (now.size < left) {
            const before = eatingAt(t - 1 / 60);
            assert.ok(before.mouth > 0.7 && before.dips > 0.95 && before.holds > 0.95 && before.way === 1, `bite ${bites} at ${t}`);
            assert.ok(now.crumbs.some(([nth, since]) => nth === bites && since < 0.02));
            bites += 1;
            left = now.size;
        }
        for (const key of ['way', 'size', 'mouth', 'holds', 'dips', 'gulp']) assert.ok(now[key] >= 0 && now[key] <= 1, `${key} ${now[key]} at ${t}`);
    }
    assert.equal(bites, 3);
    assert.equal(left, 0);
});

test('it begins and ends as it stands, and nothing jumps in between', () => {
    for (const t of [0, EAT_SECONDS]) { const { holds, dips, mouth, gulp } = eatingAt(t); assert.ok(holds < 0.01 && dips < 0.01 && mouth < 0.01 && gulp < 0.05, `${t}`); }
    for (const t of MOMENTS.slice(1)) for (const [key, most] of [['holds', 0.12], ['dips', 0.16], ['way', 0.05]]) assert.ok(Math.abs(eatingAt(t)[key] - eatingAt(t - 1 / 60)[key]) < most, `${key} at ${t}`);
});

test('as long as it eats every picture is painted, until the last crumb lies', () => {
    const motion = createMotion({}, () => 0.5);
    act(motion, 'eat', { food: 'nut' });
    for (let t = 0; t < EAT_SECONDS - 0.05; t += 1 / 30) {
        step(motion, 1 / 30);
        const frame = frameOf(motion);
        assert.equal(frame.meal.food, 'nut');
        assert.ok(stirs(frame, frame));
    }
    assert.ok(eatingAt(EAT_SECONDS).crumbs.length === 0);
});

test('every food says what it looks like inside', () => { for (const [id, { colour, inside }] of Object.entries(FOODS)) assert.match(`${colour}${inside}`, /^(#[0-9a-f]{6}){2}$/, id); });

test('every kind can hold its food in both hands and reach it with its mouth', () => {
    for (const kind of new Set(Object.values(KIND_FORMS))) {
        const file = (type) => readFileSync(new URL(`../public/art/dragons/form/${kind}-coarse.${type}`, import.meta.url)), rig = JSON.parse(file('json')), raw = file('bin');
        const net = surfaceOf(rig, raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength)), at = Object.fromEntries(bonesOf(rig.bones).map((bone) => [bone.key, bone.at]));
        const mouth = lipsOf({ positions: net.positions, made: net.positions, rough: net.rough }, rig), { food, turns, ways } = graspOf(at, mouth, RADIUS);
        assert.ok(mouth[0] > at.head[0] + 0.05 && Math.abs(mouth[1] - at.head[1]) < 0.15, `${kind}: its lips are at ${mouth}`);
        const place = [food[0] + at.chest[0], food[1] + at.chest[1], 0], arm = ways.slice(0, 2).reduce((sum, way) => sum.map((value, i) => value + way[i]), at.fore1L), away = Math.hypot(...arm.map((value, i) => value - place[i]));
        assert.ok(away > RADIUS * 0.8 && away < RADIUS * 1.9, `${kind}: its paw is ${away.toFixed(3)} away from the middle of its food`);
        assert.ok(place[0] - RADIUS > at.fore1L[0] + 0.03, `${kind}: its food is before its chest`);
        assert.ok(Object.values(turns).every((turn) => Math.abs(turn) < 0.95), kind);
        const pose = poseOf({ at, tip: rig.sockets.tailTip.at }, 'stand', 0);
        reachFood(pose.turns, at, { turns, ways }, eatingAt(0.7));
        assert.ok(Object.values(pose.turns).every((turn) => turn.slice(0, 3).every(Number.isFinite)), kind);
    }
});
