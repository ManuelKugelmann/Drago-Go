// A dragon that turns round on the spot steps there, and its tail comes after (src/dragons/form/pivot.js, trail.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { KIND_FORMS } from '../src/data/dragonForms.js';
import { MATERIALS, STIFF } from '../src/data/dragonGrowths.js';
import { pivotIn, createPivot, stepPivot } from '../src/dragons/form/pivot.js';
import { poseOf } from '../src/dragons/form/poses.js';
import { bonesOf } from '../src/dragons/form/rig.js';
import { createTrail, stepTrail, trailIn } from '../src/dragons/form/trail.js';
import { createMotion, frameOf, letLookAhead, letMorph, letPose, letPuff, letTurn, setLook, step } from '../src/dragons/painted/motion.js';
import { stirs } from '../src/dragons/painted/stir.js';
import { seeded } from '../src/dragons/random.js';

const TURNS = { x: (c, s) => [[1, 0, 0], [0, c, -s], [0, s, c]], y: (c, s) => [[c, 0, s], [0, 1, 0], [-s, 0, c]], z: (c, s) => [[c, -s, 0], [s, c, 0], [0, 0, 1]] };
const times = (a, b) => a.map((row) => [0, 1, 2].map((k) => row[0] * b[0][k] + row[1] * b[1][k] + row[2] * b[2][k])), on = (m, p) => m.map((row) => row[0] * p[0] + row[1] * p[1] + row[2] * p[2]);
const turnOf = ([x, y, z, order = 'XYZ']) => [...order].map((axis) => TURNS[axis.toLowerCase()](...[Math.cos, Math.sin].map((of) => of({ X: x, Y: y, Z: z }[axis])))).reduce(times);
/** Where every bone is in this pose, its body turned like that. */
function placesIn(list, { hip, turns }, heading) {
    const out = {}, body = TURNS.y(Math.cos(heading), Math.sin(heading));
    for (const { key, up, at } of list) {
        const above = out[up], here = above ? on(above.turn, at.map((value, i) => value - above.rest[i])).map((value, i) => value + above.place[i]) : on(body, hip), own = turnOf(turns[key] ?? [0, 0, 0]);
        out[key] = { rest: at, place: here, turn: times(above ? above.turn : body, own) };
    }
    return out;
}
const RIGS = Object.values(KIND_FORMS).map((name) => [name, JSON.parse(readFileSync(new URL(`../public/art/dragons/form/${name}-coarse.json`, import.meta.url)))]);
/** -> every moment of a turn from 0 to goal: { heading, pivot, up } */
function turned(goal, { speed = 4, dt = 1 / 60, seconds = 2 } = {}) {
    const pivot = createPivot(), seen = [];
    let heading = 0;
    stepPivot(pivot, { from: 0, to: 0, goal: 0, free: true }, dt);
    for (let t = 0; t < seconds - 1e-9; t += dt) {
        const from = heading;
        heading += Math.max(-speed * dt, Math.min(speed * dt, goal - heading));
        stepPivot(pivot, { from, to: heading, goal, free: true }, dt);
        seen.push({ heading, pivot: pivotIn(pivot, heading), up: pivot.up?.foot ?? null });
    }
    return seen;
}

test('a foot that stands stays where it is while the body turns over it, on two legs and on four, and nothing jumps', () => {
    for (const [name, rig] of RIGS) for (const fours of [false, true]) for (const [goal, speed] of [[2.5, fours ? 3.4 : 4], [-2.5, fours ? 3.4 : 4], [0.56, 1.5]]) {
        const list = bonesOf(rig.bones), rest = { at: Object.fromEntries(list.map(({ key, at }) => [key, at])), tip: rig.sockets.tailTip.at, wings: rig.wings, fours }, own = `${name}, ${fours ? 'four' : 'two'} legs, round by ${goal}`;
        const seen = turned(goal, { speed }), places = seen.map(({ heading, pivot }) => placesIn(list, poseOf(rest, 'stand', 0, { breath: 0, pivot: pivot && { L: { ...pivot.L, near: 1 }, R: { ...pivot.R, near: 1 } } }), heading));
        for (const [foot, key, other] of [[0, 'hind4L', 'fore3R'], [1, 'hind4R', 'fore3L']]) for (const bone of fours ? [key, other] : [key]) {
            let down = null;
            for (let i = 0; i < seen.length; i++) {
                const { place } = places[i][bone];
                if (i) assert.ok(Math.hypot(...place.map((value, k) => value - places[i - 1][bone].place[k])) < (Math.abs(goal) > 1 ? 0.09 : 0.035), `${own}: ${bone} jumps at ${i}`);
                if (seen[i].up === foot) { down = null; continue; }
                down ??= place;
                const slides = Math.hypot(place[0] - down[0], place[2] - down[2]);
                assert.ok(slides < (Math.abs(goal) > 1 ? 0.05 : 0.02), `${own}: ${bone} slides ${slides.toFixed(3)} at ${i}`);
            }
        }
    }
});

