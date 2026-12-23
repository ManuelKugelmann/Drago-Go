import test from 'node:test';
import assert from 'node:assert/strict';
import { aroundOf } from '../src/scene3d/around.js';
import { blownUp } from '../src/scene3d/blown.js';

const painted = (colorAt, width = 12, height = 20) => { const out = new Uint8ClampedArray(width * height * 4); for (let i = 0; i < width * height; i++) out.set([...colorAt(i % width / width, Math.floor(i / width) / height), 255], i * 4); return [out, width, height]; };
const grey = ([r, g, b]) => 0.3 * r + 0.59 * g + 0.11 * b;

test('a grey place changes nothing where something glows; outdoors the light comes from above', () => {
    const { up, down } = aroundOf(...painted(() => [120, 120, 120]));
    assert.ok(grey(up) > 1.05 && grey(down) < 0.95);
    for (const factor of Object.values(aroundOf(...painted(() => [120, 120, 120]), true))) for (const one of factor) assert.ok(Math.abs(one - 1) < 1e-6);
});

test('lava below, night above: red from below, bluish from above, all together as bright as before', () => {
    const { up, down, left, right } = aroundOf(...painted((x, y) => (y > 0.65 ? [230, 90, 30] : [30, 40, 80])), true);
    assert.ok(down[0] > down[2] * 1.3 && up[2] > up[0]);
    assert.ok(grey(down) > grey(up));
    assert.deepEqual(left, right);
    assert.ok(Math.abs([up, down, left, right].reduce((sum, one) => sum + grey(one), 0) / 4 - 1) < 1e-6);
    for (const one of [up, down, left, right].flat()) assert.ok(one > 0.5 && one < 1.6);
});

test('blown up: every edge faces outwards, the middle the child', () => {
    const size = 40, alpha = Float32Array.from({ length: size * size }, (_, i) => (Math.hypot(i % size - 19.5, Math.floor(i / size) - 19.5) < 16 ? 1 : 0)), form = blownUp(alpha, size, size);
    const at = (x, y) => [0, 1].map((n) => form[(y * size + x) * 4 + n] - 128);
    assert.ok(at(5, 20)[0] < -40 && at(34, 20)[0] > 40 && at(20, 5)[1] > 40 && at(20, 34)[1] < -40);
    assert.ok(at(20, 20).every((one) => Math.abs(one) < 6));
    assert.ok(at(1, 1).every((one) => one === 0));
});
