import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { RIGGED } from '../src/data/dragonArt.js';
import { act, createMotion, frameOf, letMorph, lookAt, loopFrame, setLook, setQuiet, setVoice, step, stillFrame } from '../src/dragons/painted/motion.js';
import { AWAKE, EYE_SHAPES } from '../src/data/dragonEyeShapes.js';
import { POINTS } from '../src/data/dragonPoints.js';
import { SEATED_EYES } from '../src/data/dragonSeatedEyes.js';
import { lidsOf } from '../src/dragons/painted/eyes.js';
import { eyeNets, lidAt, turnSeated } from '../src/dragons/painted/seated.js';
import { createGaze, gazeOf, stepGaze } from '../src/dragons/painted/rig/gaze.js';
import { poseOf, strideOf } from '../src/dragons/painted/rig/pose.js';
import { followRow, layOf, wingRow } from '../src/dragons/painted/rig/rows.js';
import { after, around, chain, moved, STILL } from '../src/dragons/painted/rig/skin.js';
import { seeded } from '../src/dragons/random.js';

const near = (a, b, by = 1e-9) => a.every((v, i) => Math.abs(v - b[i]) <= by);
const rigOf = (species) => JSON.parse(readFileSync(new URL(`../public/art/dragons/rig/${species}.json`, import.meta.url)));
const rest = stillFrame({});
const follows = (point, follow, moves) => [...followRow(layOf([point], { follow: [follow] }), moves)];

test('a turn keeps its own point still and goes clockwise on the screen', () => {
    const turn = around([10, 20], { turn: Math.PI / 2 });
    assert.ok(near(moved(turn, [10, 20]), [10, 20]));
    assert.ok(near(moved(turn, [11, 20]), [10, 21]));
    assert.ok(near(moved(after(around([0, 0], { to: [5, 0] }), turn), [10, 20]), [15, 20]));
});

test('in a chain every bone hangs on the end of the one before', () => {
    const joints = [[0, 0], [10, 0], [20, 0]], [first, second] = chain(joints, [0.4, 0.5]);
    assert.ok(near(moved(first, joints[1]), moved(second, joints[1])));
    assert.ok(near(follows([10, 0], [0, 0.3, 1, 0.7], [first, second]), moved(first, [10, 0]), 1e-5));
});

