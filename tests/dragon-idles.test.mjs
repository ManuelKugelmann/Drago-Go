// The small things a dragon does by itself (src/data/dragonIdles.js, src/dragons/form/idle.js).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { IDLE_KINDS, IDLE_MOODS, IDLE_ONLY, IDLES, LIKED } from '../src/data/dragonIdles.js';
import { MOODS } from '../src/data/dragonMoods.js';
import { SPECIES } from '../src/data/dragons.js';
import { createAlive, stepSmall } from '../src/dragons/form/alive.js';
import { faceOf, idling } from '../src/dragons/form/idle.js';
import { choicesFor, likingsOf } from '../src/dragons/form/likings.js';
import { movesOf } from '../src/dragons/form/moves.js';
import { placeOn, turnedBy } from '../src/dragons/form/reached.js';
import { bonesOf } from '../src/dragons/form/rig.js';
import { stillFrame } from '../src/dragons/painted/motion.js';
import { seeded } from '../src/dragons/random.js';

const turnsAt = (name, at, to = 1) => { const all = {}; idling({ name, at, to }, (bone, ...by) => { const to = all[bone] ??= [0, 0, 0]; by.forEach((value, i) => { to[i] += value; }); }); return all; };

test('every small move begins and ends in how it stands, and never jumps', () => {
    for (const [name, { seconds }] of Object.entries(IDLES)) {
        for (const at of [0, 1]) for (const turn of Object.values(turnsAt(name, at)).flat()) assert.ok(Math.abs(turn) < 1e-9, `${name} at ${at}`);
        const steps = Math.round(seconds * 30);
        for (let i = 0; i < steps; i++) {
            const one = turnsAt(name, i / steps), next = turnsAt(name, (i + 1) / steps);
            for (const bone of new Set([...Object.keys(one), ...Object.keys(next)])) for (let k = 0; k < 3; k++) {
                const off = Math.abs((next[bone]?.[k] ?? 0) - (one[bone]?.[k] ?? 0));
                assert.ok(off * 30 < 7.5, `${name}: ${bone} turns ${(off * 30).toFixed(1)} radians a second`);
            }
        }
        const { lids, mouth } = faceOf({ name, at: 0.5 });
        assert.ok(lids >= 0 && lids <= 1 && mouth >= 0 && mouth <= 1);
        assert.deepEqual(Object.values(faceOf({ name, at: 0 })).map(Math.abs), [0, 0]);
    }
});

test('it does them to the side that is seen, its wings alike', () => {
    const left = turnsAt('preens', 0.5, 1), right = turnsAt('preens', 0.5, -1);
    assert.ok(Math.abs(left.neck1[1] + right.neck1[1]) < 1e-9 && left.neck1[1] !== 0 && left.neck1[2] === right.neck1[2]);
    const { wing1L, wing1R } = turnsAt('settles', 0.5);
    assert.deepEqual(wing1L, [-wing1R[0], -wing1R[1], wing1R[2]].map((value) => value + 0));
});

const CHOSEN = { mood: 'calm', lively: true, sits: false, fours: false };
const bodies = ['frostling', 'glutnase', 'moosruecken'].map((name) => { const rig = JSON.parse(readFileSync(new URL(`../public/art/dragons/form/${name}-coarse.json`, import.meta.url))), list = bonesOf(rig.bones); return { at: Object.fromEntries(list.map(({ key, at }) => [key, at])), tip: list.at(-1).at, wings: rig.wings, folded: rig.wings, curls: [] }; });
const frameAt = (small, more) => ({ ...stillFrame({}), heading: -0.6, over: 0, carry: 0, to: 1, small, ...more });
const pawOf = ({ at }, turns, side) => [1, 2, 3].reduceRight((place, i) => turnedBy(place, turns[`fore${i}${side}`]).map((value, k) => value + at[`fore${i}${side}`][k] - (i > 1 ? at[`fore${i - 1}${side}`][k] : 0)), at[`fore4${side}`].map((value, k) => value - at[`fore3${side}`][k]));

test('a paw goes to where it itches, on every body, and only that one', () => {
    for (const rest of bodies) for (const [name, fours] of [['scratches', false], ['licks', true]]) for (const to of [1, -1]) {
        const { turns } = movesOf({ ...rest, fours }, frameAt({ name, at: 0.5, to }), 1).pose, calm = movesOf({ ...rest, fours }, frameAt(null), 1).pose.turns, near = to > 0 ? 'L' : 'R', far = to > 0 ? 'R' : 'L', { bone, spot: [x, y, z] } = IDLES[name].reach;
        const gap = Math.hypot(...pawOf(rest, turns, near).map((value, k) => value - placeOn(rest.at, turns, 'fore', bone, [x, y, z * to])[k]));
        assert.ok(gap < 0.12, `${name}: ${gap.toFixed(3)} heights away`);
        for (const i of [1, 2]) assert.ok(turns[`fore${i}${far}`].slice(0, 3).every((value, k) => Math.abs(value - calm[`fore${i}${far}`][k]) < 0.3), `${name}: the other one stays`);
    }
});

