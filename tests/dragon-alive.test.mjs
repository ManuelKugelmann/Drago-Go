// What a dragon as a 3D form does by itself (src/dragons/form/alive.js, neck.js, painted/motion.js): it turns the short way round, looks over its shoulder, glances at things, and its head never jumps.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { headingOf, movesOf } from '../src/dragons/form/moves.js';
import { shoulderOf } from '../src/dragons/form/neck.js';
import { bonesOf } from '../src/dragons/form/rig.js';
import { setOff } from '../src/dragons/painted/going.js';
import { act, createMotion, frameOf, letLookAhead, letMorph, letPose, letPuff, letTurn, lookAt, setLook, setQuiet, step } from '../src/dragons/painted/motion.js';
import { seeded } from '../src/dragons/random.js';
import { stirs } from '../src/dragons/painted/stir.js';
import { sightsOf } from '../src/motion-steps.js';

const STEP = 1 / 30, rig = JSON.parse(readFileSync(new URL('../public/art/dragons/form/frostling-coarse.json', import.meta.url))), list = bonesOf(rig.bones);
const rest = { at: Object.fromEntries(list.map(({ key, at }) => [key, at])), tip: list.at(-1).at, wings: rig.wings, folded: rig.wings, curls: [] };
const awake = (look, seed = 4) => { const motion = createMotion(look, seeded(seed)); letPuff(motion); letTurn(motion); letPose(motion, true); letMorph(motion, true); letLookAhead(motion); return motion; };
const run = (motion, seconds, each) => { for (let t = 0; t < seconds; t += STEP) { step(motion, STEP); each?.(frameOf(motion), t); } return motion; };
const yawOf = (frame) => { const { turns } = movesOf(rest, frame).pose; return ['neck1', 'neck2', 'head'].reduce((sum, key) => sum + (turns[key]?.[1] ?? 0), 0); };
const apart = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));

test('it turns the short way round, whatever way it goes next', () => {
    const ways = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, -1], [-1, -1], [1, 1], [-1, 1]].map(([x, z]) => ({ x, z }));
    for (const from of ways) for (const to of ways) {
        const motion = awake({ way: from });
        setOff(motion.going, 5, 10);
        run(motion, 3);
        const start = headingOf(frameOf(motion));
        setLook(motion, { way: to });
        let gone = 0, before = start;
        run(motion, 1.5, (frame) => { const now = headingOf(frame); gone += apart(now, before); assert.ok(apart(now, before) <= 9 * STEP + 1e-6, 'it does not jump'); before = now; });
        assert.ok(gone < apart(before, start) + 0.05, `${JSON.stringify(from)} -> ${JSON.stringify(to)}: ${gone.toFixed(2)} for ${apart(before, start).toFixed(2)}`);
    }
});

test('its head never jumps, whatever it does', () => {
    for (const look of [{ look: 'child', lively: true }, { look: 'child', facing: 'backLeft' }, { look: 'child', facing: 'back' }, { facing: 'left' }]) for (const seed of [1, 2, 3]) {
        const motion = awake({ mood: 'happy', ...look }, seed);
        let before = null;
        run(motion, 90, (frame, t) => {
            if (Math.abs(t - 40) < STEP / 2) act(motion, 'spin');
            if (Math.abs(t - 60) < STEP / 2) setLook(motion, { facing: 'backRight' });
            const now = yawOf(frame);
            if (before !== null) assert.ok(Math.abs(now - before) / STEP < 14, `${JSON.stringify(look)} ${seed}, ${t.toFixed(1)} s: ${((now - before) / STEP).toFixed(1)} radians a second`);
            before = now;
        });
    }
});

test('it looks to the side of the screen where the thing is, however it stands', () => {
    for (const first of ['right', 'left']) for (const facing of ['right', 'left', 'front', 'back', 'frontRight', 'frontLeft', 'backRight', 'backLeft']) {
        const [right, left] = [1, -1].map((x) => {
            const motion = run(awake({ mood: 'happy', facing: first }, 3), 2);
            setLook(motion, { facing, look: { x, y: 0 } });
            const frame = frameOf(run(motion, 3)), { gaze } = movesOf(rest, frame), away = Math.sin(headingOf(frame)) > 0.1; // seen from behind its left is on the left
            return { nose: Math.cos(headingOf(frame) + yawOf(frame)), eye: gaze[0] * (away ? -1 : 1) };
        });
        assert.ok(right.nose > left.nose + 0.3, `${first}, ${facing}: its head ${right.nose.toFixed(2)} and ${left.nose.toFixed(2)}`);
        assert.ok(right.eye > 0.2 && left.eye < -0.2, `${first}, ${facing}: its eyes ${right.eye.toFixed(2)} and ${left.eye.toFixed(2)}`);
    }
});

test('there for the child, it turns its face to a finger, also to one that is behind it, and back again', () => {
    for (const [facing, side] of [['right', 1], ['left', -1]]) for (const x of [0.35, 0.6, 1]) {
        const motion = run(awake({ look: 'child', facing, mood: 'happy' }, 5), 2), nose = () => { const frame = frameOf(motion); return Math.cos(headingOf(frame) + yawOf(frame)); };
        lookAt(motion, { x: x * side, y: 0 });
        run(motion, 2);
        assert.ok(nose() * side > 0.6, `${facing}, ahead ${x}: ${nose().toFixed(2)}`);
        lookAt(motion, { x: -x * side, y: 0 });
        run(motion, 2);
        assert.ok(nose() * side < (x > 0.5 ? -0.2 : 0.1), `${facing}, behind ${x}: ${nose().toFixed(2)}`);
        lookAt(motion, null);
        run(motion, 6);
    }
});