for (const species of RIGGED) {
    const rig = rigOf(species), { points, follow } = rig.parts.body;
    const place = (frame) => { const { body } = poseOf(rig, frame); return points.map((point, i) => follows(point, follow[i], body)); };
    const strayed = (a, b) => a.map(([x, y], i) => Math.hypot(x - b[i][0], y - b[i][1]));
    const tailFrom = 1 + rig.legs + rig.joints.neck.length; // bones: trunk, legs, neck, head, tail
    const shareOf = (i, from, to) => follow[i].reduce((sum, v, k) => sum + (k % 2 === 0 && v >= from && v < to ? follow[i][k + 1] : 0), 0);

    test(`${species}: its files are there and every point follows bones that exist, in shares that make a whole`, () => {
        assert.ok(existsSync(new URL(`../public/art/dragons/rig/${species}.webp`, import.meta.url)));
        const bones = poseOf(rig, rest);
        for (const [name, moves] of [['body', bones.body], ['arm', bones.arm]]) for (const bone of rig.parts[name].follow) {
            assert.ok(Math.abs(bone.reduce((sum, v, i) => sum + (i % 2 ? v : 0), 0) - 1) < 0.02);
            assert.ok(bone.every((v, i) => i % 2 || moves[v]));
        }
    });
    test(`${species}: a wagging tail moves neither head nor feet, a turning head moves no tail`, () => {
        const calm = place(rest), wagging = strayed(calm, place({ ...rest, swing: 1.6, wag: 0 })), looking = strayed(calm, place({ ...rest, gaze: { eye: [1, 0], head: [1, 0.5] } }));
        const largest = Math.max(...wagging);
        assert.ok(largest > 8 && Math.max(...looking) > 5);
        points.forEach((_, i) => {
            if (shareOf(i, 1, tailFrom) > 0.97) assert.ok(wagging[i] < 0.06 * largest, `point ${points[i]} went ${wagging[i]}`);
            if (shareOf(i, tailFrom, 99) > 0.97) assert.ok(looking[i] < 1, `point ${points[i]} went ${looking[i]}`);
        });
    });
    test(`${species}: walking, every foot stands or is in the air, never in the ground, and the loop closes`, () => {
        const round = Array.from({ length: 41 }, (_, i) => poseOf(rig, loopFrame(i / 40, { action: 'walk' })).body);
        rig.joints.legs.forEach(([, joint], leg) => {
            const foot = leg ? joint : [joint[0], rig.box[3]]; // the near one goes on to its sole, the lowest of the painting
            const way = round.map((body) => moved(body[1 + leg], foot)), standing = way.filter(([, y]) => Math.abs(y - foot[1]) < 0.01);
            assert.ok(standing.length > 20 && way.every(([, y]) => y < foot[1] + 0.01) && Math.min(...way.map(([, y]) => y)) < foot[1] - 30);
            assert.ok(near(way[0], way.at(-1), 1e-6));
        });
        assert.ok(strideOf(rig) > 0.15 && strideOf(rig) < 0.4, String(strideOf(rig)));
    });
    test(`${species}: flying, the wings beat up and down, the feet trail behind the hips, and the loop closes`, () => {
        const round = Array.from({ length: 21 }, (_, i) => poseOf(rig, loopFrame(i / 20, { action: 'fly' })));
        const [rootX, rootY] = rig.joints.wing, tips = round.map(({ wing }) => moved(wing, [rootX - 150, rootY])[1] - moved(wing, [rootX, rootY])[1]);
        assert.ok(Math.min(...tips) < -60 && Math.max(...tips) > 40, `${Math.min(...tips)} ${Math.max(...tips)}`);
        rig.joints.legs.forEach(([hip, foot], leg) => { for (const { body } of round) assert.ok(moved(body[1 + leg], foot)[0] < moved(body[1 + leg], hip)[0] - 0.5 * (foot[1] - hip[1])); });
        assert.ok(near(round[0].wing, round.at(-1).wing, 1e-6) && Math.abs(round[0].flex - round.at(-1).flex) < 1e-6);
        const tip = (flex) => wingRow(layOf([[rootX - 200, rootY]], { deep: [1] }), [rootX, rootY], STILL, flex);
        assert.ok(Math.max(...round.map(({ flex }) => Math.abs(tip(flex)[1] - rootY))) > 50); // the tip trails
    });
    test(`${species}: sliding, it lies: the tail behind the hips, the head up in front of them and not turned, the wing along its back`, () => {
        const { body, head, wing } = poseOf(rig, { ...loopFrame(0, { action: 'fly' }), slide: 1, wing: 0, bend: 0 }), { neck, tail, wing: root } = rig.joints;
        const hip = moved(body[1], rig.joints.legs[0][0]), skull = moved(head, rig.face.at), tip = moved(body.at(-1), tail.at(-1));
        assert.ok(tip[0] < hip[0] - 150 && Math.abs(tip[1] - moved(body[0], tail[0])[1]) < 130, `${tip} ${hip}`);
        assert.ok(skull[0] > hip[0] + 150 && skull[1] < moved(body[0], neck[0])[1]);
        assert.ok(Math.abs(Math.atan2(head[1], head[0])) < 0.12);
        assert.ok(moved(wing, [root[0] - 150, root[1] - 150])[0] < moved(wing, root)[0] - 100);
    });
}

test('it looks around by itself: rests, jumps, and the head comes after the eyes', () => {
    const gaze = createGaze(seeded(3)), eyes = [];
    let jumps = 0, resting = 0;
    for (let i = 0; i < 1800; i++) {
        const before = gaze.x;
        stepGaze(gaze, 1 / 60);
        const by = Math.abs(gaze.x - before), { eye, head } = gazeOf(gaze);
        if (by > 0.1) jumps += 1;
        if (by < 0.004) resting += 1;
        assert.ok([...eye, ...head].every((v) => Math.abs(v) <= 1));
        eyes.push(eye[0]);
    }
    assert.ok(jumps >= 5 && resting > 1200, `${jumps} ${resting}`);
    assert.ok(Math.max(...eyes) - Math.min(...eyes) > 0.8);
});

test('it follows a finger, also when it is turned round', () => {
    for (const side of [1, -1]) {
        const motion = createMotion({}, seeded(5));
        motion.side = side;
        lookAt(motion, { x: 1, y: 0 });
        for (let i = 0; i < 20; i++) step(motion, 1 / 60);
        assert.ok(frameOf(motion).gaze.eye[0] * motion.side > 0.3);
    }
});

test('joy lifts the arms and lets them down again', () => {
    const motion = createMotion({}, seeded(5)), joys = [];
    act(motion, 'happy');
    for (let i = 0; i < 240; i++) { step(motion, 1 / 60); joys.push(frameOf(motion).joy); }
    assert.ok(Math.max(...joys) > 0.95 && joys.at(-1) === 0);
    assert.ok(joys.every((joy, i) => !i || Math.abs(joy - joys[i - 1]) < 0.15));
});

const after3 = (look, change = () => {}) => {
    const motion = createMotion(look, seeded(5)), seen = [];
    change(motion);
    for (let i = 0; i < 180; i++) { step(motion, 1 / 60); seen.push(frameOf(motion)); }
    return { motion, seen, last: seen.at(-1) };
};