test('it scratches, rests and scratches again, and its head gives way to that', () => {
    const rolls = (at) => turnsAt('scratches', at).head[0], { bouts, gives } = IDLES.scratches.reach, [[from, to], [next]] = bouts, moved = ([a, b]) => { const all = Array.from({ length: 50 }, (_, i) => rolls(a + ((b - a) * (i + 0.5)) / 50)); return Math.max(...all) - Math.min(...all); };
    assert.ok(moved([from, to]) > gives.head[0], 'it gives way');
    assert.ok(moved([to + 0.001, next - 0.001]) < gives.head[0] / 2, 'in between it is quiet');
});

test('no mood holds its lids where they look haughty: half shut or less, or shut', () => {
    for (const [name, { lid }] of Object.entries(MOODS)) assert.ok(lid <= 0.6 || lid >= 0.95, `${name}: ${lid}`);
});

test('it opens its wings for a beat, both alike, and has them folded before and after', () => {
    for (const fours of [false, true]) {
        const at = (share) => movesOf({ ...bodies[0], fours }, frameAt({ name: 'beats', at: share, to: 1 }), 1), calm = movesOf({ ...bodies[0], fours }, frameAt(null), 1);
        for (const share of [0, 1]) { assert.ok(at(share).spread < 1e-9); at(share).pose.turns.wing1L.slice(0, 3).forEach((value, k) => assert.ok(Math.abs(value - calm.pose.turns.wing1L[k]) < 1e-6)); }
        const highs = Array.from({ length: 60 }, (_, i) => at(0.2 + (0.5 * i) / 60)).map(({ spread, pose: { turns: { wing1L, wing1R } } }) => { assert.ok(spread > 0.95 && Math.abs(wing1L[0] + wing1R[0]) < 1e-6); return wing1L[0]; });
        assert.ok(Math.max(...highs) - Math.min(...highs) > (fours ? 0.4 : 0.9)); // on four legs its back slants, and so does the angle that is counted
    }
});

test('what it likes comes more often, and only what fits is done at all', () => {
    const all = choicesFor([], CHOSEN), count = (list, name) => list.filter((one) => one === name).length;
    assert.ok(new Set(all).size >= 12 && all.length === new Set(all).size);
    assert.equal(count(choicesFor(['beats'], CHOSEN), 'beats'), LIKED);
    assert.equal(count(choicesFor([], { ...CHOSEN, mood: 'proud' }), 'beats'), LIKED);
    assert.equal(count(choicesFor(['scratches'], { ...CHOSEN, fours: true }), 'licks'), LIKED);
    assert.ok(!choicesFor([], { ...CHOSEN, fours: true }).includes('scratches') && choicesFor([], { ...CHOSEN, fours: true, sits: true }).includes('scratches'));
    assert.ok(!choicesFor([], { ...CHOSEN, lively: false }).some((name) => ['yawns', 'rounds', 'preens'].includes(name)), 'nobody is kept waiting by a yawn');
    assert.deepEqual([...new Set(choicesFor(['beats'], { ...CHOSEN, mood: 'tired' }))].sort(), ['settles', 'shifts']);
    assert.ok(!choicesFor([], { ...CHOSEN, last: 'beats', taken: ['skies'] }).some((name) => name === 'beats' || name === 'skies'));
});

test('the names in the data are there', () => {
    for (const names of [IDLE_MOODS, IDLE_ONLY, IDLE_KINDS].flatMap(Object.values)) for (const name of names) assert.ok(IDLES[name], name);
    for (const { id } of SPECIES) assert.ok(IDLE_KINDS[id]?.length >= 2, id);
    for (const likings of [1, 2, 3].map((seed) => likingsOf('frostling', seeded(seed)))) assert.ok(likings.length === 3 && likings.every((name) => IDLES[name]));
});

test('of several beside each other no two do the same at once, and none begins with another', () => {
    const beside = new Set(), many = Array.from({ length: 6 }, (_, i) => createAlive(seeded(i + 1), 'frostling', beside)), began = [];
    many.forEach((one) => { one.heading = 0; beside.add(one); });
    for (let t = 0; t < 240; t += 1 / 30) for (const one of many) {
        const before = one.small;
        stepSmall(one, { may: true, ...CHOSEN }, 1 / 30);
        if (!one.small || one.small === before) continue;
        assert.ok(!many.some((other) => other !== one && other.small?.name === one.small.name), one.small.name);
        assert.ok(t - (began.at(-1) ?? -9) > 0.6, `${began.at(-1)} and ${t}`);
        began.push(t);
    }
    assert.ok(began.length > 100, `${began.length}`);
});
