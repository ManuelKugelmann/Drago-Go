import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { BOXES, SHEET } from '../src/data/dragonArt.js';
import { SPECIES } from '../src/data/dragons.js';
import { seeded } from '../src/dragons/random.js';
import { setOff } from '../src/dragons/painted/going.js';
import { act, cellFor, createMotion, frameOf, letLookAhead, letPuff, letTurn, loopFrame, setLook, setQuiet, step, stillFrame } from '../src/dragons/painted/motion.js';

const STEP = 1 / 60;
const run = (motion, seconds, see = () => {}) => { for (let t = 0; t < seconds; t += STEP) { step(motion, STEP); see(frameOf(motion)); } };
const motionOf = (look = {}) => createMotion(look, () => 0.5);

test('every species has a painted sheet, and every figure lies inside its cell with its feet on the floor line', () => {
    for (const { id } of SPECIES.filter((kind) => !kind.painted && !kind.maned)) {
        assert.ok(existsSync(new URL(`../public/art/dragons/${id}.webp`, import.meta.url)), id);
        for (const cell of SHEET.cells) {
            const [left, top, right, bottom] = BOXES[id][cell];
            assert.ok(left >= 0 && top >= 0 && right <= 1 && left < right && top < bottom, `${id} ${cell}`);
            assert.ok(Math.abs(bottom - SHEET.floor) < 0.01, `${id} ${cell} stands at ${bottom}`);
        }
        assert.deepEqual(BOXES[id].stand, BOXES[id].blink, `${id}: the closed eyes fit on the open ones`);
    }
});

test('pose and mood choose the picture, and every one of them is on the sheet', () => {
    assert.equal(cellFor({}), 'stand');
    assert.equal(cellFor({ mood: 'grumpy' }), 'hungry');
    assert.equal(cellFor({ mood: 'sleepy' }), 'sleep');
    assert.equal(cellFor({ pose: 'lie', mood: 'happy' }), 'sleep');
    assert.equal(cellFor({ pose: 'sit' }), 'sit');
    assert.equal(cellFor({ mood: 'unknown' }), 'stand');
    for (const mood of ['calm', 'happy', 'curious', 'sleepy', 'grumpy']) assert.ok(SHEET.cells.includes(stillFrame({ mood }).cell));
});

test('the idle loop closes and blinks once', () => {
    const first = loopFrame(0, { mood: 'happy' }), last = loopFrame(1, { mood: 'happy' });
    for (const key of ['breath', 'tail', 'lean']) assert.ok(Math.abs(first[key] - last[key]) < 1e-9, key);
    const cells = Array.from({ length: 8 }, (_, i) => loopFrame(i / 8, {}).cell);
    assert.equal(cells.filter((cell) => cell === 'blink').length, 1);
});

test('a cheer hops and ends in the pose it began in', () => {
    const motion = motionOf({ pose: 'sit' });
    run(motion, 0.5);
    act(motion, 'happy');
    let highest = 0;
    const cells = new Set();
    run(motion, 1.4, (frame) => { highest = Math.max(highest, frame.hop); cells.add(frame.cell); assert.ok(frame.hop >= 0); });
    assert.ok(cells.has('stand') && cells.has('blink') && highest > 0.05);
    run(motion, 1);
    assert.equal(frameOf(motion).cell, 'sit');
    assert.equal(frameOf(motion).hop, 0);
});

test('a standing dragon begins to cheer without ducking: nothing jumps between two moments', () => {
    const motion = motionOf();
    run(motion, 0.5);
    act(motion, 'happy');
    let before = frameOf(motion);
    run(motion, 1.6, (frame) => {
        for (const key of ['squash', 'hop', 'joy']) assert.ok(Math.abs(frame[key] - before[key]) < 0.12, `${key} ${before[key]} ${frame[key]}`);
        before = frame;
    });
});

test('a turn is played once, begins and ends in the standing dragon, and nothing jumps', () => {
    for (const name of ['wave', 'startle', 'peek', 'bow', 'spin', 'pounce']) {
        const motion = motionOf();
        run(motion, 0.5);
        act(motion, name);
        let before = frameOf(motion), most = 0;
        run(motion, 3.2, (frame) => {
            for (const key of ['squash', 'hop', 'joy', 'wave', 'bow', 'walk']) assert.ok(Math.abs(frame[key] - before[key]) < 0.2, `${name} ${key} ${before[key]} ${frame[key]}`);
            most = Math.max(most, frame.hop, frame.joy, frame.wave, frame.bow, frame.walk);
            before = frame;
        });
        assert.ok(most > 0.05, name);
        for (const key of ['hop', 'joy', 'wave', 'bow', 'walk']) assert.equal(frameOf(motion)[key], 0, `${name} ${key}`);
    }
});

test('one that hatches shakes itself with its eyes shut, blinks into the light and then is glad', () => {
    const motion = motionOf();
    run(motion, 0.5);
    act(motion, 'hatch');
    const lids = [], leans = [];
    run(motion, 2.3, (frame) => { lids.push(frame.lid); leans.push(frame.lean); });
    assert.ok(Math.max(...leans) > 1 && Math.min(...leans) < -1 && Math.max(...lids.slice(0, lids.length / 3)) > 0.9);
    assert.ok(lids.slice(lids.length / 2).some((lid) => lid < 0.05) && motion.cheer === 0);
    run(motion, 0.3);
    assert.ok(motion.cheer > 0 && motion.turn === null);
    const quiet = motionOf();
    setQuiet(quiet, true);
    act(quiet, 'hatch');
    assert.ok(quiet.turn === null && quiet.nod > 0);
});

