// The postures of a dragon as a 3D form (src/data/dragonPostures.js, src/dragons/form/postures.js, postured.js): for every kind its paws stay on the ground on the way there, too, nothing jumps, and it takes one only while nothing is asked of it.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { KIND_FORMS } from '../src/data/dragonForms.js';
import { FOUR_POSTURES, POSED, POSTURES, SITTING_POSTURES } from '../src/data/dragonPostures.js';
import { movesOf } from '../src/dragons/form/moves.js';
import { posturesFor } from '../src/dragons/form/postured.js';
import { bonesOf } from '../src/dragons/form/rig.js';
import { setOff } from '../src/dragons/painted/going.js';
import { act, createMotion, frameOf, letLookAhead, letMorph, letPose, letPuff, letTurn, lookAt, setBody, setLook, setQuiet, step, stillFrame } from '../src/dragons/painted/motion.js';
import { seeded } from '../src/dragons/random.js';

const TURNS = { X: (c, s) => [[1, 0, 0], [0, c, -s], [0, s, c]], Y: (c, s) => [[c, 0, s], [0, 1, 0], [-s, 0, c]], Z: (c, s) => [[c, -s, 0], [s, c, 0], [0, 0, 1]] };
const times = (a, b) => a.map((row) => [0, 1, 2].map((k) => row[0] * b[0][k] + row[1] * b[1][k] + row[2] * b[2][k])), on = (m, p) => m.map((row) => row[0] * p[0] + row[1] * p[1] + row[2] * p[2]);
const turnOf = ([x, y, z, order = 'XYZ'] = [0, 0, 0]) => [...order].map((axis) => { const turn = { X: x, Y: y, Z: z }[axis]; return TURNS[axis](Math.cos(turn), Math.sin(turn)); }).reduce(times);
/** Where every bone is in this pose. */
function placesIn(list, { hip, turns }) {
    const out = {};
    for (const { key, up, at } of list) {
        const above = out[up], turn = turnOf(turns[key]);
        out[key] = { rest: at, place: above ? on(above.turn, at.map((value, i) => value - above.rest[i])).map((value, i) => value + above.place[i]) : hip, turn: above ? times(above.turn, turn) : turn };
    }
    return out;
}
const RIGS = Object.values(KIND_FORMS).map((name) => [name, JSON.parse(readFileSync(new URL(`../public/art/dragons/form/${name}-coarse.json`, import.meta.url)))]);
const WAYS = [['stand', 'stand', POSTURES, false], ['fours', 'stand', FOUR_POSTURES, true], ['sit', 'sit', SITTING_POSTURES, false], ['sit', 'sit', SITTING_POSTURES, true]];
const STEP = 1 / 30, ON_ITS_WAY = 24; // so many pictures it takes to get there

test('every kind gets into every posture with its paws on the ground, one after the other, and nothing jumps', () => {
    for (const [kind, cell, rows, fours] of WAYS) for (const [name, row] of Object.entries(rows)) {
        if (fours && row.hands) continue;
        for (const [rigName, rig] of RIGS) for (const side of [1, -1]) {
            const list = bonesOf(rig.bones), rest = { at: Object.fromEntries(list.map(({ key, at }) => [key, at])), tip: rig.sockets.tailTip.at, wings: rig.wings, fours }, own = `${rigName}, ${kind} ${name}, ${side}`;
            const seen = (posture) => placesIn(list, movesOf(rest, { ...stillFrame({ pose: cell }), flip: side, posture }, side).pose), plain = seen(null);
            const paws = [...(cell === 'stand' ? ['hind4L', 'hind4R'] : []), ...(fours ? ['fore3L', 'fore3R'] : [])], held = (paw) => (row[paw.startsWith('fore') ? 'paws' : 'feet']?.[(paw[5] === 'L') === side > 0 ? 'near' : 'far']?.[1] ?? 0) > 0;
            let last = plain;
            for (let i = 1; i <= ON_ITS_WAY; i++) {
                const at = seen({ name, kind, side, much: i / ON_ITS_WAY, faces: 1 }), high = paws.map((paw) => at[paw].place[1] - plain[paw].place[1]);
                assert.ok(high.every((value) => value > -0.015), `${own}: a paw goes into the ground, ${high.map((value) => value.toFixed(3))}`);
                assert.ok(high.filter((value) => value < 0.015).length >= paws.length / 2, `${own}: half of its paws carry it, ${high.map((value) => value.toFixed(3))}`);
                if (i === ON_ITS_WAY) paws.forEach((paw, k) => assert.ok(held(paw) || high[k] < 0.015, `${own}: ${paw} ends on the ground, ${high[k].toFixed(3)}`));
                for (const { key } of list) { const far = Math.hypot(...at[key].place.map((value, k) => value - last[key].place[k])); assert.ok(far < 0.06, `${own}: ${key} goes ${far.toFixed(3)} at ${i}`); }
                last = at;
            }
            for (const key of ['neck1', 'neck2', 'head']) assert.ok(Math.abs(movesOf(rest, { ...stillFrame({ pose: cell }), flip: side, posture: { name, kind, side, much: 1, faces: 1 } }, side).pose.turns[key][1]) < 1.15, `${own}: ${key} is not turned too far`);
        }
    }
});

