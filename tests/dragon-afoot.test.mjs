import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { createAfoot, RESTS } from '../src/dragons/form/afoot.js';
import { poseOf } from '../src/dragons/form/poses.js';
import { bonesOf } from '../src/dragons/form/rig.js';
import { strideOf } from '../src/dragons/form/steps.js';
import { placesIn } from './dragon-bones.mjs';

const rig = JSON.parse(readFileSync(new URL('../public/art/dragons/form/glutnase-coarse.json', import.meta.url))), list = bonesOf(rig.bones), at = Object.fromEntries(list.map(({ key, at: place }) => [key, place]));
const form = { rest: { at, tip: list.at(-1).at, wings: rig.wings, folded: rig.wings, curls: [] }, stride: strideOf(at) }, SCREEN = 1 / 60;
const stands = (seed = 3, beside = new Set()) => createAfoot({ species: 'glutnase', seed, growth: 0.6 }, form, beside);

test('on the map it blinks, looks about and does something small by itself, and is posed anew only now and then meanwhile', () => {
    const one = stands(), heads = new Set();
    let posed = 0, shut = 0, arms = 0, rests = null;
    for (let t = 0; t < 90; t += SCREEN) {
        const moves = one.step(SCREEN);
        if (!moves) continue;
        posed += 1;
        rests ??= JSON.stringify(moves.pose.turns.fore1L);
        if (moves.shut > 0.9) shut += 1;
        if (JSON.stringify(moves.pose.turns.fore1L) !== rests) arms += 1;
        heads.add(Math.round(moves.pose.turns.neck2[1] * 10));
    }
    assert.ok(shut > 5 && heads.size > 3 && arms > 20, JSON.stringify({ shut, heads: heads.size, arms }));
    assert.ok(posed / 90 >= 0.9 / RESTS / 2 && posed / 90 < 45, `${posed / 90} a second`);
});

test('it walks as far as its place takes it: every picture shows another step, and it stands still again afterwards', () => {
    const one = stands(), legs = [];
    for (let i = 0; i < 90; i++) { const moves = one.step(SCREEN, { far: 0.01 }); assert.ok(moves); legs.push(moves.pose.turns.hind1L[2]); }
    assert.ok(Math.max(...legs) - Math.min(...legs) > 0.3);
    let last = null;
    for (let i = 0; i < 60; i++) last = one.step(SCREEN) ?? last;
    const stood = stands().step(SCREEN);
    assert.ok(Math.abs(last.pose.turns.hind1L[2] - stood.pose.turns.hind1L[2]) < 0.35);
});

test('with little movement it still walks step by step, and then stands still', () => {
    const one = stands(), legs = [];
    for (let i = 0; i < 90; i++) { const moves = one.step(SCREEN, { far: 0.01, still: true }); assert.ok(moves); legs.push(moves.pose.turns.hind1L[2]); }
    assert.ok(Math.max(...legs) - Math.min(...legs) > 0.3, 'it does not slide');
    let posed = 0;
    for (let i = 0; i < 600; i++) if (one.step(SCREEN, { still: true }) && i > 120) posed += 1;
    assert.equal(posed, 0);
    assert.ok(one.step(SCREEN, { still: true, head: 0.5 }), 'but it looks where its place wants it to');
});

test('its head goes where its place wants it, to both sides, and to the same one its body would turn', () => {
    const side = (head) => { const moves = stands().step(SCREEN, { head }); return ['neck1', 'neck2', 'head'].reduce((sum, bone) => sum + moves.pose.turns[bone][1], 0); };
    const turned = (head) => { const { turns } = poseOf(form.rest, 'stand', 0, { look: head }); return ['neck1', 'neck2', 'head'].reduce((sum, bone) => sum + turns[bone][1], 0); };
    for (const head of [0.8, -0.8]) assert.ok(Math.abs(side(head) - turned(-head)) < 0.1 && (side(head) - side(0)) * Math.sign(head) > 0.4, `${head}: ${side(head)} ${turned(-head)} ${side(0)}`); // round the axis that points up, as its heading: to its left is more
});

test('where it turns on the spot its feet step there, and then it rests again', () => {
    const one = stands(), legs = [];
    for (let i = 0; i < 40; i++) { const moves = one.step(SCREEN, { turned: 0.04 }); assert.ok(moves); legs.push(moves.pose.turns.hind1L[1]); }
    assert.ok(Math.max(...legs) - Math.min(...legs) > 0.3, 'its leg stays behind and goes ahead');
    let still = 0;
    for (let i = 0; i < 180; i++) if (!one.step(SCREEN)) still += 1;
    assert.ok(still > 60, `${still} pictures without a new pose`);
});

test('a foot on the ground of the map stays there while it walks, also where it goes aslant', () => {
    for (const way of [0, 0.7]) for (const speed of [0.25, 0.9]) {
        const one = stands();
        let gone = 0, worst = 0;
        const down = {};
        for (let i = 0; i < 20; i++) one.step(SCREEN);
        for (let i = 0; i < 200; i++) {
            const far = i < 130 ? speed * SCREEN : 0, moves = one.step(SCREEN, { far, way });
            gone += far;
            if (!moves) continue;
            const places = placesIn(list, moves.pose, 0);
            for (const foot of ['hind4L', 'hind4R']) {
                const [x, y, z] = places[foot].place, now = [x + gone * Math.cos(way), y, z - gone * Math.sin(way)];
                if (y > places.hind4L.rest[1] + 0.012) { down[foot] = null; continue; }
                down[foot] ??= now;
                worst = Math.max(worst, Math.hypot(now[0] - down[foot][0], now[2] - down[foot][2]));
            }
        }
        assert.ok(worst < 0.06, `it slides ${worst.toFixed(3)} of its height, ${speed} a second, ${way} aslant`);
    }
});
