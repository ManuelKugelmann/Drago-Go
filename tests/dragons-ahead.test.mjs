import assert from 'node:assert/strict';
import { test } from 'node:test';
import { setOff } from '../src/dragons/painted/going.js';
import { createMotion, frameOf, letLookAhead, letMorph, letPuff, lookAt, act, setLook, step } from '../src/dragons/painted/motion.js';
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
    run(stands({ look: 'child', pose: 'sit' }), 3, (frame) => assert.ok(!frame.ahead || frame.cell !== 'sit'));
});
