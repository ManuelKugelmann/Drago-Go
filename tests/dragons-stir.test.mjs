// When a dragon in a scene needs every picture of the screen, and when half of them are enough.
import test from 'node:test';
import assert from 'node:assert/strict';
import { act, createMotion, frameOf, step } from '../src/dragons/painted/motion.js';
import { calmGap, stirs } from '../src/dragons/painted/stir.js';
import { seeded } from '../src/dragons/random.js';

const STEP = 1 / 60;
/** -> the share of pictures it asks for in so many seconds, compared with the one before */
function share(motion, seconds, before = () => {}) {
    before(motion);
    let shown = frameOf(motion), asked = 0;
    const count = Math.round(seconds / STEP);
    for (let i = 0; i < count; i++) {
        step(motion, STEP);
        const now = frameOf(motion);
        if (stirs(shown, now)) { asked++; shown = now; }
    }
    return asked / count;
}

test('a calm dragon seldom needs every picture, a leaping one does', () => {
    const calm = share(createMotion({ mood: 'calm' }, seeded(3)), 30);
    assert.ok(calm < 0.25, `calm ${calm}`);
    const glad = share(createMotion({ mood: 'calm' }, seeded(3)), 0.8, (motion) => act(motion, 'happy'));
    assert.ok(glad > 0.8, `glad ${glad}`);
});

test('nothing to compare with, another picture, a mouth that opens and a walk are shown at once', () => {
    const motion = createMotion({ mood: 'calm' }, seeded(3)), at = frameOf(motion);
    assert.equal(stirs(null, at), true);
    assert.equal(stirs(at, { ...at }), false);
    assert.equal(stirs(at, { ...at, breath: at.breath + 0.1, tail: at.tail + 0.1 }), false);
    for (const change of [{ cell: 'sit' }, { view: 'front' }, { ahead: true }, { mouth: 0.1 }, { lid: 0.1 }, { walk: 1, stride: at.stride + 0.02 }, { berry: { way: 0, size: 1 } }, { morph: { from: 'stand', to: 'sit', t: 0.1 } }, { gaze: { head: [0.2, 0], eye: [0, 0] } }]) assert.equal(stirs(at, { ...at, ...change }), true, JSON.stringify(change));
});

test('a dragon that stands alone may rest longer between its pictures, and mostly does', () => {
    assert.deepEqual([30, 45].map(calmGap), [44, 65]);
    for (const gap of [30, 45]) for (const mood of ['calm', 'happy', 'sleepy']) {
        const motion = createMotion({ mood }, seeded(3));
        let shown = frameOf(motion), wait = gap, rested = 0, all = 0;
        for (let ms = 0; ms < 60000; ms += wait) {
            step(motion, wait / 1000);
            const now = frameOf(motion);
            wait = stirs(shown, now) ? gap : calmGap(gap);
            rested += wait > gap ? 1 : 0;
            all += 1;
            shown = now;
        }
        assert.ok(rested / all > 0.6, `${mood} every ${gap} ms: ${(rested / all).toFixed(2)}`);
    }
});
