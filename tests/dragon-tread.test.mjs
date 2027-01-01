// The feet of a dragon that its place moves (src/dragons/form/tread.js).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { gaitAt } from '../src/dragons/form/gait.js';
import { movesOf } from '../src/dragons/form/moves.js';
import { bonesOf } from '../src/dragons/form/rig.js';
import { LIFT, strideOf } from '../src/dragons/form/steps.js';
import { atHome, createTread, stepTread, treadIn } from '../src/dragons/form/tread.js';
import { bodyOf } from '../src/dragons/painted/body.js';
import { setOff } from '../src/dragons/painted/going.js';
import { createMotion, frameOf, letLookAhead, letMorph, letPose, letPuff, letTurn, setBody, setLook, step } from '../src/dragons/painted/motion.js';
import { seeded } from '../src/dragons/random.js';
import { placesIn } from './dragon-bones.mjs';

const rig = JSON.parse(readFileSync(new URL('../public/art/dragons/form/glutnase-coarse.json', import.meta.url))), list = bonesOf(rig.bones);
const FEET = { hindL: 'hind4L', hindR: 'hind4R', foreL: 'fore3L', foreR: 'fore3R' };

/** It stands, is moved `far` heights within so many seconds and stands again -> for every picture where its feet are on the ground of its place, and which of them are down */
function walked({ four, far, seconds, soft, way = null, facing = 'right', dt = 1 / 60 }) {
    const rest = { at: Object.fromEntries(list.map(({ key, at }) => [key, at])), tip: rig.sockets.tailTip.at, wings: rig.wings, folded: rig.folded, fours: four }, stride = strideOf(rest.at), motion = createMotion({ mood: 'happy', facing: 'right' }, seeded(3)), dir = way ?? { x: facing === 'left' ? -1 : 1, z: 0 }, long = Math.hypot(dir.x, dir.z), pictures = [];
    setBody(motion, { ...bodyOf({ species: 'glutnase', seed: 3, look: {}, growth: 0.6 }, { growth: 0.6 }), fours: four });
    letTurn(motion); letPose(motion, true); letMorph(motion, true); letLookAhead(motion); letPuff(motion, 'glutnase', new Set());
    for (let i = 0; i < 60; i++) step(motion, dt, stride);
    setLook(motion, { facing, ...(way && { way }) });
    setOff(motion.going, far, seconds, { soft });
    let gone = 0;
    for (let t = 0; t < seconds + 1; t += dt) {
        const share = (to) => { const x = Math.max(0, Math.min(1, to / seconds)); return soft ? x * x * (3 - 2 * x) : x; };
        step(motion, dt, stride);
        gone += far * (share(t + dt) - share(t));
        const frame = frameOf(motion), moves = movesOf(rest, frame), places = placesIn(list, moves.pose, moves.heading);
        pictures.push({ tread: frame.tread, feet: Object.fromEntries(Object.entries(FEET).slice(0, four ? 4 : 2).map(([foot, bone]) => { const [x, y, z] = places[bone].place; return [foot, [x + (gone * dir.x) / long, y, z + (gone * dir.z) / long]]; })) });
    }
    return pictures;
}

test('a foot that is down stays where it is, when it sets off, walks, turns round meanwhile and stops, on two legs and on four', () => {
    for (const four of [false, true]) for (const [name, how] of Object.entries({ gently: { far: 2, seconds: 1.6, soft: true }, evenly: { far: 1.2, seconds: 1 }, 'the other way': { far: 1.2, seconds: 1, facing: 'left' }, aslant: { far: 1.5, seconds: 1.3, soft: true, way: { x: 1, z: 1 } }, 'a little': { far: 0.3, seconds: 0.6, soft: true } })) {
        const pictures = walked({ four, ...how });
        for (const foot of Object.keys(pictures[0].feet)) {
            let down = null, steps = 0;
            for (const { tread, feet } of pictures) {
                if (!tread || tread[foot].up > 0) { steps += down && tread ? 1 : 0; down = null; continue; } // at home it may lift a paw for something else
                down ??= feet[foot];
                const slides = Math.hypot(feet[foot][0] - down[0], feet[foot][2] - down[2]);
                assert.ok(slides < (how.facing ? 0.07 : 0.035), `${four ? 'four' : 'two'} legs, ${name}: ${foot} slides ${slides.toFixed(3)}`);
            }
            assert.ok(steps >= 2, `${name}: ${foot} goes up ${steps} times`);
        }
        assert.equal(pictures.at(-1).tread, null, 'at the end all are at home');
    }
});

test('nothing jumps, however seldom it is asked and whenever it is moved again', () => {
    for (const fours of [false, true]) for (const dt of [1 / 60, 1 / 20]) {
        const tread = createTread(), used = Object.keys(FEET).slice(0, fours ? 4 : 2);
        let before = treadIn(tread);
        assert.equal(before, null);
        for (let i = 0; i < 900; i++) {
            const walks = i % 70 < 40, run = Math.max(0, Math.sin(i / 90)), gait = gaitAt(run);
            stepTread(tread, { walks, rounds: walks ? 1.5 * dt : 0, run, way: 0.3, turned: i % 200 < 20 ? 2 * dt : 0, fours }, dt);
            const now = treadIn(tread);
            if (before && now) for (const foot of used) { const [a, b] = [now, before].map((all) => [...all[foot].at, all[foot].up * LIFT]); assert.ok(Math.hypot(...a.map((value, k) => value - b[k])) < 0.04 + (6 * dt * gait.reach) / gait.ground, `${fours ? 'four' : 'two'} legs, ${dt}: ${foot} jumps at ${i}: ${b} ${a}`); }
            before = now;
        }
        for (let i = 0; i < 60; i++) stepTread(tread, { walks: false, fours }, 1 / 60);
        assert.ok(atHome(tread));
    }
});
