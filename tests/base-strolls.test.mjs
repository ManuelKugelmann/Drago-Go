import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { HOLLOW } from '../src/data/hollow.js';
import { JOINTS, PATHS } from '../src/data/hollowPaths.js';
import { unpackFar } from '../src/kit/net.js';
import { idling } from '../src/base/hollow/idle.js';
import { createStrolls } from '../src/base/hollow/strolls.js';
import { pathBetween, seenIn, wayOf } from '../src/base/hollow/ways.js';
import { placeBefore } from '../src/base/hollow/window.js';

const net = JSON.parse(readFileSync(new URL(`../public/art/deep/${HOLLOW.picture}.json`, import.meta.url))), relief = { ...net, far: unpackFar(net) }, DOORS = Object.keys(HOLLOW.doors);
/** A chance that is the same every time. */
const chance = (seed) => () => { seed = (Math.imul(seed, 1103515245) + 12345) >>> 0; return (seed >>> 8) / 2 ** 24; };

test('the painted ways end at openings or where they meet, and never lead through one', () => {
    for (const { between, by } of PATHS) {
        for (const end of between) assert.ok(HOLLOW.doors[end] || JOINTS[end], end);
        for (const [u, v] of by) {
            assert.ok(u > 0.02 && u < 0.98 && v > 0.1 && v < 0.96, `${between}: ${u}, ${v}`);
            for (const [id, { box: [left, top, right, bottom] }] of Object.entries(HOLLOW.doors)) assert.ok(Math.hypot((u - (left + right) / 2) / ((right - left) / 2), (v - (top + bottom) / 2) / ((bottom - top) / 2)) > 0.75, `${between}: ${u}, ${v} in ${id}`);
        }
    }
    assert.deepEqual(pathBetween('gate', 'cave-ice')[0], [0.6, 0.223]);
    assert.ok(pathBetween('sea', 'nook').some(([u, v]) => u === JOINTS.landing[0] && v === JOINTS.landing[1]));
    assert.equal(pathBetween('play', 'nest'), null);
});

test('on foot or through the air: it starts and arrives where dragons stand, is never in the rock, never leaps from one spot to another, and as large as it is meant', () => {
    for (const from of DOORS) for (const to of DOORS) for (const how of ['walk', 'fly']) {
        const by = how === 'walk' ? pathBetween(from, to) : null, round = from === to;
        if (how === 'walk' && (!by || round)) continue;
        const start = placeBefore(from, 0), end = placeBefore(to, round ? 0 : 3), way = wayOf(HOLLOW, relief, { from: start, to: end, by, round }), name = `${how} ${from} ${to}`;
        assert.ok(way.seconds > 0.8 && way.seconds < 26, `${name}: ${way.seconds}`);
        let last = null;
        for (let second = 0; second <= way.seconds + 0.04; second += 0.04) {
            const { at, tall, gone } = way.place(second), [u, v, far] = seenIn(HOLLOW, at), seen = (tall * HOLLOW.away) / far;
            assert.ok(at.every(Number.isFinite) && far > HOLLOW.away * 0.45, `${name}: ${at}`);
            assert.ok(u > -0.5 && u < 1.5 && v > 0.02 && v < 1, `${name}: ${u}, ${v}`);
            if (last) {
                assert.ok(Math.hypot(u - last.u, v - last.v) < 0.024, `${name} leaps at ${second.toFixed(2)}: ${Math.hypot(u - last.u, v - last.v)}`);
                assert.ok(Math.abs(seen / last.seen - 1) < 0.06, `${name} jumps in size at ${second.toFixed(2)}: ${last.seen} ${seen}`);
                assert.ok(gone >= last.gone - 1e-9, name);
            }
            last = { u, v, seen, gone };
        }
        for (const [place, second] of [[start, 0], [end, way.seconds]]) {
            const [u, v, far] = seenIn(HOLLOW, place.at), there = way.place(second), [u1, v1, far1] = seenIn(HOLLOW, there.at);
            assert.ok(Math.hypot(u - u1, v - v1) < 1e-6 && Math.abs(place.tall / far - there.tall / far1) < 1e-6, `${name}: ${[u, v, u1, v1]}`);
        }
    }
});

test('no more are on the way than may be, everybody comes home again, and who falls asleep is not on the way any more', () => {
    const strolls = createStrolls(chance(5)), dragons = [{ id: 1, room: 'nook' }, { id: 2, room: 'play' }, { id: 3, room: 'pantry' }], seen = new Set(), parts = new Set();
    const around = { dragons, doors: ['nook', 'play', 'pantry', 'gate'], walkable: (from, to) => pathBetween(from, to) !== null, takes: () => 3, most: 2 };
    for (let i = 0; i < 6000; i++) {
        const out = strolls.step(0.1, around);
        assert.ok(out.size <= 2);
        for (const one of out.values()) { seen.add(one.id); parts.add(`${one.how}/${one.part}/${one.round}`); assert.ok(around.doors.includes(one.to)); if (one.how === 'walk') assert.ok(pathBetween(one.from, one.to)); }
    }
    assert.equal(seen.size, 3);
    for (const part of ['walk/there/false', 'fly/there/false', 'fly/there/true']) assert.ok(parts.has(part), part);
    assert.equal(strolls.step(0.1, { ...around, dragons: [] }).size, 0);
    assert.equal(createStrolls(chance(5)).step(100, { ...around, most: 0 }).size, 0);
    const waits = createStrolls(chance(5));
    for (let i = 0; i < 50; i++) waits.step(1, { ...around, most: 1, takes: () => null });
    assert.equal([...waits.out().values()][0].since, 0, 'it waits until its pictures are painted');
});

test('who waits hops when it turns, and stands on the ground else', () => {
    for (let index = 0; index < 6; index++) {
        let turns = 0, before = null;
        for (let second = 0; second < 90; second += 0.05) {
            const { up, turned } = idling(second, index);
            assert.ok(up >= 0 && up < 0.2);
            if (before !== null && before !== turned) { turns += 1; assert.ok(up > 0.05, `${index} at ${second}`); }
            before = turned;
        }
        assert.ok(turns > 1 && turns < 16, `${index}: ${turns}`);
    }
});
