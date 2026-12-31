// A dragon that is moved over the ground goes on its paws (src/dragons/form/gait.js, painted/going.js): one that stands stays where it is, walking and running, on two legs and on four.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { KIND_FORMS } from '../src/data/dragonForms.js';
import { fartherAt, feetAt, gaitAt, risesAt, runFor } from '../src/dragons/form/gait.js';
import { poseOf } from '../src/dragons/form/poses.js';
import { bonesOf } from '../src/dragons/form/rig.js';
import { strideOf } from '../src/dragons/form/steps.js';
import { createGoing, goes, goOn, setOff, stepGoing } from '../src/dragons/painted/going.js';

const TURNS = { x: (c, s) => [[1, 0, 0], [0, c, -s], [0, s, c]], y: (c, s) => [[c, 0, s], [0, 1, 0], [-s, 0, c]], z: (c, s) => [[c, -s, 0], [s, c, 0], [0, 0, 1]] };
const times = (a, b) => a.map((row) => [0, 1, 2].map((k) => row[0] * b[0][k] + row[1] * b[1][k] + row[2] * b[2][k])), on = (m, p) => m.map((row) => row[0] * p[0] + row[1] * p[1] + row[2] * p[2]);
const turnOf = ([x, y, z, order = 'XYZ']) => [...order].map((axis) => TURNS[axis.toLowerCase()](...[Math.cos, Math.sin].map((of) => of({ X: x, Y: y, Z: z }[axis])))).reduce(times);
/** Where every bone is in this pose. */
function placesIn(list, { hip, turns }) {
    const out = {};
    for (const { key, up, at } of list) {
        const above = out[up], here = above ? on(above.turn, at.map((value, i) => value - above.rest[i])).map((value, i) => value + above.place[i]) : hip;
        out[key] = { rest: at, place: here, turn: above ? times(above.turn, turnOf(turns[key] ?? [0, 0, 0])) : turnOf(turns[key] ?? [0, 0, 0]) };
    }
    return out;
}
const RIGS = Object.values(KIND_FORMS).map((name) => [name, JSON.parse(readFileSync(new URL(`../public/art/dragons/form/${name}-coarse.json`, import.meta.url)))]);

test('a paw that stands stays where it is, and nothing jumps, however fast it goes', () => {
    const MANY = 60;
    for (const [name, rig] of RIGS) for (const fours of [false, true]) for (const run of [0, 0.4, 1]) {
        const list = bonesOf(rig.bones), rest = { at: Object.fromEntries(list.map(({ key, at }) => [key, at])), tip: rig.sockets.tailTip.at, wings: rig.wings, fours };
        const stride = strideOf(rest.at) * fartherAt(run), { ground } = gaitAt(run), begins = feetAt(run), own = `${name}, ${fours ? 'four' : 'two'} legs, run ${run}`;
        const round = Array.from({ length: MANY + 1 }, (_, i) => placesIn(list, poseOf(rest, 'walk', i / MANY, { run })));
        for (const paw of fours ? Object.keys(begins) : ['hindL', 'hindR']) {
            const ball = paw.startsWith('hind') ? 4 : 3, spots = []; // the ball of a foot; the wrist of a hand
            for (let i = 0; i < MANY; i++) {
                const phase = (((i / MANY - begins[paw]) % 1) + 1) % 1;
                if (phase > 0.02 && phase < ground * 0.72) spots.push([round[i][paw.slice(0, 4) + ball + paw[4]].place[0] + phase * stride, round[i][paw.slice(0, 4) + ball + paw[4]].place[1]]); // before it rolls over its toes
            }
            const [xs, ys] = [0, 1].map((axis) => spots.map((spot) => spot[axis])), slides = Math.max(...xs) - Math.min(...xs), bobs = Math.max(...ys) - Math.min(...ys);
            assert.ok(slides < 0.03 && bobs < 0.02, `${own}: ${paw} slides ${slides.toFixed(3)}, goes up and down ${bobs.toFixed(3)}`);
        }
        for (let i = 0; i < MANY; i++) for (const { key } of list) {
            const far = Math.hypot(...round[i + 1][key].place.map((value, k) => value - round[i][key].place[k]));
            assert.ok(far < 0.05 + 0.04 * run, `${own}: ${key} goes ${far.toFixed(3)} at ${i}`);
        }
    }
});

test('it walks as long as it can, then its steps get longer and quicker, and none of that jumps', () => {
    assert.equal(runFor(1.5), 0);
    assert.ok(runFor(3) > 0.02 && runFor(3) < 0.5 && runFor(9) > 0.6 && runFor(100) > 0.99);
    let before = 0;
    for (let rounds = 0.2; rounds < 20; rounds += 0.1) {
        const quick = rounds / fartherAt(runFor(rounds));
        assert.ok(quick >= before - 1e-3, `at ${rounds.toFixed(1)}: ${quick.toFixed(2)} after ${before.toFixed(2)}`);
        before = quick;
    }
    assert.ok(before < 3.7, `${before} rounds a second`);
    for (const run of [0, 0.3, 0.6, 1]) for (let i = 0; i < 100; i++) assert.ok(Math.abs(risesAt((i + 1) / 100, run) - risesAt(i / 100, run)) < 0.012, `${run}, ${i}`);
    assert.equal(risesAt(0.3, 0), 0, 'walking it has a paw on the ground at any time');
});

test('its steps follow what its place says, and it stands when that says nothing', () => {
    const going = createGoing();
    assert.ok(!goes(going));
    assert.equal(stepGoing(going, 0.02, 0.3), 0);
    let rounds = 0, far = 0;
    for (let i = 0; i < 100; i++) { goOn(going, 0.01); far += 0.01; const run = stepGoing(going, 0.02, 0.3); assert.ok(goes(going)); rounds += run * fartherAt(going.run); }
    assert.ok(Math.abs(rounds * 0.3 - far) < 1e-9);
    assert.ok(going.run === 0, 'half its height a second is a walk');
    for (let i = 0; i < 10; i++) stepGoing(going, 0.02, 0.3);
    assert.ok(!goes(going));
    setOff(going, 3, 1);
    let made = 0;
    for (let i = 0; i < 50; i++) made += stepGoing(going, 0.02, 0.3) * fartherAt(going.run) * 0.3;
    assert.ok(Math.abs(made - 3) < 0.07, `${made} of 3 heights`);
    assert.ok(going.run > 0.5, 'three heights a second is a run');
    for (let i = 0; i < 12; i++) stepGoing(going, 0.02, 0.3);
    assert.ok(!goes(going));
});