test('it ends a small thing before it plays, and leaves it off quickly when something is asked of it', () => {
    for (const seed of [1, 2, 3, 4, 5, 6]) { let small = null; const motion = awake({ look: 'child', mood: 'happy', lively: true }, seed); run(motion, 120, (frame) => { if (motion.turn && small) assert.ok(small.at > 0.95, `${small.name} at ${small.at.toFixed(2)}`); small = motion.turn ? null : frame.small; }); }
    const motion = awake({ look: 'child', mood: 'happy' });
    for (let i = 0; i < 9000 && !(motion.alive.small?.at > 0.3); i++) step(motion, STEP);
    act(motion, 'wave');
    run(motion, 0.4);
    assert.equal(motion.alive.small, null);
});

test('from behind it looks round at the child now and then, over the shoulder that is nearer, and goes its own way in between', () => {
    for (const [facing, to] of [['backRight', 1], ['backLeft', -1]]) {
        let round = 0, away = 0, all = 0;
        run(awake({ look: 'child', facing }), 60, (frame) => { all++; if (frame.over > 0.95) { round++; assert.equal(frame.to, to); assert.ok(movesOf(rest, frame).gaze[0] * to < -0.5, 'its eyes go the rest of the way'); } else if (!frame.over) away++; });
        assert.ok(round / all > 0.2 && away / all > 0.3, `${facing}: ${round} and ${away} of ${all}`);
    }
    assert.equal(shoulderOf(Math.PI / 2, -1), -1);
    assert.equal(shoulderOf(Math.PI / 2, 1), 1);
});

test('with the child it does not stare: its eyes go aside and come back, to the things that stand about above all', () => {
    const glances = (sights) => { let aside = 0, high = 0, all = 0; run(awake({ look: 'child', sights }), 120, (frame) => { const [right, up] = movesOf(rest, frame).gaze; all++; if (right > 0.2) { aside++; if (up > 0.35) high++; } }); return { aside: aside / all, high: high / all }; };
    const plain = glances(), told = glances([{ x: 0.8, y: -0.9 }]);
    assert.ok(plain.aside > 0.02 && plain.aside < 0.5, `aside ${plain.aside}`);
    assert.ok(told.high > plain.high * 1.5 && told.aside < 0.6, `${told.high} of its time up there, else ${plain.high}`);
});

test('small things come by themselves, fewer where the device has little to give, none for who wants little movement or while it talks', () => {
    const count = (much, look = {}, quiet = false, spared = false, more = null, seed = 4) => { const motion = awake({ look: 'child', mood: 'happy', ...look }, seed), seen = new Set(); let times = 0, last = null; setQuiet(motion, quiet, spared); run(motion, much, (frame) => { more?.(motion); const name = frame.small?.name ?? null; if (name && name !== last) { times++; seen.add(name); } last = name; }); return { times, seen }; };
    const usual = count(600), spared = count(600, {}, false, true);
    assert.ok(usual.times >= 50 && usual.seen.size >= 4, `${usual.times}`);
    assert.ok(spared.times < usual.times * 0.95 && spared.times > 30);
    assert.ok(![...usual.seen].some((name) => ['sniffs', 'preens', 'stretches', 'yawns', 'rounds'].includes(name)) && ['sniffs', 'preens', 'stretches', 'yawns', 'rounds'].every((name) => [1, 2, 3, 4, 5, 6].some((seed) => count(400, { lively: true }, false, false, null, seed).seen.has(name))));
    assert.equal(count(100, {}, true).times, 0);
    assert.equal(count(60, {}, false, false, (motion) => { motion.talk = 1; }).times, 0);
});

test('with few pictures its eyes still shut now and then', () => {
    const motion = awake({ look: 'child' });
    let shut = 0;
    for (let t = 0; t < 120; t += 0.31) { step(motion, 0.31); if (frameOf(motion).lid > 0.6) shut++; }
    assert.ok(shut > 12, `${shut} pictures`);
});

test('with its back to who looks at it, what its face does is no new picture, until it looks round', () => {
    const frame = { ...frameOf(run(awake({ look: 'child', facing: 'backRight', mood: 'calm' }), 0.1)), over: 0 }, eyes = { ...frame.gaze, eye: [0.9, 0] };
    for (const change of [{ lid: 0.8 }, { cell: 'blink' }, { lick: 0.5 }, { gaze: eyes }]) {
        assert.equal(stirs(frame, { ...frame, ...change }), false, JSON.stringify(change));
        assert.equal(stirs({ ...frame, over: 0.5 }, { ...frame, over: 0.5, ...change }), true, JSON.stringify(change));
        assert.equal(stirs({ ...frame, view: 'side' }, { ...frame, view: 'side', ...change }), true, JSON.stringify(change));
    }
    assert.equal(stirs(frame, { ...frame, over: 0.1 }), true);
    assert.equal(stirs(frame, { ...frame, cell: 'sleep' }), true);
});

test('what stands about, seen from its eyes', () => {
    const picture = { left: 100, top: 100, width: 150, height: 100 };
    assert.deepEqual(sightsOf(picture, [{ left: 385, top: 125, width: 20, height: 20 }, { left: 0, top: 0, width: 0, height: 0 }], 200), [{ x: 1, y: 0 }]);
});
