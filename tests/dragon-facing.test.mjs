// How a dragon stands to who looks at it (src/dragons/painted/turned.js), and how its motion and its 3D form follow (motion.js, form/moves.js).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { POSED } from '../src/data/dragonPostures.js';
import { headingOf, movesOf } from '../src/dragons/form/moves.js';
import { bonesOf } from '../src/dragons/form/rig.js';
import { createMotion, frameOf, letPuff, letTurn, loopFrame, step, stillFrame } from '../src/dragons/painted/motion.js';
import { HALF_FRONT, headingFor, STANDS, turnedFor, wayTo } from '../src/dragons/painted/turned.js';
import { seeded } from '../src/dragons/random.js';

POSED.shown = false; // a posture has an angle of its own (dragon-postures.test.mjs)
const HALF = Math.PI / 2, apart = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
/** Its motion after so many seconds; its 3D form is there, and so it is seen from all sides. */
function after(look, seconds, motion = createMotion(look, seeded(4))) {
    letPuff(motion);
    letTurn(motion);
    for (let t = 0; t < seconds; t += 1 / 30) step(motion, 1 / 30);
    return motion;
}

test('a dragon that goes somewhere looks there, in every direction', () => {
    assert.equal(wayTo({ x: 0, z: 0 }), null);
    for (let turn = 0; turn < Math.PI * 2; turn += 0.1) {
        const x = Math.cos(turn) * 3, z = Math.sin(turn) * 3, [view, side, turned] = wayTo({ x, z });
        assert.ok(apart(headingFor(view, side, turned), Math.atan2(-z, x)) < 0.36, `${turn}: ${view}`);
        assert.equal(side, x < 0 ? -1 : 1);
    }
    assert.equal(wayTo({ x: 0.1, z: -5 })[0], 'back');
    assert.equal(wayTo({ x: 3, z: -3 })[0], 'halfBack');
    assert.equal(wayTo({ x: -0.1, z: 5 })[0], 'front');
});

test('the headings: half to the child lies between the side and the front, for both sides alike', () => {
    assert.ok(headingFor('side', 1, 0) > headingFor('side', 1, HALF_FRONT) && headingFor('side', 1, HALF_FRONT) > headingFor('front', 1) && headingFor('back', 1) === HALF);
    for (const [view, turned] of [['side', 0], ['side', HALF_FRONT], ['halfBack', 0], ['front', 0]]) assert.ok(apart(Math.PI - headingFor(view, 1, turned), headingFor(view, -1, turned)) < 1e-9, view);
});

test('with the child it stands half to them, for a hello its whole face, beside a thing as far as that lies', () => {
    const own = STANDS[0], plain = { greets: false, speaks: false, thing: null, free: true, own };
    assert.equal(turnedFor(plain), own);
    assert.ok(turnedFor({ ...plain, greets: true }) > HALF_FRONT && turnedFor({ ...plain, speaks: true }) >= HALF_FRONT);
    assert.equal(turnedFor({ ...plain, free: false }), 0);
    assert.ok(turnedFor({ ...plain, thing: { x: 0 } }) > turnedFor({ ...plain, thing: { x: 0.3 } }) && turnedFor({ ...plain, thing: { x: 1 } }) === 0);
    assert.ok(turnedFor({ ...plain, thing: { x: -0.4 } }) > turnedFor({ ...plain, thing: { x: 0 } }), 'its front turns to what lies behind it');
});