test('it looks at the child most of the time, whichever way it stands, and glances aside in between', () => {
    for (const facing of ['right', 'left']) {
        const { seen } = after3({ facing, look: 'child' });
        assert.ok(seen.slice(30).filter(({ gaze }) => gaze.eye[0] < -0.1 && gaze.eye[0] > -0.6).length > 100, facing);
    }
    const motion = createMotion({ look: 'child' }, seeded(2)), eyes = [];
    for (let i = 0; i < 3600; i++) { step(motion, 1 / 60); eyes.push(frameOf(motion).gaze.eye[0]); }
    assert.ok(Math.max(...eyes) > 0.2 && eyes.filter((x) => x < -0.1).length > 0.6 * eyes.length);
});

test('a finger comes before the child, a thing the scene names before both', () => {
    const finger = (motion) => lookAt(motion, { x: 1, y: 0 });
    assert.ok(after3({ look: 'child' }, finger).last.gaze.eye[0] > 0.3);
    assert.ok(after3({ look: { x: 0.2, y: 1 } }, finger).last.gaze.head[1] > 0.9);
});

test('it turns round for a thing far behind it, and back again', () => {
    const { motion, last } = after3({ look: { x: -1, y: 0 } });
    assert.ok(last.flip === -1 && last.gaze.eye[0] > 0.3);
    setLook(motion, { look: null });
    for (let i = 0; i < 60; i++) step(motion, 1 / 60);
    assert.equal(frameOf(motion).flip, 1);
});

test('its mouth follows a voice until it is let go, and stays shut for who wants little movement', () => {
    const { motion, last } = after3({}, (one) => setVoice(one, 0.6));
    assert.ok(Math.abs(last.mouth - 0.6) < 1e-6);
    setVoice(motion, null);
    for (let i = 0; i < 30; i++) step(motion, 1 / 60);
    assert.equal(frameOf(motion).mouth, 0);
    assert.equal(after3({}, (one) => { setQuiet(one, true); setVoice(one, 1); }).last.mouth, 0);
});

test('sitting it blinks with its own lid', () => {
    const motion = createMotion({ pose: 'sit' }, seeded(5)), lids = [];
    letMorph(motion, true);
    for (let i = 0; i < 900; i++) { step(motion, 1 / 60); const { cell, lid } = frameOf(motion); if (cell === 'sit') lids.push(lid); }
    assert.ok(Math.max(...lids) > 0.8 && lids.filter((lid) => lid < 0.1).length > 0.8 * lids.length);
});

test('the head of a sitting dragon turns as a whole, its body stays; the lid covers the eye from above', () => {
    for (const [species, { sit }] of Object.entries(POINTS)) {
        const far = (at, look) => Math.hypot(...turnSeated(at, sit, look));
        assert.deepEqual(turnSeated(sit.eye, sit, [0, 0]).map(Math.abs), [0, 0]);
        assert.ok(far(sit.snout, [0, 1]) > 0.02, species);
        for (const still of ['foot', 'haunch', 'hand']) assert.ok(far(sit[still], [1, 1]) < 0.004, `${species} ${still}`);
        for (const box of SEATED_EYES[species]) {
            const lowest = (shut) => Math.max(...lidAt(eyeNets(box), shut).at.map(([, y]) => y));
            assert.ok(lowest(0) <= box[1] && Math.abs(lowest(1) - box[1] - box[3]) < 1e-6, species);
        }
    }
});

test('a shape of eyes leaves them open, slants the lid, and is the same from the side, sitting and from the front', () => {
    const net = eyeNets([0.5, 0.5, 0.04, 0.04]), edge = (shut, slant) => lidAt(net, shut, slant).at.slice(-15).map(([, y]) => y);
    for (const { lid, slant } of [AWAKE, ...Object.values(EYE_SHAPES)]) {
        const y = edge(lid, slant);
        assert.ok(y[7] < 0.5, 'the middle of the eye is seen');
        assert.equal(Math.sign(y[11] - y[3]), Math.sign(slant));
        assert.ok(y.every((at) => at <= 0.54 + 1e-9));
    }
    assert.equal(lidsOf({ eyes: 'bold' }), EYE_SHAPES.bold);
    assert.deepEqual([lidsOf({ eyes: 'bold' }, true).lid, lidsOf({ eyes: 'bold' }, true).slant, lidsOf({ eyes: 'gentle' }, true)], [EYE_SHAPES.bold.lid * EYE_SHAPES.bold.overLight, EYE_SHAPES.bold.slant * EYE_SHAPES.bold.overLight, EYE_SHAPES.gentle]); // no slit under a low brow
    for (const look of [null, {}, { eyes: 'toString' }]) assert.equal(lidsOf(look), AWAKE);
});