test('one foot after the other goes up, and at the end both are under it', () => {
    for (const goal of [3, -3, 1, 0.5, 0.25, 0.1]) {
        const seen = turned(goal, { speed: Math.abs(goal) > 1 ? 4 : 1.5 }), steps = seen.filter(({ up }, i) => up !== null && up !== seen[i - 1]?.up).length;
        assert.ok(seen.some(({ pivot }) => pivot?.L.up > 0) && seen.some(({ pivot }) => pivot?.R.up > 0), `both step for ${goal}`);
        assert.ok(seen.every(({ pivot }) => !pivot || !pivot.L.up || !pivot.R.up), `never both are up, for ${goal}`);
        assert.ok(steps >= 2 && steps <= 7, `${steps} steps for ${goal}`);
        assert.ok(!seen.at(-1).pivot, `it stands for ${goal}`);
    }
});

test('however seldom it is asked, its feet and its tail do the same', () => {
    const often = turned(2.2, { dt: 1 / 60, seconds: 0.6 }).at(-1), seldom = turned(2.2, { dt: 0.2, seconds: 0.6 }).at(-1);
    for (const side of ['L', 'R']) assert.ok(Math.abs((often.pivot?.[side].turned ?? 0) - (seldom.pivot?.[side].turned ?? 0)) < 0.06, side);
    const tails = [1 / 60, 0.2].map((dt) => { const trail = createTrail(); for (let t = 0; t < 0.6 - 1e-9; t += dt) stepTrail(trail, [3, 0], true, dt); return trailIn(trail).tail; });
    tails[0].forEach(([much], i) => assert.ok(Math.abs(much - tails[1][i][0]) < 1e-6, `tail${i + 1}`));
});

test('its tail comes after, goes on a little and rests', () => {
    const trail = createTrail(), seen = [];
    for (let i = 0; i < 180; i++) { stepTrail(trail, [i < 30 ? 5 : 0, 0], true, 1 / 60); seen.push(trailIn(trail)); }
    const all = seen.map((bones) => bones?.tail.reduce((sum, [much]) => sum + much, 0) ?? 0);
    assert.ok(Math.min(...all.slice(0, 30)) < -0.15, 'it lags behind');
    assert.ok(Math.max(...all.slice(30)) > 0.1, 'it goes on');
    assert.ok(all.every((much) => Math.abs(much) < 1.1));
    assert.equal(seen.at(-1), null, 'it rests');
});

test('whoever turns is painted anew until its feet and its tail are at rest, and then no more', () => {
    const motion = createMotion({ mood: 'calm', facing: 'right' }, seeded(5));
    letTurn(motion); letPose(motion, true); letMorph(motion, true); letLookAhead(motion); letPuff(motion, 'glutnase', new Set());
    for (let i = 0; i < 30; i++) step(motion, 1 / 30);
    setLook(motion, { facing: 'left' });
    let stepped = false, rested = 0;
    for (let i = 0; i < 90; i++) {
        const before = frameOf(motion);
        step(motion, 1 / 30);
        const now = frameOf(motion);
        stepped ||= Boolean(now.pivot?.L.up || now.pivot?.R.up);
        if (now.pivot || now.trail) assert.ok(stirs(before, now)); else if (i > 60) rested += 1;
        assert.equal(now.walk, 0, 'it goes nowhere');
    }
    assert.ok(stepped && rested > 20, `${rested}`);
});

test('what hangs on it is thrown about by a leap and rests again; no stone bends', () => {
    const trail = createTrail(), seen = [];
    let before = 0;
    for (let i = 0; i < 120; i++) {
        const high = i < 30 ? 0.08 * Math.abs(Math.sin((Math.PI * i) / 30)) : 0;
        stepTrail(trail, [0, (high - before) * 60], true, 1 / 60);
        before = high;
        seen.push(trailIn(trail));
    }
    const highs = seen.map((one) => one?.hair[1] ?? 0);
    assert.ok(Math.min(...highs) < -0.005 && Math.max(...highs) > 0.005 && highs.every((high) => Math.abs(high) <= 0.07), `${Math.min(...highs)} ${Math.max(...highs)}`);
    assert.equal(seen.at(-1), null);
    assert.ok(STIFF.length >= 9 && ['fur', 'feather', 'wave', 'leaf'].every((name) => !STIFF.includes(MATERIALS[name].cell)), 'stones and scales do not bend, hair does');
});
