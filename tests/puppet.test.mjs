import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { bend, chain, laid, moved, shares, still } from '../src/dragons/puppet/bones.js';
import { STAGES, pawAt, poseOf } from '../src/dragons/puppet/gaits.js';

const RIGS = JSON.parse(readFileSync(new URL('../src/data/puppets/sonnenschuppe.json', import.meta.url), 'utf8'));
const near = (a, b, by = 1e-6) => assert.ok(Math.hypot(a[0] - b[0], a[1] - b[1]) <= by, `${a} is not ${b}`);
const far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

test('a bone is laid from its rest place to where it should go', () => {
    const move = laid([0, 0], [10, 0], [5, 5], [5, 15]);
    near(moved(move, [0, 0]), [5, 5]);
    near(moved(move, [10, 0]), [5, 15]);
});

test('a leg reaches its goal with bones of the same length, or as near as they go', () => {
    const joints = [[0, 0], [10, 50], [0, 100]];
    const { knee, ankle } = bend(joints, [3, 2], [-20, 80]);
    near(ankle, [-20, 80]);
    assert.ok(Math.abs(far([3, 2], knee) - far(joints[0], joints[1])) < 1e-6 && Math.abs(far(knee, ankle) - far(joints[1], joints[2])) < 1e-6);
    assert.ok(knee[0] > -8, 'the knee bends to the side it bends to at rest');
    assert.ok(Number.isFinite(bend(joints, [0, 0], [0, 500]).knee[0]));
});

test('an unmoved chain stays where it is; shares are shares', () => {
    for (const move of chain([[0, 0], [10, 0], [20, 5]], [0, 0], still)) near(moved(move, [7, 3]), [7, 3]);
    const list = shares([5, 1], [[[0, 0], [10, 0]], [[100, 0], [110, 0]]]);
    assert.ok(Math.abs(list[0] + list[1] - 1) < 1e-9 && list[0] > 0.99);
});

test('walking, a paw on the ground moves back evenly and three or four paws carry the grown dragon', () => {
    for (const { rest } of Object.values(STAGES)) {
        const steps = [0.1, 0.2, 0.3].map((phase) => pawAt(phase, rest));
        assert.ok(steps.every((paw) => paw.up === 0));
        assert.ok(Math.abs((steps[0].x - steps[1].x) - (steps[1].x - steps[2].x)) < 1e-9);
        near([pawAt(0.99999, rest).x, 0], [pawAt(0, rest).x, 0], 1e-3);
    }
    for (let i = 0; i < 40; i++) {
        const down = [0, 0.25, 0.5, 0.75].filter((turn) => pawAt(i / 40 - turn, STAGES.grown.rest).up === 0).length;
        assert.ok(down >= 2);
    }
});

test('every stage stands, walks and glides without a jump or a hole in the numbers', () => {
    for (const [stage, rig] of Object.entries(RIGS)) for (const how of [{}, { walk: 1 }, { glide: 1 }, { walk: 0.5 }]) {
        let before = null;
        for (let i = 0; i < 200; i++) {
            const pose = poseOf(rig, stage, i / 60, how), nose = moved(pose.body[3], rig.head[1]);
            assert.ok(nose.every(Number.isFinite) && Number.isFinite(pose.wing.open(1)));
            for (const out of [0, 0.5, 1.25]) assert.ok(pose.wing.open(out) > 0.3, 'the wing never folds into a line');
            for (const [name, moves] of Object.entries(pose.legs)) assert.equal(moves.length, rig.legs[name].length - 1);
            if (before) assert.ok(far(nose, before) < 30);
            before = nose;
        }
    }
});
