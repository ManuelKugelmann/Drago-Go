import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FLOATS, PIECES, bandOf, createView, follow, hide, layOut, project } from '../src/games/race/course.js';
import { createGates } from '../src/games/race/rules.js';
import { createRun } from '../src/games/race/sim.js';
import { seeded } from '../src/dragons/random.js';

function seen(z, x = 0) {
    const random = seeded(5), run = createRun({ gates: createGates({ subject: 'math', grade: 3, random, closed: [] }), grade: 3, random }), view = Object.assign(createView(), { width: 360, height: 780, horizon: 300, focus: 210 });
    Object.assign(run, { z, x });
    follow(view, run, 0);
    layOut(view, run.track);
    const band = new Float32Array((PIECES + 1) * 2 * FLOATS), many = bandOf(view, band);
    return { view, corners: Array.from({ length: many }, (_, i) => [...band.subarray(i * FLOATS, (i + 1) * FLOATS)]) };
}

test('the ground lies exactly where the things on it stand', () => {
    for (const z of [0, 37.3, 151, 420.8]) for (const x of [0, 3]) {
        const { view, corners } = seen(z, x);
        let compared = 0;
        for (const [left, y, way, , away] of corners) {
            const spot = project(view, view.eyeZ + away + 1e-4, way);
            if (!spot) continue;
            assert.ok(Math.abs(spot.x - left) < 0.1 && Math.abs(spot.y - y) < 0.1, `${z} ${away}: ${spot.x} ${left}, ${spot.y} ${y}`);
            compared++;
        }
        assert.ok(compared > 100);
    }
});

test('the ground is laid from far to near, goes from edge to edge and reaches below the picture', () => {
    const { view, corners } = seen(151);
    corners.forEach(([x, , , , away], i) => assert.ok(x === (i % 2 ? view.width : 0) && (i < 2 || away <= corners[i - 2][4])));
    assert.ok(corners.at(-1)[1] > view.height);
});

test('what stands behind a hill is cut at its top, never lower than what is nearer', () => {
    for (const z of [0, 151, 420.8]) {
        const { view } = seen(z);
        hide(view);
        assert.equal(view.clip[0], view.height);
        for (let i = 1; i <= PIECES; i++) assert.ok(view.clip[i] <= view.clip[i - 1] && view.clip[i] <= Math.max(view.y[i], 0) + 1e-3 + (view.y[i] === Infinity ? view.height : 0));
    }
});

test('the dragon stays in the picture with both wings, wherever the finger or a curve takes it', () => {
    for (const [width, height] of [[360, 780], [246, 437], [568, 320]]) {
        const random = seeded(5), run = createRun({ gates: createGates({ subject: 'math', grade: 3, random, closed: [] }), grade: 3, random });
        const view = Object.assign(createView(), { width, height, horizon: height * 0.4, focus: Math.min(width, height * 0.8) * 0.585 });
        for (let z = 0; z < 600; z += 7.3) for (let x = -8.2; x <= 8.2; x += 0.8) {
            Object.assign(run, { z, x });
            follow(view, run, 0);
            layOut(view, run.track);
            const spot = project(view, z, x), beside = Math.abs(spot.x - width / 2) + (3.75 / 2) * spot.scale;
            assert.ok(beside <= width / 2, `${width} x ${height}, ${x.toFixed(1)} m at ${z.toFixed(0)}: ${beside.toFixed(0)} px`);
        }
    }
});