test('facings and ways show in its frames; a painting stands as it was painted', () => {
    assert.ok(Math.abs(frameOf(after({ facing: 'frontLeft' }, 3)).turned - HALF_FRONT) < 0.02);
    assert.equal(Math.sign(Math.cos(headingOf(frameOf(after({ facing: 'frontLeft' }, 3))))), -1);
    assert.ok(STANDS.some((one) => Math.abs(frameOf(after({ look: 'child' }, 5)).turned - one) < 0.02));
    assert.equal(frameOf(after({ way: { x: 2, z: -2 } }, 3)).view, 'halfBack');
    assert.equal(frameOf(after({ facing: 'backRight', look: 'child' }, 20)).view, 'halfBack', 'who is busy stays with its back half to the child');
    const painted = createMotion({ look: 'child' }, seeded(4));
    for (let t = 0; t < 5; t += 1 / 30) step(painted, 1 / 30);
    assert.equal(frameOf(painted).turned, 0);
    for (const frame of [stillFrame({ view: 'halfFront' }), loopFrame(0.3, { view: 'halfFront' })]) assert.deepEqual([frame.view, frame.turned], ['side', HALF_FRONT]);
});

test('seen from behind and from the front its tail goes aside, half from behind to the other side, half from the front not at all', () => {
    const rig = JSON.parse(readFileSync(new URL('../public/art/dragons/form/frostling-coarse.json', import.meta.url))), rest = { at: Object.fromEntries(bonesOf(rig.bones).map(({ key, at }) => [key, at])), tip: rig.sockets.tailTip.at, wings: rig.wings };
    const swept = (look) => { const { turns } = movesOf(rest, stillFrame(look)).pose; return [1, 2, 3, 4].reduce((sum, i) => sum + turns[`tail${i}`][1], 0); };
    const frame = (view, turned = 0) => { const { turns } = movesOf(rest, { ...stillFrame({}), view, turned }).pose; return [1, 2, 3, 4].reduce((sum, i) => sum + turns[`tail${i}`][1], 0); };
    assert.equal(swept({}), frame('side', HALF_FRONT));
    assert.ok(frame('front') > frame('side') + 0.6, 'or it would stand up behind its head like a pole');
    const angles = Array.from({ length: 32 }, (_, i) => -Math.PI / 2 + (i - 15.5) / 10), turning = angles.map((heading) => { const { turns } = movesOf(rest, { ...stillFrame({}), heading }).pose; return turns.tail1[1] + turns.tail2[1]; });
    for (let i = 1; i < turning.length; i++) assert.ok(Math.abs(turning[i] - turning[i - 1]) < 0.2, `it swings there without a jump, ${angles[i].toFixed(1)}`);
    assert.ok(frame('back') > frame('side') + 0.8 && frame('halfBack') < frame('side'));
    assert.equal(movesOf(rest, { ...stillFrame({ pose: 'sit' }), view: 'back' }).pose.turns.tail1[1], movesOf(rest, stillFrame({ pose: 'sit' })).pose.turns.tail1[1], 'one that sits has it round itself');
});

test('half turned to who looks at it, it lays its far wing back, so that it does not stand before its chin; the near one stays', () => {
    const rig = JSON.parse(readFileSync(new URL('../public/art/dragons/form/frostling-coarse.json', import.meta.url))), rest = { at: Object.fromEntries(bonesOf(rig.bones).map(({ key, at }) => [key, at])), tip: rig.sockets.tailTip.at, wings: rig.wings };
    const swept = (flip, turned, view = 'side') => { const { turns } = movesOf(rest, { ...stillFrame({}), view, flip, turned }).pose; return { left: turns.wing1L[1], right: -turns.wing1R[1] }; };
    const right = swept(1, HALF_FRONT), left = swept(-1, HALF_FRONT), front = swept(1, 0, 'front');
    assert.ok(right.right < right.left - 0.5 && left.left < left.right - 0.5, JSON.stringify([right, left]));
    for (const [near, far] of [[right.left, front.left], [left.right, front.right], [front.left, front.right], [swept(1, 0.98).right, front.right], [swept(1, -0.5).right, front.right]]) assert.ok(Math.abs(near - far) < 1e-6);
    const sits = movesOf(rest, { ...stillFrame({ pose: 'sit' }), turned: HALF_FRONT }).pose.turns;
    assert.ok(Math.abs(sits.wing1L[1] + sits.wing1R[1]) < 1e-6, 'one that sits has them folded already');
});