test('told to play it plays one of three games, never the same twice', () => {
    const motion = createMotion({}, seeded(4)), seen = new Set();
    let last = null;
    for (let i = 0; i < 30; i++) {
        act(motion, 'play');
        assert.notEqual(motion.turn, last);
        seen.add((last = motion.turn));
        run(motion, 3.5);
    }
    assert.deepEqual([...seen].sort(), ['bow', 'pounce', 'spin']);
});

test('a 3D form breathes out what its land gives it, a painted one bows instead', () => {
    const plain = motionOf(), form = motionOf(), seen = [];
    act(plain, 'puff');
    assert.equal(plain.turn, 'bow');
    letPuff(form);
    act(form, 'puff');
    run(form, 2.6, (frame) => seen.push([frame.draws ?? 0, frame.puff ?? 0, frame.mouth]));
    const first = seen.findIndex(([, puff]) => puff > 0.5);
    assert.ok(first > 0 && seen.slice(0, first).some(([draws]) => draws > 0.9) && Math.max(...seen.map(([, , mouth]) => mouth)) > 0.5);
    assert.deepEqual(seen.at(-1), [0, 0, 0]);
    seen.reduce((before, now) => { for (const k of [0, 1]) assert.ok(Math.abs(now[k] - before[k]) < 0.2); return now; });
});

test('after its tail it goes twice round, seen from every side, and ends as it stood', () => {
    for (const facing of ['right', 'left']) {
        const motion = motionOf({ facing }), views = [];
        letTurn(motion);
        run(motion, 1);
        const stood = frameOf(motion).flip;
        act(motion, 'spin');
        run(motion, 3.6, ({ view, flip }) => { const now = view === 'side' ? (flip > 0 ? 'right' : 'left') : view; if (Math.abs(flip) > 0.3 && now !== views.at(-1)) views.push(now); });
        const other = facing === 'right' ? 'left' : 'right', round = ['front', other, 'back', facing];
        assert.deepEqual(views, [facing, ...round, ...round]);
        assert.equal(frameOf(motion).flip, stood);
    }
});

test('a lively dragon plays by itself now and then, but not while it is tired, talks or walks, and no other does', () => {
    const plays = (look, name) => { const motion = motionOf(look); if (name === 'walk') setOff(motion.going, 30, 60); else if (name) act(motion, name, { seconds: 60 }); let many = 0, before = null; run(motion, 60, () => { if (motion.turn && !before) many++; before = motion.turn; }); return many; };
    const often = plays({ lively: true, mood: 'happy' });
    assert.ok(often >= 2 && often <= 6, String(often));
    for (const [look, name] of [[{ mood: 'happy' }], [{ lively: true, mood: 'sleepy' }], [{ lively: true, mood: 'grumpy' }], [{ lively: true, pose: 'sit' }], [{ lively: true }, 'talk'], [{ lively: true }, 'walk']]) assert.equal(plays(look, name), 0, JSON.stringify([look, name]));
});

test('it nods twice while it talks, its face to the child or sitting, and nothing jumps', () => {
    for (const look of [{ look: 'child' }, { look: 'child', pose: 'sit' }]) {
        const motion = motionOf(look);
        letLookAhead(motion);
        run(motion, 1.5);
        act(motion, 'talk', { seconds: 3 });
        act(motion, 'nod');
        const start = frameOf(motion).gaze.head[1], downs = [];
        let before = start, wide = 0;
        run(motion, 1, ({ gaze, mouth }) => { assert.ok(Math.abs(gaze.head[1] - before) < 0.12); before = gaze.head[1]; downs.push(before); wide = Math.max(wide, mouth); });
        assert.ok(wide > 0.3);
        assert.equal(downs.filter((y, i) => y > start + 0.2 && y > downs[i - 1] && y >= downs[i + 1]).length, 2);
        assert.ok(Math.abs(before - start) < 0.1);
    }
});

test('it walks as long as its place moves it, also out of sitting', () => {
    const motion = motionOf({ pose: 'sit' });
    setOff(motion.going, 1, 1.6);
    run(motion, 1.5);
    assert.equal(frameOf(motion).walk, 1);
    run(motion, 1);
    assert.equal(frameOf(motion).walk, 0);
    assert.equal(frameOf(motion).cell, 'sit');
});

test('eating: the berry comes to the mouth, gets smaller and is gone, then the dragon is glad', () => {
    const motion = motionOf({ mood: 'grumpy' });
    act(motion, 'eat');
    const sizes = [];
    run(motion, 2.3, ({ meal }) => { if (meal) { sizes.push(meal.size); assert.ok(meal.way >= 0 && meal.way <= 1); } });
    assert.ok(sizes.length > 60 && sizes.at(-1) < sizes[0]);
    sizes.reduce((before, size) => { assert.ok(size <= before); return size; });
    assert.equal(sizes.at(-1), 0);
    run(motion, 0.6);
    assert.ok(frameOf(motion).joy > 0.9);
    run(motion, 2);
    assert.equal(frameOf(motion).cell, 'hungry');
});

test('it turns round smoothly and changes its picture only while it is ducked', () => {
    const motion = motionOf();
    setLook(motion, { facing: 'left', pose: 'lie' });
    let before = frameOf(motion);
    run(motion, 1, (frame) => {
        assert.ok(Math.abs(frame.flip - before.flip) < 0.2);
        if (frame.cell === 'sleep' && before.cell !== 'sleep') assert.ok(frame.squash > 0.15);
        before = frame;
    });
    assert.equal(before.flip, -1);
    assert.equal(before.cell, 'sleep');
});
