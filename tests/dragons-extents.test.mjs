import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { RIGGED } from '../src/data/dragonArt.js';
import { extentsOf, feetOf, standOf } from '../src/dragons/extents.js';
import { stillFrame } from '../src/dragons/painted/motion.js';
import { poseOf } from '../src/dragons/painted/rig/pose.js';
import { moved } from '../src/dragons/painted/rig/skin.js';
import { tallOf } from '../src/dragons/painted/body.js';

test('the room a standing dragon takes grows with it and is about as high as it is drawn', () => {
    for (let growth = 0; growth <= 1; growth += 0.05) {
        const { ahead, behind, long, wide, rump, tall } = extentsOf(growth);
        assert.ok(Math.abs(tall - tallOf(growth)) < 0.06, `${growth}: ${tall}`);
        assert.ok(Math.abs(long - ahead - behind) < 1e-9 && rump < wide && long > 0.6 && long < 1);
    }
    assert.ok(extentsOf(0).tall < extentsOf(1).tall);
});

test('lying it is longer and lower than standing, in the air it is widest', () => {
    for (const growth of [0, 0.5, 1]) {
        const [stand, lie, fly] = ['stand', 'lie', 'fly'].map((pose) => extentsOf(growth, pose));
        assert.ok(lie.long > 1.1 * stand.long && lie.tall < 0.7 * stand.tall && fly.wide > stand.wide && fly.long > stand.long);
    }
    assert.deepEqual(extentsOf(7), extentsOf(1));
});

test('on four legs it is longer and lower than on two', () => {
    for (const growth of [0, 0.5, 1]) { const [two, four] = [undefined, { gait: 'four' }].map((look) => extentsOf(growth, standOf(look))); assert.ok(four.long > 1.2 * two.long && four.tall < 0.85 * two.tall && four.rump === two.rump); }
});

test('a scene can ask where the feet stand: one on the floor line, the other beside it and hardly higher', () => {
    for (const view of ['side', 'front', 'halfBack', 'back']) for (const growth of [0, 0.2, 0.5, 0.8, 1, 9]) {
        const [near, far] = feetOf(growth, view);
        assert.ok(near[1] === 0 && far[1] >= 0 && far[1] < 0.06 && near[0] < 0 && far[0] > 0 && far[0] - near[0] < 0.35, `${view} ${growth}`);
    }
});

test('whatever its build, the sole of the near foot of a standing dragon stays where the painting stands', () => {
    for (const species of RIGGED) for (const short of [48, 0, -60, -120]) {
        const rig = JSON.parse(readFileSync(new URL(`../public/art/dragons/rig/${species}.json`, import.meta.url))), { body } = poseOf(rig, { ...stillFrame({}), short }), at = rig.joints.legs[0][1][0];
        assert.ok(Math.abs(moved(body[1], [at, rig.box[3]])[1] - rig.box[3]) < 0.01, `${species} ${short}`);
    }
});
