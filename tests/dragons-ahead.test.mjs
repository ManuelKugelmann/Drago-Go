import assert from 'node:assert/strict';
import { test } from 'node:test';
import { headingOf } from '../src/dragons/form/moves.js';
import { lookOf } from '../src/dragons/form/neck.js';
import { setOff } from '../src/dragons/painted/going.js';
import { createMotion, frameOf, letLookAhead, letMorph, letPuff, lookAt, lookingOut, act, setLook, step, stillFrame } from '../src/dragons/painted/motion.js';
import { seeded } from '../src/dragons/random.js';

const run = (motion, seconds, each = () => {}) => { for (let t = 0; t < seconds; t += 1 / 60) { step(motion, 1 / 60); each(frameOf(motion)); } return frameOf(motion); };
const stands = (look) => { const motion = createMotion(look, seeded(3)); letMorph(motion, true); letPuff(motion); letLookAhead(motion); return motion; };

test('a standing dragon turns its face to the child without a jump, and keeps it there', () => {
    const motion = stands({ look: 'child' }), seen = [0];
    run(motion, 1, (frame) => seen.push(frame.ahead));
    seen.slice(1).forEach((at, i) => assert.ok(at >= seen[i] && at - seen[i] < 0.12, `${i}: ${seen[i]} ${at}`));
    run(motion, 20, (frame) => assert.equal(frame.ahead, 1));
});

test('it turns back to walk, to eat, for a thing and for a finger; one that is not told to stays as it was', () => {
    for (const other of [(motion) => setOff(motion.going, 1, 2), (motion) => act(motion, 'eat'), (motion) => setLook(motion, { look: { x: 0.8, y: 0 } }), (motion) => lookAt(motion, { x: 0.5, y: 0 })]) {
        const motion = stands({ look: 'child' });
        run(motion, 1);
        other(motion);
        assert.ok(!run(motion, 0.6).ahead);
    }
    run(stands({}), 3, (frame) => assert.ok(!frame.ahead));
});

test('sitting it looks at the child as well, asleep it does not', () => {
    assert.equal(run(stands({ look: 'child', pose: 'sit' }), 1).ahead, 1);
    run(stands({ look: 'child', mood: 'sleepy' }), 3, (frame) => assert.ok(!frame.ahead));
});

test('one that was seen as a still picture goes on from there: its head does not leap', () => {
    for (const look of [{ pose: 'stand' }, { pose: 'sit' }, { mood: 'grumpy' }, { mood: 'sleepy' }]) {
        const motion = createMotion({ ...look, look: 'child' }, seeded(3)), was = lookingOut(stillFrame(look));
        letMorph(motion, true); letPuff(motion); letLookAhead(motion, true);
        step(motion, 1 / 30);
        const now = frameOf(motion), [before, after] = [was, now].map((frame) => headingOf(frame) + lookOf(frame, headingOf(frame)));
        assert.ok(Math.abs(after - before) < 0.15, `${JSON.stringify(look)}: ${before} ${after}`);
    }
});
