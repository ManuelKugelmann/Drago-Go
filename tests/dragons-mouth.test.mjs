import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { RIGGED } from '../src/data/dragonArt.js';
import { MOUTH_LINES, SEATED } from '../src/data/dragonMouths.js';
import { act, createMotion, frameOf, letMorph, setLook, setQuiet, step } from '../src/dragons/painted/motion.js';
import { gapeOf, lipAt, roomForJaw, talkAt, yawnAt } from '../src/dragons/painted/mouth.js';

const moving = (look = {}) => { const motion = createMotion(look, () => 0.5); letMorph(motion, true); return motion; };
const run = (motion, seconds, look = () => {}) => { for (let t = 0; t < seconds; t += 1 / 30) { step(motion, 1 / 30); look(frameOf(motion), t); } };

test('every species has a line for its mouth, standing and sitting, that hangs below its corner', () => {
    for (const species of RIGGED) for (const line of [MOUTH_LINES[species], SEATED[species][1]]) {
        const [corner, front] = line, wide = front - corner, low = lipAt(line, corner + wide * 0.6);
        assert.ok(wide > 30, species);
        assert.ok(low > lipAt(line, corner) + 0.08 * wide, species);
    }
});

test('speaking opens and shuts the mouth unevenly and never over the top', () => {
    const open = Array.from({ length: 300 }, (_, i) => talkAt(i / 60));
    assert.ok(Math.min(...open) >= 0 && Math.max(...open) <= 1 && Math.max(...open) > 0.5);
    const tops = open.filter((v, i) => i && v > open[i - 1] && v >= (open[i + 1] ?? 1));
    assert.ok(tops.length > 12 && Math.max(...tops) > 2 * Math.min(...tops));
    const seen = [], motion = moving();
    act(motion, 'talk', { seconds: 4 });
    run(motion, 4, ({ mouth }) => seen.push(mouth));
    assert.ok(seen.reduce((sum, mouth) => sum + mouth, 0) / seen.length > 0.35, 'open enough to be seen');
    assert.ok(seen.filter((mouth) => mouth < 0.15).length > seen.length / 10, 'and shut in between');
});

test('a yawn begins and ends shut', () => {
    assert.ok(yawnAt(0) === 0 && yawnAt(1) < 1e-6 && yawnAt(0.45) > 0.95);
});

test('it speaks as long as told, standing or sitting, and shuts its mouth by itself', () => {
    for (const pose of ['stand', 'sit']) {
        const motion = moving({ pose }), seen = [];
        act(motion, 'talk', { seconds: 1.5 });
        run(motion, 1.5, ({ mouth, cell }) => { seen.push(mouth); assert.ok(cell === pose || cell === 'blink'); });
        assert.ok(Math.max(...seen) > 0.4, pose);
        run(motion, 0.3);
        assert.equal(frameOf(motion).mouth, 0);
    }
});

test('a hungry dragon gets up to speak and sits down again, unless little movement is wanted', () => {
    const motion = moving({ mood: 'grumpy' }), seen = [];
    assert.equal(frameOf(motion).cell, 'hungry');
    act(motion, 'talk', { seconds: 1.5 });
    run(motion, 5, ({ mouth, cell }) => { seen.push(mouth); if (mouth > 0.02) assert.ok(cell === 'stand' || cell === 'blink', cell); });
    assert.ok(seen.filter((mouth) => mouth > 0.3).length > 12, 'it says all of it, once it is up');
    assert.equal(frameOf(motion).cell, 'hungry');
    const quiet = moving({ mood: 'grumpy' });
    setQuiet(quiet, true);
    act(quiet, 'talk', { seconds: 1 });
    run(quiet, 2, ({ cell }) => assert.equal(cell, 'hungry'));
});

test('another action ends the speaking', () => {
    const motion = moving();
    act(motion, 'talk', { seconds: 9 });
    run(motion, 0.5);
    act(motion, 'wave');
    run(motion, 0.3);
    assert.equal(frameOf(motion).mouth, 0);
});

test('it opens its mouth for the berry, chews, is glad and shuts it', () => {
    const motion = moving(), seen = [];
    act(motion, 'eat');
    run(motion, 4.5, ({ mouth }, t) => seen.push([t, mouth]));
    const between = (a, b) => seen.filter(([t]) => t >= a && t < b).map(([, mouth]) => mouth);
    assert.ok(Math.max(...between(0.5, 0.8)) > 0.6);
    assert.ok(Math.min(...between(0.8, 2.3)) < 0.1 && Math.max(...between(1.7, 2.3)) > 0.15);
    assert.ok(Math.max(...between(2.6, 3.4)) > 0.4);
    assert.equal(seen.at(-1)[1], 0);
});

test('a tired dragon yawns once before it lies down, one that is put to bed awake does not', () => {
    const tired = moving(), seen = [];
    setLook(tired, { mood: 'sleepy' });
    run(tired, 6, ({ mouth, cell }) => { seen.push(mouth); if (mouth > 0.5) assert.ok(cell === 'stand' || cell === 'blink'); });
    assert.ok(Math.max(...seen) > 0.9);
    assert.equal(frameOf(tired).cell, 'sleep');
    const awake = moving();
    setLook(awake, { pose: 'lie' });
    run(awake, 4, ({ mouth }) => assert.equal(mouth, 0));
    assert.equal(frameOf(awake).cell, 'sleep');
});

test('a tired dragon that is still up yawns now and then and stays on its feet', () => {
    const tired = moving(), seen = [];
    setLook(tired, { mood: 'tired' });
    run(tired, 60, ({ mouth, cell }) => { seen.push(mouth); assert.ok(cell === 'stand' || cell === 'blink'); });
    const yawns = seen.filter((mouth, i) => mouth > 0.9 && !(seen[i - 1] > 0.9)).length;
    assert.ok(yawns >= 3 && yawns <= 8, `${yawns}`);
});

test('for who wants little movement the mouth stays shut and nothing waits for a yawn', () => {
    const quiet = moving();
    setQuiet(quiet, true);
    act(quiet, 'talk');
    setLook(quiet, { mood: 'sleepy' });
    run(quiet, 1.8, ({ mouth }) => assert.equal(mouth, 0));
    assert.equal(frameOf(quiet).cell, 'sleep');
});

test('the net gets room under the chin and nowhere else', () => {
    for (const species of ['frostling', 'blattwedel']) {
        const { eye, parts: { body } } = JSON.parse(readFileSync(new URL(`../public/art/dragons/rig/${species}.json`, import.meta.url))), line = MOUTH_LINES[species];
        const moved = roomForJaw(body.points, body.triangles, eye.at, line).map(([x, y], i) => [body.points[i], x, y]).filter(([from, x, y]) => from[0] !== x || from[1] !== y);
        assert.ok(moved.length > 0 && moved.length < 30, `${species} ${moved.length}`);
        for (const [from, x, y] of moved) assert.ok(x === from[0] && y > from[1] && from[1] > eye.at[1] + lipAt(line, from[0] - eye.at[0]));
    }
});

test('the gap grows with how far it is open', () => {
    assert.deepEqual(gapeOf([10, 110, 0, 0, 0, 0], 0), [10, 110, 0]);
    assert.equal(gapeOf([10, 110, 0, 0, 0, 0], 0.5)[2], 12);
});