const awake = (look, { fours = false, seed = 4 } = {}) => { const motion = createMotion(look, seeded(seed)); setBody(motion, { ...motion.body, fours }); letPuff(motion); letTurn(motion); letPose(motion, true); letMorph(motion, true); letLookAhead(motion); return motion; };
/** The postures seen in so many seconds, one after the other. */
const seenIn = (motion, seconds) => { const names = []; for (let t = 0; t < seconds; t += STEP) { step(motion, STEP); const { posture } = frameOf(motion); if (posture && names.at(-1) !== posture.name) names.push(posture.name); } return names; };

test('left alone it soon takes one, and then another one', () => {
    for (const [pose, fours] of [['stand', false], ['stand', true], ['sit', false]]) {
        const names = seenIn(awake({ look: 'child', lively: true, mood: 'happy', pose }, { fours }), 180);
        assert.ok(names.length > 6 && new Set(names).size >= 2 && names.every((name, i) => name !== names[i - 1]), `${pose}, ${fours}: ${names}`);
    }
});

test('none at all while they are switched off', () => {
    POSED.shown = false;
    try {
        for (const pose of ['stand', 'sit']) for (const fours of [false, true]) assert.deepEqual(seenIn(awake({ look: 'child', lively: true, mood: 'happy', pose }, { fours }), 120), []);
    } finally { POSED.shown = true; }
});

test('only what fits: where somebody waits for it nothing that takes room, while it speaks none that shuts its mouth or turns its face away, on four legs none that needs its hands', () => {
    assert.ok(!posturesFor('stand', { lively: false }).some((name) => POSTURES[name].lively) && posturesFor('stand', { lively: false }).length >= 4);
    assert.ok(posturesFor('stand', { lively: true, busy: true }).every((name) => !POSTURES[name].aside && !POSTURES[name].silent && !POSTURES[name].lively));
    assert.ok(posturesFor('sit', { lively: true, fours: true }).every((name) => !SITTING_POSTURES[name].hands));
    assert.deepEqual(posturesFor(null, { lively: true }), []);
});

test('whoever is hungry, asleep, cross or wants no movement takes none', () => {
    for (const look of [{ mood: 'hungry' }, { mood: 'grumpy' }, { mood: 'sleepy' }, { mood: 'happy', pose: 'lie' }, { mood: 'tired' }]) assert.deepEqual(seenIn(awake({ look: 'child', lively: true, ...look }), 40), [], JSON.stringify(look));
    assert.deepEqual(seenIn(awake({ look: 'child', mood: 'happy', posed: false }), 40), [], 'its face fills the picture: its head stays in its place');
    const quiet = awake({ look: 'child', lively: true, mood: 'happy' });
    setQuiet(quiet, true);
    assert.deepEqual(seenIn(quiet, 40), []);
});

test('it leaves it before anything else: for food, joy, a word that needs its face, a finger, a walk and lying down', () => {
    const asks = { eat: (motion) => act(motion, 'eat'), happy: (motion) => act(motion, 'happy'), wave: (motion) => act(motion, 'wave'), walk: (motion) => setOff(motion.going, 3, 4), lies: (motion) => setLook(motion, { pose: 'lie' }) };
    for (const [name, ask] of Object.entries(asks)) for (const fours of [false, true]) {
        const motion = awake({ look: 'child', lively: true, mood: 'happy' }, { fours });
        while (!(frameOf(motion).posture?.much === 1)) step(motion, STEP);
        ask(motion);
        for (let t = 0; t < 0.4; t += STEP) step(motion, STEP);
        assert.equal(frameOf(motion).posture, null, `${name}, ${fours}`);
    }
    for (const ask of [(motion) => act(motion, 'talk', { seconds: 5 }), (motion) => lookAt(motion, { x: 0.8, y: 0 })]) for (let seed = 1; seed < 12; seed++) {
        const motion = awake({ look: 'child', lively: true, mood: 'happy' }, { seed });
        while (!(frameOf(motion).posture?.much === 1)) step(motion, STEP);
        ask(motion);
        for (let t = 0; t < 1; t += STEP) step(motion, STEP);
        const { posture } = frameOf(motion);
        assert.ok(!posture || !POSTURES[posture.name].aside && !POSTURES[posture.name].silent, posture?.name);
    }
});

test('it keeps its side while it turns round, so none of its limbs changes places', () => {
    for (let seed = 1; seed < 8; seed++) {
        const motion = awake({ mood: 'happy', facing: 'right' }, { seed });
        while (!(frameOf(motion).posture?.much === 1)) step(motion, STEP);
        const { side } = frameOf(motion).posture;
        setLook(motion, { facing: 'left' });
        for (let t = 0; t < 2; t += STEP) { step(motion, STEP); const { posture } = frameOf(motion); if (!posture) break; assert.equal(posture.side, side); }
    }
});
