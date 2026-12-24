import test from 'node:test';
import assert from 'node:assert/strict';
import { swell } from '../src/dragons/painted/body.js';
import { bendOf } from '../src/dragons/painted/rig/pose.js';
import { followRow, layOf, moveRow, slideRow, swellRow, wingRow } from '../src/dragons/painted/rig/rows.js';
import { around, moved, STILL } from '../src/dragons/painted/rig/skin.js';
import { sparing } from '../src/dragons/painted/rig/sparing.js';

const near = (row, points) => row.length === points.length * 2 && points.flat().every((v, i) => Math.abs(v - row[i]) < 1e-3);
const points = [[10, 20], [300, 40], [120, 260]], turned = around([50, 60], { turn: 0.4, wide: 1.2 }), aside = around([0, 0], { to: [7, -3] });

test('a row goes where its points would go one by one', () => {
    const lay = layOf(points, { deep: [0, 0.5, 1], follow: [[0, 1], [0, 0.5, 1, 0.5], [1, 1]] }), face = [4, -8];
    assert.ok(near(moveRow(lay, turned, face, 2, 3), points.map(([x, y], i) => moved(turned, [x + 2 + i * 2, y + 3 - i * 4]))));
    const both = points.map(([x, y], i) => [turned, aside].map((move) => moved(move, [x + i * 2, y - i * 4])));
    assert.ok(near(followRow(lay, [turned, aside], face), both.map(([a, b], i) => [1, 0.5, 0].map((share) => [0, 1].map((k) => a[k] * share + b[k] * (1 - share)))[i])));
    const places = [[40, 30, 100, 0.2], [280, 60, 50, 0, 5, -6]];
    assert.ok(near(swellRow(moveRow(lay, STILL), places), points.map((point) => swell(point, places))));
});

test('a trace of another bone does not pull at a point, and shares that are not together 1 do not shift it', () => {
    const lay = layOf(points, { follow: [[0, 0.97, 1, 0.02], [0, 0.96], [1, 0.99]] });
    assert.ok(near(followRow(lay, [turned, aside]), [moved(turned, points[0]), moved(turned, points[1]), moved(aside, points[2])]));
});

test('a wing bends more towards its tip and stays at its root', () => {
    const root = [100, 100], wing = [root, [0, 100], [-100, 100]], lay = layOf(wing, { deep: wing.map((point) => bendOf(point, root, 200)) });
    const row = wingRow(lay, root, STILL, 0.5, 9);
    assert.ok(near(row.slice(0, 2), [[109, 100]]));
    assert.ok(Math.abs(row[5] - 100) > 2 * Math.abs(row[3] - 100) && Math.abs(row[3] - 100) > 5);
});

test('a row is taken back as much as each point says', () => assert.ok(near(slideRow(new Float32Array([1, 1, 2, 2]), [0, 0.5], [2, 4], new Float32Array(4)), [[1, 1], [1, 0]])));

test('the graphics card is only told what is new, and a picture always goes to the unit it is meant for', () => {
    const calls = [], gl = { TEXTURE0: 0 };
    for (const name of ['uniform1i', 'uniform1f', 'uniform1fv', 'uniform2fv', 'uniform3fv', 'uniform4fv', 'uniformMatrix3fv', 'activeTexture', 'bindTexture']) gl[name] = (...all) => { calls.push([name, ...all]); };
    sparing(gl);
    const a = {}, b = {}, values = new Float32Array([1, 2, 3, 4]), told = () => calls.splice(0).map(([name, ...all]) => [name, ...all.map((v) => (v?.length ? [...v] : v))]);
    gl.uniform1f(a, 1);
    gl.uniform1f(a, 1);
    gl.uniform1f(null, 1);
    gl.uniform4fv(b, values);
    gl.uniform4f(b, 1, 2, 3, 4);
    assert.deepEqual(told(), [['uniform1f', a, 1], ['uniform4fv', b, [1, 2, 3, 4]]]);
    values[0] = 9; // the same row, filled anew
    gl.uniform4fv(b, values);
    assert.deepEqual(told(), [['uniform4fv', b, [9, 2, 3, 4]]]);
    gl.bindTexture(3553, a);
    gl.activeTexture(1);
    gl.bindTexture(3553, b);
    gl.activeTexture(0);
    gl.bindTexture(3553, a);
    gl.activeTexture(1);
    gl.bindTexture(3553, b);
    assert.deepEqual(told(), [['bindTexture', 3553, a], ['activeTexture', 1], ['bindTexture', 3553, b]]);
    gl.activeTexture(0);
    gl.bindTexture(3553, b);
    assert.deepEqual(told(), [['activeTexture', 0], ['bindTexture', 3553, b]]);
});
