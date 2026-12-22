import assert from 'node:assert/strict';
import { test } from 'node:test';
import { BOXES, RIGGED } from '../src/data/dragonArt.js';
import { POINTS } from '../src/data/dragonPoints.js';
import { blendOf, fieldOf, fieldsBetween, LINE, morphAt, netOver, towardsPose } from '../src/dragons/painted/morph.js';
import { act, createMotion, frameOf, letMorph, setLook, step } from '../src/dragons/painted/motion.js';

const WAYS = [['stand', 'sit'], ['sit', 'sleep'], ['stand', 'hungry']];
const near = (a, b, by = 1e-6) => Math.abs(a - b) < by;

test('the way between two poses is the same there and back', () => {
    assert.equal(morphAt(2), null);
    assert.deepEqual(morphAt(1.75), { from: 'stand', to: 'sit', t: 0.25 });
    assert.deepEqual(morphAt(0.25), { from: 'sit', to: 'sleep', t: 0.75 });
    assert.deepEqual(morphAt(2.25), { from: 'stand', to: 'hungry', t: 0.25 });
    let at = LINE.indexOf('stand'), seconds = 0;
    while (at !== LINE.indexOf('sleep')) { at = towardsPose(at, 'sleep', 0.01); seconds += 0.01; }
    assert.ok(seconds > 0.9 && seconds < 1.2, String(seconds));
    assert.ok(towardsPose(1.4, 'stand', 0.01) > 1.4 && towardsPose(1.4, 'sleep', 0.01) < 1.4); // it may change its mind on the way
});

test('one of the two pictures is always solid', () => {
    for (const [from, to] of WAYS) for (let t = 0; t <= 1; t += 0.01) {
        const { first, second } = blendOf({ from, to, t });
        assert.ok(first + second * (1 - first) > 0.6, `${from} ${to} ${t}`);
    }
});

test('a field takes points to points and moves smoothly between them', () => {
    const field = fieldOf([[0, -0.5], [0.2, -0.3], [-0.2, -0.2]], [[0, -0.3], [0.2, -0.1], [-0.2, 0]]);
    const [dx, dy] = field([0, -0.5]);
    assert.ok(near(dx, 0, 0.03) && near(dy, 0.2, 0.05), `${dx} ${dy}`);
});

test('every dragon with parts has its points, all inside the picture', () => {
    assert.deepEqual(Object.keys(POINTS).sort(), [...RIGGED].sort());
    for (const [species, cells] of Object.entries(POINTS)) for (const [cell, points] of Object.entries(cells)) for (const [name, [x, y]] of Object.entries(points)) {
        const [left, top, right, bottom] = BOXES[species][cell];
        assert.ok(x > left - 0.05 && x < right + 0.05 && y > top - 0.05 && y < bottom + 0.05, `${species} ${cell} ${name}`);
    }
});

for (const [from, to] of WAYS) test(`${from} to ${to}: no picture folds over itself while it is to be seen`, () => {
    for (const species of Object.keys(POINTS)) {
        const fields = fieldsBetween(BOXES[species], POINTS[species], { from, to });
        for (const [cell, field, which] of [[from, fields.first, 'first'], [to, fields.second, 'second']]) {
            const { points, triangles } = netOver(BOXES[species][cell]), ways = points.map(field);
            for (let t = 0; t <= 1; t += 0.05) {
                const blend = blendOf({ from, to, t }), way = which === 'first' ? blend.gone : 1 - blend.gone;
                if (blend[which] < 0.05) continue;
                const at = points.map(([x, y], i) => [x + way * ways[i][0], y + way * ways[i][1]]);
                for (let i = 0; i < triangles.length; i += 3) {
                    const [a, b, c] = [at[triangles[i]], at[triangles[i + 1]], at[triangles[i + 2]]];
                    assert.ok((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 0, `${species} ${cell} ${t.toFixed(2)}`);
                }
            }
        }
    }
});

test('a sleeping dragon gets up first and then cheers in full', () => {
    const motion = createMotion({ pose: 'lie' }, () => 0.5);
    letMorph(motion, true);
    act(motion, 'happy');
    let before = frameOf(motion), highest = 0, up = 0;
    for (let i = 0; i < 200; i++) {
        step(motion, 1 / 60);
        const frame = frameOf(motion);
        if (frame.morph && before.morph && frame.morph.to === before.morph.to) assert.ok(Math.abs(frame.morph.t - before.morph.t) < 0.1);
        if (frame.hop > 0.01 && !up) { up = i; assert.equal(frame.cell === 'stand' || frame.cell === 'blink', true); }
        highest = Math.max(highest, frame.hop);
        before = frame;
    }
    assert.ok(highest > 0.05 && up > 20, `${highest} ${up}`);
});

test('without points a dragon ducks and changes as before', () => {
    const motion = createMotion({}, () => 0.5);
    letMorph(motion, false);
    setLook(motion, { pose: 'sit' });
    let ducked = 0;
    for (let i = 0; i < 40; i++) { step(motion, 1 / 60); const frame = frameOf(motion); assert.equal(frame.morph, null); ducked = Math.max(ducked, frame.squash); }
    assert.ok(ducked > 0.15 && motion.cell === 'sit');
});
