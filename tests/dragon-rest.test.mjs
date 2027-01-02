// At the last step of detail a dragon that only stands there holds still now and then, and nothing of it but its lids is drawn meanwhile (src/dragons/painted/rest.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import { POKES } from '../src/data/dragonTouches.js';
import { act, atRest, createMotion, frameOf, letLookAhead, letPuff, letRest, letTurn, lookAt, poke, setLook, setQuiet, setVoice, step } from '../src/dragons/painted/motion.js';
import { stirs } from '../src/dragons/painted/stir.js';
import { seeded } from '../src/dragons/random.js';

const DT = 0.16;
/** one: what it does in every picture(frame, drawn, motion) */
function live(rests, seconds, one, seed = 3) {
    const motion = createMotion({ mood: 'calm', facing: 'right', look: 'child' }, seeded(seed));
    letTurn(motion); letLookAhead(motion); letPuff(motion, 'glutnase', new Set());
    let shown = null, settled = false;
    for (let at = 0; at < seconds; at += DT) {
        setQuiet(motion, false, true);
        letRest(motion, rests, settled);
        step(motion, DT);
        const frame = frameOf(motion), still = Boolean(shown) && !stirs(shown, frame), drawn = !(still && atRest(motion));
        settled = still;
        one(frame, drawn, motion);
        if (drawn) shown = frame;
    }
    return motion;
}
const drawnIn = (rests, seed) => { let all = 0, drawn = 0; live(rests, 240, (_, now) => { all += 1; drawn += now; }, seed); return drawn / all; };

test('it is drawn in clearly fewer pictures, and only where that is wished for', () => {
    for (const seed of [3, 4, 5]) { assert.equal(drawnIn(false, seed), 1); assert.ok(drawnIn(true, seed) < 0.7, `${drawnIn(true, seed)}`); }
});

test('it holds still for some seconds at most, blinks meanwhile, and its breath and its tail never jump', () => {
    let held = 0, longest = 0, blinks = 0, last = null;
    live(true, 300, (frame, _, motion) => {
        if (atRest(motion)) { longest = Math.max(longest, held += DT); blinks += frame.lid > 0.2; } else held = 0;
        if (last) assert.ok(Math.abs(frame.breath - last.breath) < 0.5 && Math.abs(frame.tail - last.tail) < 0.5, `${frame.breath} ${last.breath}`);
        last = frame;
    });
    assert.ok(longest > 3 && longest < 8, `${longest}`);
    assert.ok(blinks > 10, `${blinks}`);
});

test('a finger, a deed of its own or another way to stand ends its rest at once', () => {
    for (const wakes of [(motion) => act(motion, 'happy'), ...Object.keys(POKES).map((part) => (motion) => poke(motion, part)), (motion) => act(motion, 'eat'), (motion) => lookAt(motion, { x: 1, y: 0 }), (motion) => setVoice(motion, 0.5), (motion) => setLook(motion, { facing: 'left' })]) {
        let woken = false;
        live(true, 60, (_, __, motion) => {
            if (woken === 'now') { assert.ok(!atRest(motion)); woken = 'yes'; }
            if (!woken && atRest(motion)) { wakes(motion); woken = 'now'; }
        });
        assert.equal(woken, 'yes');
    }
});
